/* Build the PowerPoint from the slide spec that tools/export_deck.py reads out of the page.
   node tools/make_pptx.js spec.json out.pptx        (pptxgenjs on NODE_PATH: npm install pptxgenjs)
   Structured deck: theme fonts Cambria (titles) and Calibri (text), one layout per background (ink, paper, paper 2) with a
   title placeholder, sections, speaker notes. Every text block is an editable text box at the position the browser laid it
   out with the same Office fonts; charts, plates, diagrams and the QR code are pictures. Motion: what the page morphs keeps
   one name across slides (!!brand, !!t, !!lens, !!num ...), and every slide gets PowerPoint's Morph transition, so the same
   things glide in PowerPoint (2019 or Microsoft 365; older versions fade). */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");

const [specFile, outFile] = process.argv.slice(2);
const raw = JSON.parse(fs.readFileSync(specFile, "utf8")), spec = Array.isArray(raw) ? raw : raw.slides, TITLE = Array.isArray(raw) ? "Mitate for Clinics: pitch" : raw.title;
const IN = px => +(px / 96).toFixed(4), PT = px => +(px * 0.75).toFixed(2);
const W = 1280, H = 720;
const BG = { "0F0E0C": "Mitate ink", F7F5F0: "Mitate paper", EFEBE3: "Mitate paper 2" };
const SECTION = t => ({ "Title": "Opening", "The moment": "Opening", "The problem": "Problem", "Why now": "Problem", "The insight": "Problem", "Who it is for": "Problem",
  "The solution": "Solution", "How it works": "Solution", "The prototype": "Solution", "Proof of concept": "Proof", "What we tested": "Proof",
  "Competitors": "Market", "Our edge": "Market", "Limits and risks": "Market", "Business model": "Business", "Market": "Business", "Roadmap": "Business",
  "Team and ask": "Close", "Try it live": "Close" })[t] || "Pitch";
const FONT = f => /cambria|serif|instrument/i.test(f) ? "Cambria" : /consolas|mono/i.test(f) ? "Consolas" : /mincho/i.test(f) ? "Yu Mincho" : /yu gothic|gothic/i.test(f) ? "Yu Gothic" : "Calibri";
const CJK = /[　-ヿ㐀-鿿＀-￯]+/g;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";                          // 13.333 × 7.5 in, the slides' 1280 × 720 at 96 px an inch
pres.title = TITLE; pres.subject = "Entrepreneurship Advanced 2026, TUAT"; pres.author = "Team Mitate";
pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };

// one layout per background, each with the title placeholder where content slides put their title
const titleBox = spec.map(s => s.boxes.find(b => b.title)).filter(Boolean).filter(b => b.y < 160 && b.runs[0].size < 80);
const T = titleBox.length ? titleBox[0] : { x: 80, y: 91, w: 1060, h: 112 };
for (const [bg, name] of Object.entries(BG)) {
  pres.defineSlideMaster({
    title: name, background: { color: bg },
    objects: [{ placeholder: { options: { name: "title", type: "title", x: IN(T.x), y: IN(T.y), w: IN(1120), h: IN(130), fontFace: "Cambria", fontSize: 40, color: bg === "0F0E0C" ? "EDE8DF" : "1F1D1A", align: "left", valign: "top", margin: 0 }, text: "" } }]
  });
}

function runsOf(box) {
  const out = [];
  box.runs.forEach((r, ri) => {
    const parts = r.text.split("\n");
    parts.forEach((part, pi) => {
      const base = FONT(r.font), opt = { fontSize: PT(r.size), color: r.color, bold: r.bold, italic: r.italic };
      if (r.ls) opt.charSpacing = PT(r.ls);
      let at = 0; const segs = [];
      part.replace(CJK, (m, off) => { if (off > at) segs.push([part.slice(at, off), base]); segs.push([m, base === "Cambria" ? "Yu Mincho" : "Yu Gothic"]); at = off + m.length; return m; });
      if (at < part.length) segs.push([part.slice(at), base]);
      segs.forEach(([t, f]) => out.push({ text: t, options: { ...opt, fontFace: f } }));
      if (pi < parts.length - 1 && out.length) out[out.length - 1].options.breakLine = true;
    });
  });
  return out;
}

