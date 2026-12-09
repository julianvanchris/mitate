"""The pitch deck as PDF and PowerPoint, from the same slides the page shows.

    python tools/export_deck.py            # the pitch: static/Mitate_Pitch.pdf, static/Mitate_Pitch.pptx and dated copies
    python tools/export_deck.py plan       # the business plan deck: static/Mitate_Business_Plan_Deck.pdf and .pptx

PDF: headless Chrome prints the deck in print mode (#print-deck), one 1280 × 720 page per slide, the site's own fonts.
PowerPoint: the same print layout, re-laid out with Office fonts (Cambria, Calibri, Consolas, Yu Mincho, Yu Gothic). Each slide's
background is the browser's own drawing of the slide with its text hidden (rules, table lines, tag outlines); on it, every text
block is an editable text box at the browser's position with the browser's line breaks (no re-wrapping in PowerPoint);
pictures (charts, plates, diagrams, the QR code) are images at twice the resolution; speaker notes come from the deck script.
A render of each slide with its text, in the Office fonts, goes to %TEMP%/mitate_ref_<deck>/ for tools/check_layout.py. tools/make_pptx.js
(pptxgenjs) writes the file. Chrome: CHROME env var, else the usual Windows path. Node: pptxgenjs on NODE_PATH."""
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import requests
import websocket

HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE))
import build  # noqa: E402

CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PORT = 9341
STATIC = HERE / "static"
DECKS = {   # frame id in the page, its script object, output name, dated copy, fewest slides expected, PowerPoint title
    "pitch": dict(id="deck", api="MitateDeck", out="Mitate_Pitch", dated="Evan) 113026_Mitate_Pitch", least=16, title="Mitate for Clinics: pitch"),
    "plan": dict(id="bp", api="MitatePlanDeck", out="Mitate_Business_Plan_Deck", dated="Evan) 120926_Mitate_Business_Plan", least=17, title="Mitate: business plan"),
}
PICS = ".sl-pic, .sl-plate, .sl-qr, .sl-tbl, .sl-people .ini, .sl-people svg, div[role=img]"
OFFICE = ":root{--serif:Cambria,'Yu Mincho',serif;--sans:Calibri,'Yu Gothic',sans-serif;--mono:Consolas,'Yu Gothic',monospace;--jp:'Yu Mincho',serif}"

