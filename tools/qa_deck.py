"""Layout check for a deck in the built page, in headless Chrome. Run: python tools/qa_deck.py [pitch|plan]
Lays the slides out as for print and reports, per slide, where the content ends against the takeaway line and the footer,
anything that runs past the slide's edges, and text that says undefined or NaN or has a minus sign before a number.
With "office" as a second argument it measures the PowerPoint layout (Cambria, Calibri). Then, on screen, it steps through every slide with the morph on and reports script errors. Exit code 1 on any problem."""

import json
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE / "tools"))
sys.path.insert(0, str(HERE))
import build  # noqa: E402
import export_deck as ex  # noqa: E402

DECKS = {"pitch": ("deck", "MitateDeck"), "plan": ("bp", "MitatePlanDeck")}

MEASURE = r"""
(() => {
  const out = [];
  document.querySelectorAll('#%(id)sStage .slide').forEach((s, i) => {
    const sb = s.getBoundingClientRect(), r = el => el.getBoundingClientRect();
    const foot = s.querySelector('.sl-foot'), take = s.querySelector('.sl-take');
    const skip = '.sl-foot, .sl-foot *, .sl-take, .sl-take *, .sl-ghost, .sl-lens, .sl-plate, .sl-plate *';
    let bottom = 0, right = 0, left = 1e9, worst = '';
    s.querySelectorAll('*').forEach(el => {
      if (el.matches(skip) || el.closest('svg') && el.tagName !== 'svg') return;
      const b = r(el); if (!b.width || !b.height) return;
      if (b.bottom - sb.top > bottom) { bottom = b.bottom - sb.top; worst = el.className && el.className.baseVal !== undefined ? el.tagName : (el.className || el.tagName); }
      right = Math.max(right, b.right - sb.left); left = Math.min(left, b.left - sb.left);
    });
    // text lines that collide: every text node's line boxes, compared across different parent elements
    const lines = [], walker = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
    for (let t; (t = walker.nextNode());) {
      if (!t.textContent.trim() || t.parentElement.closest('.sl-ghost, .sl-plate, .sl-title, [aria-hidden=true]')) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      [...rg.getClientRects()].forEach(b => { if (b.width > 1 && b.height > 1) lines.push({ p: t.parentElement, b, t: t.textContent.trim().slice(0, 24) }); });
    }
    const hits = [];
    for (let a = 0; a < lines.length; a++) for (let c = a + 1; c < lines.length; c++) {
      const A = lines[a], B = lines[c]; if (A.p === B.p) continue;
      const ox = Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left), oy = Math.min(A.b.bottom, B.b.bottom) - Math.max(A.b.top, B.b.top);
      if (ox > 2 && oy > Math.min(A.b.height, B.b.height) * 0.35) hits.push(`"${A.t}" × "${B.t}"`);
    }
    const text = s.innerText;
    out.push({ hits: hits.slice(0, 4), i, title: s.getAttribute('aria-label'), bottom: Math.round(bottom), worst: String(worst).slice(0, 40),
      take: take ? Math.round(r(take).top - sb.top) : null, takeBottom: take ? Math.round(r(take).bottom - sb.top) : null,
      foot: foot ? Math.round(r(foot).top - sb.top) : null, right: Math.round(right), left: Math.round(left),
      bad: (text.match(/undefined|NaN|[−-]\s?\d/g) || []).join(' ') });
  });
  return out;
})()
"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    which = sys.argv[1] if len(sys.argv) > 1 else "plan"
    did, api = DECKS[which]
    import subprocess, requests, websocket
    tmp = Path(tempfile.mkdtemp(prefix="mitate_qa_"))
    html = tmp / "page.html"; html.write_text(build.page(), encoding="utf-8")
    proc = subprocess.Popen([ex.CHROME, "--headless=new", f"--remote-debugging-port={ex.PORT + 1}", f"--user-data-dir={tmp / 'profile'}", "--no-first-run",
                             "--hide-scrollbars", "--window-size=1440,900", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    problems = []
    try:
        for _ in range(60):
            try: requests.get(f"http://127.0.0.1:{ex.PORT + 1}/json/version", timeout=1); break
            except requests.RequestException: time.sleep(0.5)
        tab = requests.put(f"http://127.0.0.1:{ex.PORT + 1}/json/new", timeout=10).json()
        ws = websocket.create_connection(tab["webSocketDebuggerUrl"], timeout=120, suppress_origin=True)
        ex.cdp(ws, "Page.enable"); ex.cdp(ws, "Runtime.enable")
        ex.cdp(ws, "Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False})
        # 1. print layout
        ex.cdp(ws, "Page.navigate", {"url": html.as_uri() + f"#print-{did}"})
        ex.js(ws, "new Promise(r => { const go = () => document.fonts.ready.then(() => setTimeout(r, 2500)); document.readyState === 'complete' ? go() : addEventListener('load', go); })", True)
        ex.cdp(ws, "Emulation.setEmulatedMedia", {"media": "print"})
        if "office" in sys.argv:
            ex.js(ws, f"(() => {{ const s = document.createElement('style'); s.textContent = {json.dumps(ex.OFFICE)}; document.head.appendChild(s); }})()")
            ex.js(ws, "document.fonts.ready.then(() => 1)", True)
        ex.js(ws, "new Promise(r => setTimeout(r, 600))", True)
        rows = ex.js(ws, MEASURE % {"id": did})
        for s in rows:
            limit = s["take"] if s["take"] is not None else s["foot"]
            flag = []
            if limit is not None and s["bottom"] > limit - 6: flag.append(f"content to {s['bottom']} past {'takeaway' if s['take'] is not None else 'footer'} at {limit}")
            if s["take"] is not None and s["takeBottom"] > s["foot"] - 6: flag.append(f"takeaway to {s['takeBottom']} past footer at {s['foot']}")
            if s["right"] > 1280 - 40 or s["left"] < 40: flag.append(f"x from {s['left']} to {s['right']}")
            if s["bad"]: flag.append("text: " + s["bad"])
            if s["hits"]: flag.append("overlapping text: " + ", ".join(s["hits"]))
            print(f"{s['i'] + 1:02d} {s['title'][:44]:44s} bottom {s['bottom']:4d} ({s['worst']}) take {s['take']} foot {s['foot']}  {'; '.join(flag) or 'ok'}")
            problems += [f"slide {s['i'] + 1}: {f}" for f in flag]
        # 2. on screen: every slide with the morph, then back to the contents and into slide 5 (the numeral grows out of its line)
        ex.cdp(ws, "Emulation.setEmulatedMedia", {"media": "screen"})
        ex.cdp(ws, "Page.navigate", {"url": html.as_uri() + f"#{'bizplan' if which == 'plan' else 'pitch'}"})
        ex.js(ws, "new Promise(r => { const go = () => document.fonts.ready.then(() => setTimeout(r, 2500)); document.readyState === 'complete' ? go() : addEventListener('load', go); })", True)
        ex.js(ws, "window.__err = []; addEventListener('error', e => __err.push(e.message)); addEventListener('unhandledrejection', e => __err.push(String(e.reason)));")
        n = ex.js(ws, f"window.{api}.count")
        steps = list(range(1, n)) + [1, 5, 1, 0]
        for k in steps:
            ex.js(ws, f"window.{api}.go({k})"); ex.js(ws, "new Promise(r => setTimeout(r, 1000))", True)
        err = ex.js(ws, "window.__err")
        shown = ex.js(ws, f"document.querySelectorAll('#{did}Stage .slide.on').length")
        vt = ex.js(ws, "typeof document.startViewTransition")
        print(f"on screen: {n} slides stepped with view transitions ({vt}); errors: {err or 'none'}; slides showing at the end: {shown}")
        if err: problems.append(f"script errors: {err}")
        if shown != 1: problems.append(f"{shown} slides showing")
        ws.close()
    finally:
        proc.terminate()
    print("PROBLEMS:\n  " + "\n  ".join(problems) if problems else "all slides fit")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
