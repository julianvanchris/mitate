/* Pictures shared by the page and the pitch deck, drawn as inline SVG in the house palette.
   Every function returns markup; dark = true draws for an ink background. */
window.MitateArt = (function () {
  "use strict";
  const PAL = {
    paper: { ink: "#1F1D1A", ink2: "#4A4640", grey: "#8A847A", hair: "rgba(31,29,26,.16)", bg: "#F7F5F0", acc: "#B4532A", ind: "#2E4A6E", soft: "#E4DED3" },
    night: { ink: "#EDE8DF", ink2: "#CFC8BC", grey: "#9C958A", hair: "rgba(237,232,223,.16)", bg: "#0F0E0C", acc: "#D9875C", ind: "#7E98BC", soft: "#2A2622" }
  };
  const pal = dark => dark ? PAL.night : PAL.paper;
  const F = 'font-family="Inter Tight, Helvetica Neue, Arial, sans-serif"', M = 'font-family="JetBrains Mono, Consolas, monospace"',
    S = 'font-family="Instrument Serif, Georgia, serif"', J = 'font-family="Hiragino Sans, Yu Gothic, Noto Sans JP, sans-serif"';
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // wrap text into lines of at most n characters
  function wrap(t, n) { const out = []; let line = ""; for (const w of String(t).split(" ")) { if ((line + " " + w).trim().length > n) { out.push(line.trim()); line = w; } else line += " " + w; } if (line.trim()) out.push(line.trim()); return out; }
  const tspans = (lines, x, dy) => lines.map((l, i) => `<tspan x="${x}" dy="${i ? dy : 0}">${esc(l)}</tspan>`).join("");

  // ---------------------------------------------------------------- Linh's journey: seven steps, a feeling line, Mitate's moments
  function journey(dark) {
    const c = pal(dark), W = 1180, H = 330, x0 = 70, x1 = W - 70, yTop = 96, yBot = 236;
    const st = [
      ["Day 1", "Feels ill", "Fever and a headache in her room", 0.55, 0],
      ["Day 2", "Searches", "Japanese sites, a friend's advice, waits", 0.4, 0],
      ["Day 3", "Chooses a clinic", "Which one? Will they speak English?", 0.3, 1],
      ["Day 3", "Paper form", "A questionnaire in Japanese she half understands", 0.12, 1],
      ["Day 3", "Five minutes", "Translation app; the eye pain never comes up", 0.18, 1],
      ["Day 3", "Leaves", "Told it is probably a virus; unsure when to return", 0.35, 1],
      ["Day 4", "Worse at night", "Bleeding gums; does not know whom to call", 0.08, 1]
    ];
    const X = i => x0 + (x1 - x0) * i / (st.length - 1), Y = v => yBot - (yBot - yTop) * v;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Journey map of Linh's illness from the first fever to a worse night, with how she feels at each step">`;
    s += `<line x1="${x0}" x2="${x1}" y1="${Y(0.5)}" y2="${Y(0.5)}" stroke="${c.hair}" stroke-dasharray="3 5"/>`;
    s += `<text x="${x0 - 10}" y="${Y(0.92)}" ${M} font-size="11" fill="${c.grey}" text-anchor="end">better</text><text x="${x0 - 10}" y="${Y(0.02)}" ${M} font-size="11" fill="${c.grey}" text-anchor="end">worse</text>`;
    const d = st.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p[3]).toFixed(1)).join(" ");
    s += `<path class="draw" pathLength="1" d="${d}" fill="none" stroke="${c.ind}" stroke-width="2.5"/>`;
    st.forEach((p, i) => {
      const x = X(i), y = Y(p[3]);
      s += `<g class="pop"><circle cx="${x}" cy="${y}" r="${p[4] ? 9 : 6}" fill="${p[4] ? c.acc : c.bg}" stroke="${p[4] ? c.acc : c.ind}" stroke-width="2"/></g>`;
      s += `<text x="${x}" y="24" ${M} font-size="11" fill="${c.grey}" text-anchor="middle">${p[0]}</text>`;
      s += `<text x="${x}" y="48" ${S} font-size="22" fill="${c.ink}" text-anchor="middle">${esc(p[1])}</text>`;
      s += `<text x="${x}" y="${H - 66}" ${F} font-size="13" fill="${c.ink2}" text-anchor="middle">${tspans(wrap(p[2], 24), x, 16)}</text>`;
    });
    s += `<text x="${X(2)}" y="${H - 8}" ${M} font-size="11" fill="${c.acc}" text-anchor="start">● where Mitate steps in: intake in her language, the doctor's screen, the message after</text>`;
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- the trial: doctors alone, doctors with a chatbot, chatbot alone (Goh et al. 2024)
  function goh(dark, big) {
    const c = pal(dark), W = big ? 560 : 520, H = big ? 330 : 300, base = H - 58, top = 40;
    // medians from the paper: 74 (usual resources), 76 (with the chatbot); the chatbot alone scored 16 points above usual resources
    const bars = [["Doctors, usual resources", 74, c.grey], ["Doctors with a chatbot", 76, c.grey], ["The chatbot alone", 90, c.ind]];
    const bw = (W - 80) / 3 - 26, Y = v => base - (base - top) * (v - 40) / 60;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart: doctors with a chatbot scored about the same as doctors without it; the chatbot alone scored higher">`;
    s += `<line x1="40" x2="${W - 20}" y1="${base}" y2="${base}" stroke="${c.ink}" stroke-width="1"/>`;
    bars.forEach(([lab, v, col], i) => {
      const x = 50 + i * (bw + 26);
      s += `<rect class="grow-y" x="${x}" y="${Y(v)}" width="${bw}" height="${base - Y(v)}" fill="${col}" opacity="${i === 2 ? 1 : 0.55}"/>`;
      s += `<text x="${x + bw / 2}" y="${base + 20}" ${F} font-size="${big ? 15 : 13}" fill="${c.ink2}" text-anchor="middle">${tspans(wrap(lab, 16), x + bw / 2, 16)}</text>`;
    });
    s += `<text x="${50 + (bw + 26) / 2 + bw / 2}" y="${Y(76) - 14}" ${S} font-style="italic" font-size="${big ? 22 : 19}" fill="${c.ink}" text-anchor="middle">about the same</text>`;
    s += `<text x="${50 + 2 * (bw + 26) + bw / 2}" y="${Y(90) - 12}" ${S} font-style="italic" font-size="${big ? 22 : 19}" fill="${c.ind}" text-anchor="middle">higher</text>`;
    s += `<text x="40" y="18" ${M} font-size="11" fill="${c.grey}">diagnostic reasoning score, median, axis from 40</text>`;
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- idea map: value to the doctor against effort to build
  function ideaMap(ideas, dark) {
    const c = pal(dark), W = 520, H = 440, x0 = 54, x1 = W - 18, y0 = H - 46, y1 = 18;
    const X = e => x0 + (x1 - x0) * (e - 0.5) / 5, Y = v => y0 - (y0 - y1) * (v - 0.5) / 5;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter of twenty-four ideas by value to the doctor and effort to build">`;
    s += `<rect x="${x0}" y="${y1}" width="${(x1 - x0) / 2}" height="${(y0 - y1) / 2}" fill="${c.acc}" opacity=".06"/>`;
    s += `<line x1="${(x0 + x1) / 2}" x2="${(x0 + x1) / 2}" y1="${y1}" y2="${y0}" stroke="${c.hair}"/><line x1="${x0}" x2="${x1}" y1="${(y0 + y1) / 2}" y2="${(y0 + y1) / 2}" stroke="${c.hair}"/>`;
    s += `<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" stroke="${c.ink}"/><line x1="${x0}" x2="${x0}" y1="${y1}" y2="${y0}" stroke="${c.ink}"/>`;
    s += `<text x="${x0 + 8}" y="${y1 + 18}" ${M} font-size="11" fill="${c.acc}">quick wins</text>`;
    s += `<text x="${(x0 + x1) / 2}" y="${H - 12}" ${M} font-size="11" fill="${c.grey}" text-anchor="middle">effort to build →</text>`;
    s += `<text transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" ${M} font-size="11" fill="${c.grey}" text-anchor="middle">value to the doctor →</text>`;
    const seen = {};
    ideas.forEach((d, i) => {
      const k = d[5] + "," + d[4], n = seen[k] = (seen[k] || 0) + 1, off = (n - 1) * 15, ang = n * 2.1;
      const x = X(d[5]) + (n > 1 ? Math.cos(ang) * off : 0), y = Y(d[4]) + (n > 1 ? Math.sin(ang) * off : 0);
      s += `<g class="pt" data-i="${i}" tabindex="0" role="button" aria-label="Idea ${i + 1}: ${esc(d[1])}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${d[6] ? c.acc : c.bg}" stroke="${d[6] ? c.acc : c.ink}" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" ${M} font-size="10" fill="${d[6] ? "#fff" : c.ink}" text-anchor="middle">${i + 1}</text></g>`;
    });
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- storyboard frames: simple line drawings
  const frameSvg = body => `<svg viewBox="0 0 160 120" aria-hidden="true" fill="none" stroke="#1F1D1A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const STORY = [
    ["Waiting room", "Linh answers Mitate's questions on her phone, in Vietnamese.", frameSvg(`<rect x="58" y="14" width="44" height="86" rx="7"/><path d="M66 32h22a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H74l-6 5v-5h-2a5 5 0 0 1-5-5v-6a5 5 0 0 1 5-5z"/><path d="M94 60H74a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h12l6 5v-5h2" stroke="#B4532A"/><circle cx="80" cy="92" r="2.5"/>`)],
    ["A photo", "Mr. Sato photographs his medicine handbook; Mitate reads it.", frameSvg(`<rect x="34" y="30" width="62" height="74" rx="3"/><path d="M42 44h44M42 54h36M42 64h44M42 74h28"/><rect x="62" y="16" width="64" height="44" rx="6" stroke="#2E4A6E"/><circle cx="94" cy="38" r="11" stroke="#2E4A6E"/><path d="M42 84h22" stroke="#B4532A"/>`)],
    ["One screen", "Dr. Mori sees the summary, the list and what must not be missed.", frameSvg(`<rect x="18" y="14" width="124" height="80" rx="4"/><path d="M60 106h40M80 94v12"/><path d="M30 30h60M30 42h48" /><path d="M30 58h50" stroke="#2E4A6E" stroke-width="5"/><path d="M30 70h34" stroke="#2E4A6E" stroke-width="5"/><path d="M30 82h20" stroke="#2E4A6E" stroke-width="5"/><circle cx="122" cy="32" r="7" stroke="#B4532A"/><circle cx="122" cy="32" r="2.5" fill="#B4532A" stroke="none"/>`)],
    ["The next question", "He asks the one question that changes the plan.", frameSvg(`<path d="M30 30h80a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H62l-14 12V72H30a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8z"/><path d="M62 44c0-6 4-9 9-9s9 3 9 8c0 6-9 7-9 13M71 64v1" stroke="#B4532A"/><path d="M124 92l14 0M131 85l7 7-7 7" stroke="#2E4A6E"/>`)],
    ["The doctor decides", "He signs the plan; Mitate drafts the Japanese note.", frameSvg(`<rect x="40" y="16" width="80" height="92" rx="3"/><path d="M52 34h56M52 46h48M52 58h56M52 70h36"/><path d="M54 92c8-10 14 6 22-4s12 2 18-2" stroke="#B4532A"/><path d="M104 84l6 6 12-14" stroke="#2E4A6E"/>`)],
    ["Two days later", "A message in her language: how are you, come back if…", frameSvg(`<circle cx="44" cy="52" r="26"/><path d="M44 36v16l10 6"/><path d="M86 34h48a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-30l-12 10V70h-6a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8z" stroke="#B4532A"/><path d="M96 48h34M96 58h22"/>`)]
  ];
  const story = () => STORY.map(([t, l, svg], i) => `<div><div class="pic">${svg}</div><i>${String(i + 1).padStart(2, "0")}</i><b>${t}</b><span>${l}</span></div>`).join("");

  // ---------------------------------------------------------------- the things patients bring: a medicine handbook page, a boarding pass
  function handbook() {
    let s = `<svg viewBox="0 0 380 230" role="img" aria-label="A page of a Japanese medicine handbook with a pharmacy sticker">`;
    s += `<rect x="6" y="6" width="368" height="218" rx="6" fill="#F4F0E6" stroke="#CFC6B6"/>`;
    s += `<text x="22" y="34" ${J} font-size="13" fill="#4A4640">お薬手帳</text><text x="358" y="34" ${J} font-size="12" fill="#8A847A" text-anchor="end">佐藤 様</text>`;
    s += `<rect x="20" y="46" width="340" height="164" fill="#fff" stroke="#D9D2C4"/>`;
    s += `<text x="32" y="68" ${J} font-size="12" fill="#4A4640">調剤日 2026年11月24日　　○○薬局</text>`;
    s += `<line x1="32" x2="348" y1="78" y2="78" stroke="#E3DDD1"/>`;
    s += `<rect x="28" y="84" width="324" height="44" fill="rgba(217,135,92,.16)"/>`;
    s += `<text x="34" y="102" ${J} font-size="14" fill="#1F1D1A">アムロジピン錠5mg　1錠</text><text x="34" y="120" ${J} font-size="12" fill="#4A4640">1日1回 朝食後　7日分</text><text x="346" y="102" ${M} font-size="10" fill="#B4532A" text-anchor="end">NEW</text>`;
    s += `<text x="34" y="150" ${J} font-size="14" fill="#1F1D1A">ロスバスタチン錠2.5mg　1錠</text><text x="34" y="168" ${J} font-size="12" fill="#4A4640">1日1回 夕食後　28日分</text>`;
    s += `<text x="34" y="196" ${J} font-size="11" fill="#8A847A">めまい、ふらつきに注意してください。</text>`;
    s += `<circle cx="300" cy="170" r="40" fill="none" stroke="#7E98BC" stroke-width="2"/><path d="M328 198l22 22" stroke="#7E98BC" stroke-width="3"/>`;
    return s + `</svg>`;
  }
  function pass() {
    let s = `<svg viewBox="0 0 380 170" role="img" aria-label="A boarding pass from Hanoi to Tokyo Haneda dated 25 November 2026">`;
    s += `<rect x="6" y="6" width="368" height="158" rx="10" fill="#F4F0E6" stroke="#CFC6B6"/><line x1="276" x2="276" y1="14" y2="156" stroke="#CFC6B6" stroke-dasharray="4 4"/>`;
    s += `<text x="22" y="32" ${M} font-size="10" fill="#8A847A">BOARDING PASS · THẺ LÊN MÁY BAY</text>`;
    s += `<text x="22" y="82" ${S} font-size="44" fill="#1F1D1A">HAN</text><text x="160" y="82" ${S} font-size="44" fill="#1F1D1A">HND</text>`;
    s += `<path d="M110 70h38M140 64l8 6-8 6" stroke="#4A4640" stroke-width="1.5" fill="none"/>`;
    s += `<text x="22" y="100" ${F} font-size="11" fill="#4A4640">Hanoi</text><text x="160" y="100" ${F} font-size="11" fill="#4A4640">Tokyo Haneda</text>`;
    s += `<rect x="18" y="114" width="150" height="30" fill="rgba(217,135,92,.16)"/><text x="24" y="134" ${M} font-size="14" fill="#1F1D1A">25 NOV 2026</text>`;
    s += `<text x="186" y="134" ${M} font-size="12" fill="#4A4640">SEAT 32A</text>`;
    s += `<g fill="#1F1D1A">${Array.from({ length: 22 }, (_, i) => `<rect x="${290 + i * 3.6}" y="40" width="${i % 3 ? 1.6 : 2.6}" height="90"/>`).join("")}</g>`;
    s += `<circle cx="96" cy="128" r="34" fill="none" stroke="#7E98BC" stroke-width="2"/><path d="M120 152l18 14" stroke="#7E98BC" stroke-width="3"/>`;
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- memory: cached once vs searched each time
  function cag(dark) {
    const c = pal(dark), W = 1180, H = 250;
    const box = (x, y, w, h, t, sub, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${col}" stroke-width="1.4"/><text x="${x + 16}" y="${y + 28}" ${S} font-size="22" fill="${c.ink}">${esc(t)}</text><text x="${x + 16}" y="${y + 50}" ${F} font-size="13" fill="${c.ink2}">${esc(sub)}</text>`;
    const arr = (x1, y1, x2, y2, col, lab) => `<path class="draw" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="1.6" fill="none"/><path d="M${x2 - 8} ${y2 - 5}L${x2} ${y2}L${x2 - 8} ${y2 + 5}" stroke="${col}" stroke-width="1.6" fill="none"/>${lab ? `<text x="${(x1 + x2) / 2}" y="${y1 - 8}" ${M} font-size="11" fill="${col}" text-anchor="middle">${esc(lab)}</text>` : ""}`;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagram: a small stable library is cached into the model once; a large library is searched for each question; both feed the answer with sources">`;
    s += `<text x="0" y="22" ${M} font-size="11" fill="${c.ind}">CACHED · once a day</text>`;
    s += box(0, 34, 270, 70, "Clinic library", "protocols, red flags, core guidelines", c.ind);
    s += arr(276, 69, 420, 69, c.ind, "load once");
    s += box(426, 34, 290, 70, "Model's working memory", "ready before the patient arrives", c.ind);
    s += `<text x="0" y="148" ${M} font-size="11" fill="${c.grey}">RETRIEVED · every question</text>`;
    s += box(0, 160, 270, 70, "Large library", "drug labels, full guidelines, papers", c.grey);
    s += arr(276, 195, 420, 195, c.grey, "search");
    s += box(426, 160, 290, 70, "Passages for this patient", "shown to the doctor as evidence", c.grey);
    s += arr(722, 69, 860, 120, c.ind, "") + arr(722, 195, 860, 140, c.grey, "");
    s += `<rect x="866" y="86" width="314" height="88" rx="10" fill="none" stroke="${c.acc}" stroke-width="1.8"/><text x="884" y="120" ${S} font-size="24" fill="${c.ink}">The doctor's screen</text><text x="884" y="146" ${F} font-size="13" fill="${c.ink2}">each line with its source, or dropped</text>`;
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- positioning map
  function posMap(comp, dark, w, h) {
    const c = pal(dark), W = w || 600, H = h || 470, x0 = 40, x1 = W - 20, y0 = H - 46, y1 = 20;
    const X = v => x0 + (x1 - x0) * v, Y = v => y0 - (y0 - y1) * v;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Positioning map of competitors by who they talk to and how much of the visit they cover">`;
    s += `<rect x="${X(0.55)}" y="${Y(1)}" width="${X(1) - X(0.55)}" height="${Y(0.72) - Y(1)}" fill="${c.acc}" opacity=".07"/>`;
    s += `<text x="${X(0.57)}" y="${Y(0.72) - 8}" ${M} font-size="10.5" fill="${c.acc}">for the doctor · whole visit · Japan</text>`;
    s += `<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" stroke="${c.ink}"/><line x1="${x0}" x2="${x0}" y1="${y1}" y2="${y0}" stroke="${c.ink}"/>`;
    s += `<line x1="${X(0.5)}" x2="${X(0.5)}" y1="${y1}" y2="${y0}" stroke="${c.hair}" stroke-dasharray="3 5"/><line x1="${x0}" x2="${x1}" y1="${Y(0.5)}" y2="${Y(0.5)}" stroke="${c.hair}" stroke-dasharray="3 5"/>`;
    s += `<text x="${x0}" y="${H - 14}" ${M} font-size="11" fill="${c.grey}">talks to the patient</text><text x="${x1}" y="${H - 14}" ${M} font-size="11" fill="${c.grey}" text-anchor="end">works for the doctor</text>`;
    s += `<text transform="translate(16 ${y0}) rotate(-90)" ${M} font-size="11" fill="${c.grey}">one task</text><text transform="translate(16 ${y1 + 4}) rotate(-90)" ${M} font-size="11" fill="${c.grey}" text-anchor="end">the whole visit</text>`;
    comp.forEach((p, i) => {
      const x = X(p.x), y = Y(p.y), r = p.us ? 11 : 7, col = p.us ? c.acc : p.jp ? c.ind : c.grey;
      const right = p.x < 0.8;
      s += `<g class="pt pop" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.n)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${p.us ? c.acc : p.res ? "none" : col}" stroke="${col}" stroke-width="1.6" ${p.res ? 'stroke-dasharray="3 3"' : ""}/>`;
      s += `<text x="${(x + (right ? r + 6 : -r - 6)).toFixed(1)}" y="${(y + 4).toFixed(1)}" ${p.us ? S : F} font-size="${p.us ? 22 : 13}" fill="${p.us ? c.acc : c.ink}" text-anchor="${right ? "start" : "end"}">${esc(p.n)}</text></g>`;
    });
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- market rings
  function rings(all, sam, som, dark) {
    const c = pal(dark), W = 520, H = 400, cx = 200, cy = 200, R = 180;
    const r2 = R * Math.sqrt(sam / all), r3 = Math.max(10, R * Math.sqrt(som / all));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Rings: all general clinics, clinics in our target specialties, clinics we aim to win">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="1"/><circle cx="${cx}" cy="${cy + R - r2}" r="${r2.toFixed(1)}" fill="${c.ind}" opacity=".12" stroke="${c.ind}"/>`;
    s += `<circle cx="${cx}" cy="${cy + R - r3}" r="${r3.toFixed(1)}" fill="${c.acc}" stroke="${c.acc}"/>`;
    const lab = (y, t, sub, col) => `<line x1="${cx}" x2="${W - 150}" y1="${y}" y2="${y}" stroke="${c.hair}"/><text x="${W - 144}" y="${y - 2}" ${S} font-size="22" fill="${col}">${t}</text><text x="${W - 144}" y="${y + 16}" ${F} font-size="12" fill="${c.ink2}">${sub}</text>`;
    s += lab(cy - R + 20, Math.round(all).toLocaleString("en-US"), "all general clinics", c.ink);
    s += lab(cy + R - 2 * r2 + 24, Math.round(sam).toLocaleString("en-US"), "in our specialties (assumed share)", c.ind);
    s += lab(cy + R - r3, Math.round(som).toLocaleString("en-US"), "clinics we aim to win", c.acc);
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- who pays whom (deck)
  function bizloop(dark) {
    const c = pal(dark), W = 620, H = 380;
    const node = (x, y, t, sub, col) => `<circle cx="${x}" cy="${y}" r="46" fill="none" stroke="${col}" stroke-width="1.6"/><text x="${x}" y="${y + 2}" ${S} font-size="20" fill="${c.ink}" text-anchor="middle">${t}</text><text x="${x}" y="${y + 70}" ${F} font-size="12.5" fill="${c.ink2}" text-anchor="middle">${sub}</text>`;
    const flow = (x1, y1, x2, y2, t, col) => `<path class="draw" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="1.6" fill="none"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" ${M} font-size="11" fill="${col}" text-anchor="middle">${esc(t)}</text>`;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Who pays: clinics pay a monthly subscription, cities pay for the language add-on, record vendors share revenue; patients use it free">`;
    s += node(310, 180, "Mitate", "", c.acc);
    s += node(90, 80, "Clinic", "monthly subscription", c.ink);
    s += node(530, 80, "City", "language add-on", c.ind);
    s += node(90, 300, "Patient", "free, in their language", c.grey);
    s += node(530, 300, "Record vendor", "revenue share", c.ind);
    s += flow(136, 96, 266, 160, "¥ a month", c.acc) + flow(484, 96, 354, 160, "¥ a year", c.ind) + flow(354, 200, 484, 284, "interface", c.ind) + flow(266, 200, 136, 284, "message", c.grey);
    return s + `</svg>`;
  }

  return { journey, goh, ideaMap, story, handbook, pass, cag, posMap, rings, bizloop, wrap, esc };
})();