EXTRACT = r"""
(() => {
  const PICS = %s;
  const hex = c => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return "000000"; return m.slice(0, 3).map(v => (+v).toString(16).padStart(2, "0")).join("").toUpperCase(); };
  const alpha = c => { const m = c.match(/rgba\([^)]*,\s*([\d.]+)\)/); return m ? +m[1] : 1; };
  const API = window.__API__, all = [...document.querySelectorAll("#__ID__Stage .slide")];
  const mname = el => { const h = el.closest("[data-m]"); if (!h) return ""; const [m, k] = h.dataset.m.split("@"); return k === undefined || +k === all.indexOf(el.closest(".slide")) + 1 ? m : ""; };
  return all.map((slide, si) => {
    const sb = slide.getBoundingClientRect();
    const pics = [...slide.querySelectorAll(PICS)].filter(el => !(el.parentElement && el.parentElement.closest(PICS)));
    const inPic = n => pics.some(p => p.contains(n));
    const boxes = [];
    const runOf = (text, el) => {
      const cs = getComputedStyle(el);
      if (cs.textTransform === "uppercase") text = text.toUpperCase();
      return { text, font: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(), size: parseFloat(cs.fontSize), color: hex(cs.color), alpha: alpha(cs.color),
               bold: (+cs.fontWeight || 400) >= 600, italic: cs.fontStyle === "italic", ls: parseFloat(cs.letterSpacing) || 0 };
    };
    const walk = el => {
      if (inPic(el) || el.matches(".sl-ghost, .sl-lens")) return;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return;
      let group = [], nodes = [];
      // the browser's own line breaks, kept as U+2028, so PowerPoint never re-wraps a line (text boxes do not wrap)
      const lined = () => {
        const lhHalf = (parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2) / 2, rg = document.createRange(), out = [];
        let top = null;
        for (const g of group) {
          if (g.br) { out.push({ ...runOf(" ", g.el), text: "\u2028" }); top = null; continue; }
          const t = g.node.textContent; let buf = "";
          for (let i = 0; i < t.length; i++) {
            if (/\s/.test(t[i])) { buf += " "; continue; }
            rg.setStart(g.node, i); rg.setEnd(g.node, i + 1);
            const r = rg.getClientRects(), y = r.length ? r[0].top : top;
            if (top === null) top = y; else if (y > top + lhHalf) { buf = buf.replace(/ +$/, "") + "\u2028"; top = y; }
            buf += t[i];
          }
          out.push(runOf(buf, g.el));
        }
        return out;
      };
      const flush = () => {
        if (group.some(g => g.node && g.node.textContent.trim())) {
          group = lined();
          const rg = document.createRange(); rg.setStartBefore(nodes[0]); rg.setEndAfter(nodes[nodes.length - 1]);
          const rects = [...rg.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5);
          if (rects.length) {
            const x0 = Math.min(...rects.map(r => r.left)), y0 = Math.min(...rects.map(r => r.top)), x1 = Math.max(...rects.map(r => r.right)), y1 = Math.max(...rects.map(r => r.bottom));
            const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
            // join runs, collapse white space as the browser does
            const runs = []; group.forEach(r => { const t = r.text.replace(/[ \t\n\r\f]+/g, " ").replace(/ *\u2028 */g, "\u2028"); if (!t) return; const last = runs[runs.length - 1];
              if (last && last.font === r.font && last.size === r.size && last.color === r.color && last.bold === r.bold && last.italic === r.italic) last.text += t; else runs.push({ ...r, text: t }); });
            runs.forEach((r, k) => { const nx = runs[k + 1]; if (!nx) return;
              if (r.text.endsWith(" ") && nx.text.startsWith("\u2028")) r.text = r.text.slice(0, -1);
              if (r.text.endsWith("\u2028") && nx.text.startsWith(" ")) nx.text = nx.text.slice(1); });
            if (runs.length) { runs[0].text = runs[0].text.replace(/^[ \u2028]+/, ""); runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/[ \u2028]+$/, ""); }
            const lines = 1 + runs.reduce((a, r) => a + (r.text.match(/\u2028/g) || []).length, 0);
            boxes.push({ x: x0 - sb.left, y: y0 - sb.top, w: x1 - x0, h: y1 - y0, align: cs.textAlign, lh, lines, runs, title: !!el.closest("h2"), m: mname(nodes[0].nodeType === 1 ? nodes[0] : nodes[0].parentElement) });
          }
        }
        group = []; nodes = [];
      };
      const inline = (node, parentEl) => {
        if (node.nodeType === 3) { if (node.textContent) { group.push({ node, el: parentEl }); nodes.push(node); } return; }
        if (node.nodeType !== 1 || inPic(node)) return;
        const ns = getComputedStyle(node);
        if (ns.display === "none") return;
        if (node.tagName === "BR") { group.push({ br: true, el: parentEl }); nodes.push(node); return; }
        if (ns.display === "inline") { node.childNodes.forEach(c => inline(c, node)); if (!node.childNodes.length) { nodes.push(node); } return; }
        flush(); walk(node);
      };
      el.childNodes.forEach(c => inline(c, el));
      flush();
    };
    walk(slide);
    const bg = getComputedStyle(slide).backgroundColor;
    const lensEl = slide.querySelector(".sl-lens"), ghostEl = slide.querySelector(".sl-ghost"), rel = r => ({ x: r.left - sb.left, y: r.top - sb.top, w: r.width, h: r.height });
    const lens = lensEl ? { ...rel(lensEl.getBoundingClientRect()), color: hex(getComputedStyle(lensEl).borderTopColor), alpha: alpha(getComputedStyle(lensEl).borderTopColor) } : null;
    const ghost = ghostEl ? { ...rel(ghostEl.getBoundingClientRect()), text: ghostEl.textContent.trim(), ...runOf(ghostEl.textContent.trim(), ghostEl) } : null;
    return { i: si, bg: hex(bg), boxes, lens, ghost, pics: pics.map(p => { const r = p.getBoundingClientRect(); return { x: r.left - sb.left, y: r.top - sb.top, w: r.width, h: r.height, m: mname(p), label: p.getAttribute("aria-label") || p.className.baseVal || p.className || "picture" }; }),
             notes: API.notes(si), title: API.titles[si], section: API.sections ? API.sections[si] : null };
  });
})()
""".replace("%s", json.dumps(PICS))


def cdp(ws, method, params=None, _id=[0]):
    _id[0] += 1
    ws.send(json.dumps({"id": _id[0], "method": method, "params": params or {}}))
    while True:
        msg = json.loads(ws.recv())
        if msg.get("id") == _id[0]:
            if "error" in msg:
                raise RuntimeError(f"{method}: {msg['error']}")
            return msg.get("result", {})