let lastSection = "";
for (const s of spec) {
  const master = BG[s.bg] || "Mitate paper", sec = s.section || SECTION(s.title);
  const used = new Set(), nm = (m, fallback) => { if (!m || used.has(m)) return fallback; used.add(m); return "!!" + m; };
  if (sec !== lastSection) { pres.addSection({ title: sec }); lastSection = sec; }
  const slide = pres.addSlide({ masterName: master, sectionTitle: sec });
  if (s.lens) slide.addShape(pres.shapes.OVAL, { x: IN(s.lens.x), y: IN(s.lens.y), w: IN(s.lens.w), h: IN(s.lens.h), fill: { type: "none" },
    line: { color: s.lens.color, width: 0.75, transparency: Math.round((1 - s.lens.alpha) * 100) }, objectName: "!!lens" });
  if (s.ghost) slide.addText(s.ghost.text, { x: IN(s.ghost.x), y: IN(s.ghost.y), w: IN(s.ghost.w + 40), h: IN(s.ghost.h), margin: 0, valign: "bottom", align: "right",
    fontFace: "Cambria", fontSize: PT(s.ghost.size), color: s.ghost.color, transparency: Math.round((1 - s.ghost.alpha) * 100), objectName: "!!num" });
  for (const [k, p] of s.pics.entries()) slide.addImage({ path: p.file, x: IN(p.x), y: IN(p.y), w: IN(p.w), h: IN(p.h), altText: p.label, objectName: nm(p.m, `picture ${k + 1}`) });
  for (const [k, b] of s.boxes.entries()) {
    const runs = runsOf(b); if (!runs.length) continue;
    const big = b.runs[0].size >= 80;
    if (b.title && !big && b.y < 160) {                 // the slide title goes into the layout's title placeholder
      slide.addText(runs, { placeholder: "title", align: "left", lineSpacing: PT(Math.max(b.lh, b.runs[0].size * 1.08)) });
      continue;
    }
    const w = Math.min(b.w * (big ? 1.12 : 1.04) + 4, W - b.x - 8), one = b.lines <= 1, h = one ? b.h : Math.max(b.h, b.lh) + 4;
    const align = b.align === "center" ? "center" : b.align === "right" || b.align === "end" ? "right" : "left";
    // one line: centre PowerPoint's own line on the browser's line box; several lines: exact spacing from the top
    slide.addText(runs, { x: IN(b.x), y: IN(b.y), w: IN(Math.max(w, 10)), h: IN(Math.min(h, H - b.y)), margin: 0, valign: one ? "middle" : "top", wrap: !big, align,
      ...(one ? {} : { lineSpacing: PT(Math.max(b.lh, b.runs[0].size * 1.08)) }), isTextBox: true, objectName: nm(b.m, `text ${k + 1}`) });
  }
  if (s.notes) slide.addNotes(s.notes);
}

// PowerPoint's Morph on every slide (fade where Morph is not known); goes right after the colour map, before any timing
const MORPH = '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">' +
  '<p:transition spd="slow" p14:dur="1100" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"><p159:morph option="byObject"/></p:transition></mc:Choice>' +
  '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>';
async function morph(file) {
  const JSZip = require("jszip"), zip = await JSZip.loadAsync(fs.readFileSync(file));
  const names = Object.keys(zip.files).filter(f => /^ppt\/slides\/slide\d+\.xml$/.test(f));
  for (const f of names) {
    let x = await zip.file(f).async("string");
    if (x.includes("p159:morph")) continue;
    if (x.includes("</p:clrMapOvr>")) x = x.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + MORPH); else x = x.replace("</p:cSld>", "</p:cSld>" + MORPH);
    zip.file(f, x);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  return names.length;
}

(async () => {
  await pres.writeFile({ fileName: outFile });
  console.log("morph on", await morph(outFile), "slides");
  try {
    const { applyTheme } = require(process.env.APPLY_THEME || "apply_theme.js");
    await applyTheme(outFile, { name: "Mitate", headFontFace: "Cambria", bodyFontFace: "Calibri",
      colors: { dk1: "1F1D1A", lt1: "F7F5F0", dk2: "0F0E0C", lt2: "EFEBE3", accent1: "B4532A", accent2: "2E4A6E", accent3: "D9875C", accent4: "7E98BC", accent5: "8A847A", accent6: "4A4640", hlink: "2E4A6E", folHlink: "B4532A" } });
    console.log("theme applied");
  } catch (e) { console.log("theme not applied:", e.message.split("\n")[0]); }
  console.log(`wrote ${path.basename(outFile)}: ${spec.length} slides`);
})();