def js(ws, expr, wait=False):
    r = cdp(ws, "Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": wait})
    if "exceptionDetails" in r:
        raise RuntimeError(r["exceptionDetails"])
    return r["result"].get("value")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    which = sys.argv[1] if len(sys.argv) > 1 else "pitch"
    C = DECKS[which]
    extract = EXTRACT.replace("__API__", C["api"]).replace("__ID__", C["id"])
    STATIC.mkdir(exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="mitate_deck_"))
    html = tmp / "deck.html"
    html.write_text(build.page(), encoding="utf-8")
    proc = subprocess.Popen([CHROME, "--headless=new", f"--remote-debugging-port={PORT}", f"--user-data-dir={tmp / 'profile'}", "--no-first-run",
                             "--no-default-browser-check", "--hide-scrollbars", "--window-size=1280,900", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            try:
                requests.get(f"http://127.0.0.1:{PORT}/json/version", timeout=1); break
            except requests.RequestException:
                time.sleep(0.5)
        tab = requests.put(f"http://127.0.0.1:{PORT}/json/new", timeout=10).json()
        ws = websocket.create_connection(tab["webSocketDebuggerUrl"], timeout=180, suppress_origin=True)
        cdp(ws, "Page.enable")
        cdp(ws, "Emulation.setDeviceMetricsOverride", {"width": 1280, "height": 900, "deviceScaleFactor": 2, "mobile": False})
        cdp(ws, "Page.navigate", {"url": html.as_uri() + f"#print-{C['id']}"})
        js(ws, "new Promise(r => { const go = () => document.fonts.ready.then(() => setTimeout(r, 2500)); document.readyState === 'complete' ? go() : addEventListener('load', go); })", True)
        n = js(ws, f"document.querySelectorAll('#{C['id']}Stage .slide').length")
        assert n >= C["least"] and js(ws, "document.body.classList.contains('print-deck')"), "deck not in print mode"

        # 1. PDF, with the site's fonts
        pdf = cdp(ws, "Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True, "marginTop": 0, "marginBottom": 0, "marginLeft": 0, "marginRight": 0})
        (STATIC / f"{C['out']}.pdf").write_bytes(base64.b64decode(pdf["data"]))

        # 2. PowerPoint: print layout on screen, Office fonts, then read text and pictures
        cdp(ws, "Emulation.setEmulatedMedia", {"media": "print"})
        js(ws, f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(OFFICE)}; document.head.appendChild(s); }})()")
        js(ws, "new Promise(r => document.fonts.ready.then(() => setTimeout(r, 1200)))", True)
        spec = js(ws, extract)
        pics = tmp / "pics"; pics.mkdir()
        for s in spec:
            top = js(ws, f"(() => {{ const r = document.querySelectorAll('#{C['id']}Stage .slide')[{s['i']}].getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; }})()")
            for k, p in enumerate(s["pics"]):
                shot = cdp(ws, "Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True,
                                                           "clip": {"x": top[0] + p["x"], "y": top[1] + p["y"], "width": p["w"], "height": p["h"], "scale": 1}})
                f = pics / f"s{s['i']:02d}_{k}.png"
                f.write_bytes(base64.b64decode(shot["data"])); p["file"] = str(f)
        # the background of every slide: rules, table lines, tag outlines and fills, as the browser draws them, text hidden
        ref = Path(tempfile.gettempdir()) / f"mitate_ref_{which}"; ref.mkdir(exist_ok=True)
        BG = (".pptx-bg .slide, .pptx-bg .slide * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; }"
              f" .pptx-bg .slide :is({PICS}), .pptx-bg .slide .sl-lens, .pptx-bg .slide .sl-ghost {{ visibility: hidden !important; }}")
        js(ws, f"(() => {{ const s = document.createElement('style'); s.id = 'pptxbg'; s.textContent = {json.dumps(BG)}; document.head.appendChild(s); }})()")
        for bg in (False, True):
            js(ws, f"document.body.classList.toggle('pptx-bg', {'true' if bg else 'false'})"); js(ws, "new Promise(r => setTimeout(r, 300))", True)
            for s in spec:
                top = js(ws, f"(() => {{ const r = document.querySelectorAll('#{C['id']}Stage .slide')[{s['i']}].getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; }})()")
                shot = cdp(ws, "Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True, "clip": {"x": top[0], "y": top[1], "width": 1280, "height": 720, "scale": 1}})
                f = (pics / f"bg{s['i']:02d}.png") if bg else (ref / f"s{s['i'] + 1:02d}.png")
                f.write_bytes(base64.b64decode(shot["data"]))
                if bg: s["bg"] = str(f)
        (tmp / "spec.json").write_text(json.dumps({"title": C["title"], "slides": spec}, ensure_ascii=False), encoding="utf-8")
        ws.close()
    finally:
        proc.terminate()
    out = STATIC / f"{C['out']}.pptx"
    r = subprocess.run(["node", str(HERE / "tools" / "make_pptx.js"), str(tmp / "spec.json"), str(out)], capture_output=True, text=True, encoding="utf-8")
    print(r.stdout.strip()); assert r.returncode == 0, r.stderr
    for ext in ("pdf", "pptx"):
        shutil.copy2(STATIC / f"{C['out']}.{ext}", HERE / f"{C['dated']}.{ext}")
    print(f"{n} slides · static/{C['out']}.pdf {(STATIC / (C['out'] + '.pdf')).stat().st_size // 1024} KB · static/{C['out']}.pptx {out.stat().st_size // 1024} KB")
    print("spec and pictures:", tmp)


if __name__ == "__main__":
    main()
