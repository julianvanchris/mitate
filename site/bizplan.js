/* Section 12·c: the research-business plan as a deck, for Day 4 (9 December 2026). The course's ten sections (Session 10:
   executive summary; problem and customer; solution and science; technology readiness and roadmap; market and opportunity;
   business model; competition and advantage; team and partners; financial plan and funding; risks and impact), one or two
   slides each: fifteen slides after a cover and the contents, the course's limit. Same frame as the pitch (deck.js mount):
   arrow keys, thumbnails, Present, PDF and PowerPoint. Motion: the lens ring glides to a new place on every slide and the
   big background numeral morphs, growing out of its line in the contents; the slide leans toward the pointer and its layers
   shift with depth. Numbers: window.MITATE_PLAN, written with asserts by plan/plan_numbers.py, and the proof of concept's
   own simulation (window.MitateSim, lab.js); every planning number is marked as assumed on its slide. Fictional patients only. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const K = window.MitateDeckKit, P = window.MITATE_PLAN, D = window.MITATE, A = window.MitateArt, SIM = window.MitateSim;
  if (!K || !P || !D || !A || !SIM || !$("bp") || !$("bpStage")) return;
  const esc = K.esc;
  const M = 'font-family="JetBrains Mono, Consolas, monospace"', F = 'font-family="Inter Tight, Arial, sans-serif"', SF = 'font-family="Instrument Serif, Georgia, serif"';
  const n0 = v => Math.round(v).toLocaleString("en-US");
  const yen = v => "¥" + n0(v), mil = v => `¥${n0(v)} million`, bil = v => `¥${(v / 1e9).toFixed(1)} billion`, pct = v => `${Math.round(v * 100)} %`;
  const frac = v => [[1 / 4, "a quarter"], [1 / 3, "a third"], [1 / 2, "half"], [2 / 3, "two thirds"], [3 / 4, "three quarters"]].reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a)[1];
  const AS = `<span class="tag assume">assumed</span>`, UN = `<span class="tag untested">untested</span>`;
  const pad = k => String(k).padStart(2, "0");

  // ---------------------------------------------------------------- the ten sections (course, Session 10) and their fifteen slides
  const SECS = [["Executive summary", "The whole plan on one page", [1]], ["Problem and customer", "Who suffers, how much, evidence from users", [2, 3]],
    ["Solution and science", "What it is; the research behind it", [4, 5]], ["Technology readiness and roadmap", "Level now, next steps, milestones", [6, 7]],
    ["Market and opportunity", "Total, served and target market; why now", [8]], ["Business model", "Revenue model, unit economics, channels", [9, 10]],
    ["Competition and advantage", "Alternatives, positioning, IP", [11]], ["Team and partners", "Skills, gaps, advisers, partners", [12]],
    ["Financial plan and funding", "Assumptions, costs, the ask", [13, 14]], ["Risks and impact", "Main risks, what we do, social impact", [15]]];
  const NAMES = ["Executive summary", "Problem", "Customers", "Solution and value", "The science and our evidence", "Technology readiness", "Roadmap and milestones",
    "Market and why now", "Business model", "Go to market", "Competition, advantage and IP", "Team and partners", "Financial plan", "Funding and the ask", "Risks and impact"];
  const secOf = k => SECS.findIndex(s => s[2].includes(k));
  // where the lens ring sits on each slide (left, top, diameter in px); it glides between them
  const LENS = [[912, 172, 196], [1000, 430, 420], [890, -170, 520], [1010, 360, 440], [-200, 400, 440], [1010, -120, 380], [820, 300, 560],
    [1030, 420, 380], [-160, -160, 480], [1000, 380, 460], [880, -180, 500], [-170, 420, 420], [1040, 400, 400], [860, 240, 520], [1010, -150, 420], [-140, 380, 460], [960, 300, 480]];
  const lens = i => { const [x, y, d] = LENS[i]; return `<span class="sl-lens" data-m="lens" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;--z:16" aria-hidden="true"></span>`; };
  const ghost = k => `<div class="sl-ghost" data-m="num" style="--z:-22" aria-hidden="true">${pad(k)}</div>`;
  const head = k => `<div class="sl-k" data-m="k">${pad(k)} · Section ${secOf(k) + 1} · ${SECS[secOf(k)][0]}</div><div class="sl-brand"><span data-m="brand">Mitate</span><span class="jp">見立て</span></div>`;
  const foot = left => `<div class="sl-foot" data-m="foot"><span>${left}</span><span class="sl-pg"></span></div>`;
  const S = [];
  const add = (k, cls, html) => S.push([k ? NAMES[k - 1] : html.title, cls, `${lens(S.length)}${k ? ghost(k) + head(k) : ""}${k ? html : html.body}`]);

  // the proof of concept's smallest evidence: fictional patients drawn from its own model, right cause first after two questions
  const at2 = k => ({ best: Math.round(100 * SIM[k].best.curve[2]), form: Math.round(100 * SIM[k].all.curve[2]) });
  const E = { d: at2("dizzy"), f: at2("fever"), same: ["dizzy", "fever"].every(k => Math.abs(SIM[k].best.right - SIM[k].all.right) < 0.005) };
  const ask = P.stages[0], gate = P.gates[1], seed = P.stages[1], G = P.grants;

  // ---------------------------------------------------------------- pictures made for the plan
  function money() {         // revenue and costs a year (bars, up) and the cash we have used (area, down): all assumed
    const R = P.rows, W = 660, H = 380, x0 = 40, bw = 30, gap = (W - x0 - 20) / R.length, base = 196;
    const top = Math.max(...R.map(r => Math.max(r.rev, r.rev - r.op))), deep = Math.max(...R.map(r => -r.cum));
    const up = v => 150 * v / top, dn = v => 120 * v / deep;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Five-year plan: revenue rises past costs in ${P.firstProfit}; the cash used before then reaches about ${mil(P.trough)}">`;
    s += `<text x="${x0}" y="14" ${M} font-size="11" fill="#2E4A6E">REVENUE</text><text x="${x0 + 86}" y="14" ${M} font-size="11" fill="#8A847A">COSTS</text><text x="${x0 + 150}" y="14" ${M} font-size="11" fill="#B4532A">CASH USED SO FAR</text>`;
    let area = `M${x0} ${base}`;
    R.forEach((r, i) => {
      const cx = x0 + gap * i + gap / 2, cost = r.rev - r.op;
      s += `<rect class="grow-y" x="${cx - bw - 2}" y="${(base - up(r.rev)).toFixed(1)}" width="${bw}" height="${up(r.rev).toFixed(1)}" fill="#2E4A6E"/>`;
      s += `<rect class="grow-y" x="${cx + 2}" y="${(base - up(cost)).toFixed(1)}" width="${bw}" height="${up(cost).toFixed(1)}" fill="#C9C2B6"/>`;
      s += `<text x="${cx}" y="${H - 6}" ${M} font-size="12" fill="#4A4640" text-anchor="middle">${r.year}</text>`;
      area += ` L${cx} ${(base + dn(-r.cum)).toFixed(1)}`;
    });
    const last = x0 + gap * (R.length - 1) + gap / 2;
    s += `<path class="sl-in" d="${area} L${last} ${base} Z" fill="#B4532A" opacity=".16"/>`;
    s += `<path class="draw" pathLength="1" d="${area.replace(/^M[^L]*/, `M${x0 + gap / 2} ${(base + dn(-R[0].cum)).toFixed(1)}`)}" fill="none" stroke="#B4532A" stroke-width="2"/>`;
    s += `<line x1="${x0}" x2="${W - 10}" y1="${base}" y2="${base}" stroke="#1F1D1A" stroke-width="1"/>`;
    const t = R.reduce((a, r) => (r.cum < a.cum ? r : a)), ti = R.indexOf(t), tx = x0 + gap * ti + gap / 2;
    s += `<circle class="pop" cx="${tx}" cy="${(base + dn(-t.cum)).toFixed(1)}" r="5" fill="#B4532A"/>`;
    s += `<text x="${tx - 12}" y="${(base + dn(-t.cum) + 4).toFixed(1)}" ${SF} font-size="20" fill="#B4532A" text-anchor="end">about ${mil(P.trough)}</text>`;
    s += `<text x="${last}" y="${(base - up(R[R.length - 1].rev) - 10).toFixed(1)}" ${M} font-size="11" fill="#2E4A6E" text-anchor="middle">first profit</text>`;
    return s + `</svg>`;
  }
  function path3() {         // go to market: three stations on one road
    const st = [["First", "Clinics near universities and factories", "western Tokyo · the Listen pilot"], ["Next", "Cities with many foreign residents", "the language add-on"], ["Then", "Every clinic, through its record vendor", "as the standard clinic record spreads"]];
    const W = 1120, H = 210, xs = [40, 560, 1080];
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Go to market in three steps: clinics near universities, then cities, then every clinic through record vendors">`;
    s += `<path class="draw" pathLength="1" d="M40 60 C 300 0, 300 120, 560 60 S 820 0, 1080 60" fill="none" stroke="#EDE8DF" stroke-width="1.4"/>`;
    st.forEach(([w, t, sub], i) => {
      const x = xs[i], a = i === 0 ? "start" : i === 2 ? "end" : "middle";
      s += `<circle class="pop" cx="${x}" cy="60" r="10" fill="${i ? "#0F0E0C" : "#D9875C"}" stroke="#D9875C" stroke-width="2"/>`;
      s += `<text x="${x}" y="28" ${M} font-size="13" fill="#D9875C" text-anchor="${a}">${w.toUpperCase()}</text>`;
      s += `<text x="${x}" y="112" ${SF} font-size="27" fill="#EDE8DF" text-anchor="${a}">${esc(t)}</text>`;
      s += `<text x="${x}" y="140" ${F} font-size="15" fill="#9C958A" text-anchor="${a}">${esc(sub)}</text>`;
    });
    return s + `</svg>`;
  }
  function trl() {           // technology readiness, levels 1 to 9 (European Commission, Horizon 2020 annex G); where Mitate is and goes
    const W = 1120, H = 196, n = 9, g = 10, cw = (W - g * (n - 1)) / n, X = l => (l - 1) * (cw + g);
    const names = [["Basic", "principles"], ["Concept", "formulated"], ["Proof of", "concept"], ["Validated", "in the lab"], ["Validated in a", "relevant setting"],
      ["Shown in a", "relevant setting"], ["Prototype", "in real use"], ["Complete and", "qualified"], ["Proven in", "real use"]];
    const marks = { 3: "TODAY", 4: "16 DEC 2026", 7: "DEC 2027 · LISTEN", 8: "2030", 9: "2031" };
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Technology readiness: level 3 today, level 4 after the December tests, level 7 for Listen in three clinics by December 2027, levels 8 and 9 by 2030 and 2031">`;
    for (let l = 1; l <= n; l++) {
      const x = X(l), now = l === 3, done = l < 3;
      s += `<rect class="pop" x="${x.toFixed(1)}" y="44" width="${cw.toFixed(1)}" height="66" fill="${now ? "#B4532A" : done ? "#C9C2B6" : "none"}" stroke="${now ? "#B4532A" : done ? "#C9C2B6" : "#8A847A"}" stroke-width="1"/>`;
      s += `<text x="${(x + 14).toFixed(1)}" y="92" ${SF} font-size="36" fill="${now ? "#F7F5F0" : "#1F1D1A"}">${l}</text>`;
      names[l - 1].forEach((t, j) => { s += `<text x="${x.toFixed(1)}" y="${134 + 18 * j}" ${F} font-size="14" fill="${now ? "#B4532A" : "#4A4640"}">${t}</text>`; });
      if (marks[l]) s += `<text x="${(l === 9 ? x + cw : x).toFixed(1)}" y="30" ${M} font-size="11.5" fill="${now ? "#B4532A" : "#2E4A6E"}" text-anchor="${l === 9 ? "end" : "start"}">${marks[l]}</text><line x1="${(l === 9 ? x + cw - 1 : x + 1).toFixed(1)}" x2="${(l === 9 ? x + cw - 1 : x + 1).toFixed(1)}" y1="35" y2="44" stroke="${now ? "#B4532A" : "#2E4A6E"}"/>`;
    }
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- cover and contents (not counted in the fifteen)
  add(0, "s-dark", { title: "Cover", body: `
    <div class="sl-plate bp-plate" style="--z:-12"><i class="neg"></i><i class="pos"></i></div>
    <div class="sl-k" data-m="k">Entrepreneurship Advanced · TUAT · Day 4, 9 December 2026</div>
    <h2 class="sl-title" style="--z:6"><span data-m="brand">Mitate</span></h2>
    <div class="sl-jp">見立て · 事業計画</div>
    <p class="sl-lede">Research-business plan.</p>
    <p class="sl-sub" style="max-width:600px">A second look for clinic doctors in Japan. It listens to the patient in their own language and shows the doctor what must not be missed, the next question and the evidence. The doctor decides.</p>
    <p class="sl-sub sl-names" id="bpNames"></p>
    ${foot("Plate: 腸胃篇圖, Kaitai Shinsho, 1774 · public domain · planning numbers are assumptions until the tests replace them")}` });
  add(0, "s-paper", { title: "Contents", body: `
    <div class="sl-k" data-m="k">Contents</div><div class="sl-brand"><span data-m="brand">Mitate</span><span class="jp">見立て</span></div>
    <h2 data-m="t">Ten sections, <em>fifteen slides.</em></h2>
    <ol class="sl-toc10">${SECS.map(([n, d, ks], i) => `<li><span class="s">${i + 1}</span><b>${n}</b><small>${d}</small><span class="pp">${ks.map(k => `<span data-m="num@${k + 1}">${pad(k)}</span>`).join("")}</span></li>`).join("")}</ol>
    <p class="sl-take" style="font-size:24px">Every box on our canvas is a hypothesis. <em>This plan says which we test first.</em></p>
    ${foot("Sections: the research-business plan, course Session 10 · slide numbers on the right")}` });

  // ---------------------------------------------------------------- 1. executive summary
  add(1, "s-dark", `
    <h2 data-m="t">A second look, <em>before the first decision.</em></h2>
    <p class="sl-sub" style="max-width:1000px">Mitate listens to the patient in their own language, then shows the clinic doctor what it could be, what must not be missed, the next best question and the evidence for each line. The doctor decides; Mitate drafts the note. Today it runs on fictional patients only.</p>
    <div class="sl-nums">
      <div><b>${n0(P.clinics)}</b><span>general clinics in Japan, 2024: our customers</span></div>
      <div><b class="acc">4 in 5</b><span>missed diagnoses in primary care began in the visit itself</span></div>
      <div><b>${yen(P.price)}</b><span>a month per clinic, a subscription ${AS}</span></div>
      <div><b>${mil(P.trough)}</b><span>to reach an operating profit in ${P.firstProfit} ${AS}</span></div>
    </div>
    <p class="sl-take" style="font-size:27px">We are raising ${mil(ask.m)} in grants in spring 2027, <em>then proving in three clinics, by December, that doctors use it.</em></p>
    ${foot("Sources: MHLW 2025; Singh et al. 2013 · price, funding and the plan are assumptions")}`);

  // ---------------------------------------------------------------- 2. problem and customer
  add(2, "s-paper", `
    <h2 data-m="t">Diagnosis fails quietly, <em>mostly in the conversation.</em></h2>
    <div class="sl-split">
      <ul class="sl-facts">
        <li><b>Most of us</b><span>will meet a diagnostic error at least once in our lives.</span></li>
        <li><b class="acc">Four in five</b><span>missed diagnoses in primary care began in the visit itself.</span></li>
        <li><b>About half</b><span>of malpractice claims against internists in Japan concern diagnosis.</span></li>
      </ul>
      <div class="sl-pic" style="padding-top:30px">${K.visit()}</div>
    </div>
    ${foot("Sources: NASEM 2015; Singh et al. 2013; Watari 2021")}`);
  add(3, "s-paper2", `
    <h2 data-m="t">Doctors use it, <em>clinics and cities pay.</em></h2>
    <div class="sl-split" style="grid-template-columns:.8fr 1.2fr;gap:48px">
      <div class="sl-people sl-people-col">
        <div class="pri"><div class="ini">M</div><b>Dr. Mori, 58</b><span>The user. Runs a clinic alone; pays with his time.</span></div>
        <div><div class="ini">L</div><b>Linh, 24</b><span>A patient. Student from Vietnam; her story gets lost in translation.</span></div>
        <div><div class="ini">S</div><b>Mr. Sato, 74</b><span>A patient. Lives alone; a new pill he forgot to mention.</span></div>
      </div>
      <ul class="sl-seg">
        <li class="h"><span>Segment</span><span>Job to be done</span><span>Who pays</span></li>
        <li class="first"><b>Clinics with many foreign patients</b><span>understand the history without an interpreter</span><span>the clinic, with a city subsidy</span></li>
        <li><b>Solo and small clinics</b><span>see more patients safely; draft the note</span><span>the clinic, monthly</span></li>
        <li><b>Hospital outpatient and night clinics</b><span>a second look when the senior doctor is away</span><span>the hospital, per department</span></li>
        <li><b>Record vendors</b><span>offer AI without building it</span><span>revenue share</span></li>
      </ul>
    </div>
    <p class="sl-take" style="font-size:24px">First: clinics in western Tokyo. <em>Evidence from users: none yet; five doctors and five clinics by 16 December.</em></p>
    ${foot("Composite people: quotes and segments are assumptions until interviews confirm them")}`);

  // ---------------------------------------------------------------- 3. solution and science
  add(4, "s-dark", `
    <h2 data-m="t">One screen, <em>and something for everyone in the room.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.15fr .85fr;gap:44px;margin-top:10px">
      <div class="sl-pic">${K.screen()}</div>
      <ul class="sl-list sl-val">
        <li><i>Doctor</i>a second look in seconds<small>a source on every line, and the next best question</small></li>
        <li><i>Patient</i>understood in their own language<small>グルグル stays グルグル, next to “spinning”</small></li>
        <li><i>Clinic</i>shorter visits, a drafted note<small>fewer callbacks</small></li>
        <li><i>City</i>equal access to care<small>for foreign residents</small></li>
      </ul>
    </div>
    ${foot("Design, untested · fictional patient · the doctor decides")}`);
  const CHK = window.MitateChecks || [], pass = CHK.filter(t => t.pass).length;
  add(5, "s-paper", `
    <h2 data-m="t">The research behind it, <em>and our smallest evidence.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.02fr .98fr;gap:40px;margin-top:14px">
      <div class="sl-pic">${window.MitateCurve("dizzy", false)}</div>
      <ul class="sl-list">
        <li><i>A</i>Reads symptoms in six languages<small>Japanese onomatopoeia included</small></li>
        <li><i>B</i>Finds the evidence for every line<small>a cached clinic pack, and a library searched per question</small></li>
        <li><i>C</i>Asks the question that tells the most<small>Bayes' rule and expected information gain</small></li>
        <li><i>D</i>${K.NUMW[pass] || pass} checks pass on the code<small>it runs in the site today; doctors and patients come next</small></li>
      </ul>
    </div>
    <p class="sl-take" style="font-size:22px">Two questions: the right cause first for ${E.d.best} in 100 fictional patients, ${E.d.form} with a fixed form. <em>A lead from a simulation on its own numbers.</em></p>
    ${foot(`2,000 fictional patients a complaint; fever ${E.f.best} vs ${E.f.form}; ${E.same ? "same final accuracy" : "final accuracy differs"} · Chan et al. 2025; Lewis et al. 2020`)}`);

  // ---------------------------------------------------------------- 4. technology readiness and roadmap
  add(6, "s-paper2", `
    <h2 data-m="t">Readiness level 3 today. <em>It runs; no doctor has used it.</em></h2>
    <div class="sl-pic" style="margin-top:26px">${trl()}</div>
    <ul class="sl-list sl-list-3" style="margin-top:20px">
      <li><i>01</i>16 Dec 2026: level 4<small>five doctors read six fictional cases with Mitate; one suggestion is planted wrong</small></li>
      <li><i>02</i>Dec 2027: level 7 for Listen<small>three real clinics, July to December, once the grants arrive</small></li>
      <li><i>03</i>2030 to 2031: levels 8 and 9<small>the clinical study, the device application, then approval</small></li>
    </ul>
    ${foot("Levels: European Commission, Horizon 2020 annex G, 2014 · Mitate's levels are our reading")}`);
  add(7, "s-paper", `
    <h2 data-m="t">What we prove, by when. <em>And what we do if not.</em></h2>
    <p class="sl-sub ladder-from"><b>From today:</b> the proof of concept runs and ${String(K.NUMW[pass] || pass).toLowerCase()} checks pass on its code, on fictional patients. No doctor or clinic has tried it yet.</p>
    <table class="sl-ladder"><thead><tr><th>By</th><th>Money</th><th>We want</th><th>To prove</th><th>Pass bar</th><th>If not</th></tr></thead><tbody>
      ${P.gates.map((g, k) => `<tr${k ? "" : ' class="now"'}><td>${esc(g.by)}</td><td>${esc(g.money)}</td><td>${esc(g.goal)}</td><td><b>${esc(g.prove)}</b></td><td>${esc(g.bar)}</td><td>${esc(g.pivot)}</td></tr>`).join("")}
    </tbody></table>
    ${foot("Money, clinics: the five-year plan, assumed · bars set before each test · Goh et al. 2024; Dratsch et al. 2023")}`);

  // ---------------------------------------------------------------- 5. market and opportunity
  add(8, "s-paper2", `
    <h2 data-m="t">One clinic in a hundred <em>is a business.</em></h2>
    <div class="sl-split" style="grid-template-columns:.8fr 1.2fr;align-items:center;gap:40px;margin-top:12px">
      <div class="sl-pic">${A.rings(P.clinics, P.spec, P.target, false)}</div>
      <div>
        <ul class="sl-seg sl-mkt">
          <li class="h"><span></span><span>clinics</span><span>a year</span></li>
          <li><b>All general clinics</b><span>${n0(P.clinics)}</span><span>${bil(P.tam)}</span></li>
          <li><b>Our specialties, ${pct(P.specShare)} ${AS}</b><span>${n0(P.spec)}</span><span>${bil(P.sam)}</span></li>
          <li class="first"><b>Our target, ${pct(P.targetShare)} ${AS}</b><span>${n0(P.target)}</span><span>${mil(P.som / 1e6)}</span></li>
        </ul>
        <p class="sl-sub" style="font-size:15px;margin-top:10px">At ${yen(P.price)} a month per clinic. Specialties: internal medicine, family medicine, paediatrics.</p>
        <ul class="sl-why">
          <li><b>Hours capped</b>Most doctors' overtime: 960 hours a year, since April 2024</li>
          <li><b>Four million neighbours</b>Foreign residents: ${(P.foreign / 1e6).toFixed(1)} million at the end of 2025, a record</li>
          <li><b>One doctor, no beds</b>Almost every general clinic has no beds</li>
          <li><b>Rules arriving</b>Draft review points for generative-AI devices, September 2026</li>
        </ul>
      </div>
    </div>
    ${foot("MHLW 2025; MHLW overtime rules; Immigration Services Agency 2026; PMDA 2026 · shares and price assumed")}`);

  // ---------------------------------------------------------------- 6. business model
  add(9, "s-paper", `
    <h2 data-m="t">Clinics subscribe. <em>Cities pay for languages.</em></h2>
    <div class="sl-tiers">
      <div><i>Listen</i><b>${yen(P.listen)}</b><small>a month ${AS}</small><span>Intake in the patient's language and a drafted Japanese note. A documentation tool: no approval needed.</span></div>
      <div class="pri"><i>Second look</i><b>${yen(P.second)}</b><small>a month ${AS}</small><span>Everything in Listen, evidence for every line and the next best question. The doctor decides.</span></div>
      <div><i>Diagnosis</i><b>Later</b><small>after approval</small><span>Ranked possibilities as approved medical device software, and a hospital outpatient version.</span></div>
    </div>
    <div class="sl-nums sl-nums-3">
      <div><b>${yen(P.gpClinic)}</b><span>gross profit a clinic a year, at ${yen(P.price)} and ${pct(P.margin)} margin ${AS}</span></div>
      <div><b>${P.payback} months</b><span>to earn back the ${yen(P.cac)} it costs to win a clinic ${AS}</span></div>
      <div><b>Also</b><span>a set-up fee, the cities' language add-on, a revenue share with record vendors</span></div>
    </div>
    ${foot("Prices, margin and the cost of winning a clinic are planning assumptions · patients use it free")}`);
  add(10, "s-dark", `
    <h2 data-m="t">Start where language hurts most, <em>then follow the records.</em></h2>
    <div class="sl-pic" style="margin-top:34px">${path3()}</div>
    <ul class="sl-list sl-list-3">
      <li><i>01</i>District medical associations<small>someone clinics already trust</small></li>
      <li><i>02</i>Record vendors' marketplaces<small>a revenue share, no sales team of our own at first</small></li>
      <li><i>03</i>Doctors' word of mouth<small>our advisers, and the monthly safety report</small></li>
    </ul>
    <p class="sl-take" style="font-size:26px">Our first customer will come from <em>someone who already trusts us.</em></p>
    ${foot("Course, Day 3: the first customer comes from someone who already trusts you · clinic record: Ueno 2026")}`);

  // ---------------------------------------------------------------- 7. competition and advantage
  add(11, "s-paper2", `
    <h2 data-m="t">Strong players, each with one piece. <em>We aim for the whole visit.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.1fr .9fr;gap:40px;margin-top:4px">
      <div class="sl-pic">${A.posMap(D.COMP, false, 640, 430)}</div>
      <ul class="sl-list">
        <li><i>01</i>Ubie leads AI intake in Japan<small>in ${n0(P.ubie)} institutions</small></li>
        <li><i>02</i>Imaging AI reads one kind of picture<small>and clinician tools from the US follow US practice</small></li>
        <li><i>03</i>Our edge is a design goal, untested<small>the whole visit, Japanese practice, the patient's language, a source on every line</small></li>
        <li><i>04</i>IP: nothing filed<small>the methods are public; we would own the curated clinic pack, the safety tests per language and the code</small></li>
      </ul>
    </div>
    ${foot("Our reading of public pages, 30 November 2026 · Ubie product page · dashed circles: research systems")}`);

  // ---------------------------------------------------------------- 8. team and partners
  add(12, "s-paper", `
    <h2 data-m="t">Three of us, <em>and a seat for a clinician.</em></h2>
    <div class="sl-team" id="bpTeam"></div>
    <div class="sl-cols sl-cols-plain">
      <div><b>Gaps</b><ul><li>A clinical lead, before any pilot</li><li>Regulatory work, before we consult PMDA</li><li>Selling to clinics: an association or a record vendor</li></ul></div>
      <div><b>We ask for</b><ul><li>Five clinic doctors or senior medical students, one hour each</li><li>Ten people once lost for words at a Japanese clinic</li><li>One clinical mentor who will tell us when we are wrong</li></ul></div>
      <div><b>Partners</b><ul><li>District medical associations</li><li>Electronic record vendors</li><li>Medical interpreter services</li><li>City international associations</li></ul></div>
    </div>
    ${foot("Roles as of 2 December 2026 · no adviser or partner has agreed yet")}`);

  // ---------------------------------------------------------------- 9. financial plan and funding
  const R = P.rows, res = r => r.op >= 0 ? `profit ${n0(r.op)}` : `loss ${n0(-r.op)}`;
  add(13, "s-paper2", `
    <h2 data-m="t">Five years to an operating profit. <em>Every number assumed.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.1fr .9fr;gap:40px;margin-top:6px">
      <div class="sl-pic">${money()}</div>
      <div>
        <table class="sl-fin"><thead><tr><th>¥ million</th>${R.map(r => `<th>${r.year}</th>`).join("")}</tr></thead><tbody>
          <tr><td>Clinics, year end</td>${R.map(r => `<td>${n0(r.clinics)}</td>`).join("")}</tr>
          <tr><td>Revenue</td>${R.map(r => `<td>${n0(r.rev)}</td>`).join("")}</tr>
          <tr><td>Team</td>${R.map(r => `<td>${n0(r.team)}</td>`).join("")}</tr>
          <tr><td>Winning clinics</td>${R.map(r => `<td>${n0(r.acq)}</td>`).join("")}</tr>
          <tr class="res"><td>Result</td>${R.map(r => `<td class="${r.op >= 0 ? "pos" : ""}">${res(r)}</td>`).join("")}</tr>
        </tbody></table>
        <p class="sl-sub" style="font-size:15.5px;margin-top:14px">Assumed: ${yen(P.price)} a month, a ${pct(P.margin)} margin, ${yen(P.cac)} to win a clinic. The cost of each visit is not yet measured. The pilot clinics use it free in 2027; running costs are covered at ${n0(P.breakeven)} clinics. About ${frac(P.teamShare)} of the money pays the team, ${frac(1 - P.teamShare)} wins clinics.</p>
      </div>
    </div>
    ${foot("Assumed: price, margin, cost to win a clinic and team cost, as on slide 09 · the clinical study is not yet sized")}`);
  add(14, "s-dark", `
    <h2 data-m="t">Grants first, then the pilot. <em>It proves that doctors use Mitate.</em></h2>
    <div class="sl-ask4">
      <div><i>Raising</i><b class="acc">${mil(ask.m)}</b><span>in grants, applied for in spring 2027; two calls give up to ${mil(P.grantFound)}, ${mil(ask.m - P.grantFound)} not yet found</span></div>
      <div><i>To achieve</i><b>Three clinics</b><span>Listen in real visits, July to December, free, with ethics approval</span></div>
      <div><i>By</i><b>${esc(gate.by)}</b><span>the pilot starts only once the money has arrived</span></div>
      <div><i>Proves, to whom</i><b>${esc(gate.prove)}</b><span>to the seed investors: a university-linked venture fund and angels</span></div>
    </div>
    <ol class="sl-seq">
      <li><i>Now to 16 Dec 2026</i><b>No money</b><span>three free tests: five doctors, five clinics, one adviser</span></li>
      <li><i>Jan to Mar 2027</i><b>Apply</b><span>${G.map(g => `${esc(g.name)}, up to ${mil(g.m)}`).join("; ")}</span></li>
      <li><i>Apr to Jun 2027</i><b>Get ready</b><span>${esc(G[0].name)} money; ethics approval, a clinical lead, three clinics signed</span></li>
      <li class="key"><i>Jul to Dec 2027</i><b>Pilot</b><span>${esc(G[1].name)} money; Listen in three clinics, six months, free</span></li>
      <li><i>Dec 2027</i><b>Decide</b><span>bar passed: we ask seed investors for ${mil(seed.m)} in ${esc(seed.when)}</span></li>
    </ol>
    <p class="sl-bar"><b>Pass bar:</b> ${esc(gate.bar.charAt(0).toLowerCase() + gate.bar.slice(1))}. <b>If not:</b> we do not ask them; ${esc(gate.pivot.charAt(0).toLowerCase() + gate.pivot.slice(1))}. <b>No grant:</b> no pilot; we apply again in September, money from January 2028.</p>
    ${foot("Calls: NEDO NEP 2026; GTIE GAP fund 2026 to 2028 · 2027 dates assume both cycles repeat · eligibility not yet checked")}`);

  // ---------------------------------------------------------------- 10. risks and impact
  add(15, "s-paper", `
    <h2 data-m="t">The risks we heard, <em>and what we do about each.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.5fr .5fr;gap:40px;margin-top:14px">
      <table class="sl-risk"><thead><tr><th>Risk</th><th>What we do</th></tr></thead><tbody>
        <tr><td>No clinician on the team</td><td>No pilot and no ethics application without a clinical lead; we ask one mentor now.</td></tr>
        <tr><td>The pilot tests Listen, not the second look</td><td>The 16 December test checks the second look first; if it fails, we sell Listen and the note alone.</td></tr>
        <tr><td>A small, friendly pilot</td><td>The bar is set before the pilot; we report every clinic we asked, not only those that said yes.</td></tr>
        <tr><td>Software can be a medical device</td><td>Start as a documentation tool; consult PMDA before the second look.</td></tr>
        <tr><td>Patient data, a wrong translation</td><td>Consent in the patient's language; the security guideline; the doctor decides.</td></tr>
        <tr><td>Grant money not yet won</td><td>No grant, no pilot: two calls give up to ${mil(P.grantFound)}; we read their rules first and measure the cost of each visit.</td></tr>
      </tbody></table>
      <div class="sl-impact"><div class="sl-k2">Impact, if it works ${UN}</div><ul class="sl-list">
        <li>Patients understood in their own language</li><li>Fewer missed diagnoses</li><li>Doctors' hours kept for patients</li></ul></div>
    </div>
    <p class="sl-take" style="font-size:24px">Set the bar first, collect the data second, <em>show every result.</em></p>
    ${foot("MHLW 2018 notice; PMDA 2026; MHLW security guideline 6.0 · thank you, ありがとうございました")}`);

  const NOTES = {
    "Cover": "This is the research-business plan for Mitate, a second look for clinic doctors in Japan, in the course's ten sections. Numbers marked assumed are planning assumptions that our tests will replace.",
    "Contents": "Ten sections, one or two slides each: summary, problem and customer, solution and science, readiness and roadmap, market, business model, competition, team, money, and risks.",
    "Executive summary": `Mitate listens to the patient in their own language and shows the doctor what must not be missed, the next question and the evidence. Our customers are Japan's general clinics, about a hundred and five thousand. We plan a subscription of ${n0(P.price)} yen a month, and about ${n0(P.trough)} million yen to reach an operating profit in ${P.firstProfit}. Today it runs on fictional patients only. We are raising ${n0(ask.m)} million yen in grants in spring 2027; once the money arrives, three clinics use it from July to December, to prove that doctors use it.`,
    "Problem": "Diagnosis fails quietly. Four in five missed diagnoses in primary care began in the visit itself. In Japan about half of the malpractice claims against internists concern diagnosis.",
    "Customers": "The doctor uses Mitate; the clinic pays monthly; cities pay for the language add-on. We start with clinics in western Tokyo that see many international students and workers. We have no evidence from users yet: five doctors and five clinics by the sixteenth of December.",
    "Solution and value": "One screen: intake in the patient's language, possibilities each with its source, and the next question. The doctor gets a second look in seconds, the patient is understood, the clinic saves time, and the city gets equal access to care.",
    "The science and our evidence": `Three pieces of research: reading symptoms across languages, finding the evidence with a cached clinic pack and retrieval, and choosing the next question by Bayes' rule and information gain. Our smallest evidence: in a simulation of two thousand fictional patients, after two questions the right cause came first for ${E.d.best} in a hundred, against ${E.d.form} with a fixed form. The patients are built from the model's own numbers, and every method ends at the same accuracy, so this is a lead, not proof.`,
    "Technology readiness": "On the European scale of technology readiness we are at level three: an experimental proof of concept. The December test with five doctors brings level four. Listen in three real clinics, from July to December 2027 once the grants arrive, is level seven for Listen. The clinical study and approval are levels eight and nine.",
    "Roadmap and milestones": `Every row has a date, the money, what we want, what it proves, a pass bar set before the test, and what we do if we miss it. By the sixteenth of December, three tests. By the end of 2027, two of the three pilot clinics should agree to pay. By the end of 2028, thirty clinics paying about ${n0(P.price)} yen a month, each won for ${n0(P.cac)} yen or less. By 2030, the clinical study and running costs covered from ${n0(P.breakeven)} clinics.`,
    "Market and why now": `There are ${n0(P.clinics)} general clinics in Japan. If one in a hundred pays ${n0(P.price)} yen a month, that is about ${n0(P.som / 1e6)} million yen a year. The shares and the price are our assumptions. Why now: doctors' overtime is capped, foreign residents are at a record, most clinics are small, and the regulator drafted review points for generative-AI devices this September.`,
    "Business model": `Three tiers. Listen at ${n0(P.listen)} yen a month needs no approval. Second look at ${n0(P.second)} yen adds evidence and the next question. Diagnosis comes after approval. A clinic brings about ${n0(P.gpClinic)} yen of gross profit a year, and the cost of winning it is earned back in ${P.payback} months.`,
    "Go to market": "First clinics near universities and factories in western Tokyo, then cities with many foreign residents, then every clinic through its record vendor. Our first customer will come from someone who already trusts us: a medical association or a record vendor.",
    "Competition, advantage and IP": "Ubie leads AI intake in Japan. Imaging AI reads one kind of picture, and clinician tools from the United States follow US practice. Our edge is a design goal we still have to prove. We have filed no IP; the methods are public, and what we would own is the curated clinic pack, the safety tests per language, and the code.",
    "Team and partners": "Three of us today; the fourth seat is for a clinical lead, and no pilot starts without one. We ask for five doctors or senior medical students for an hour each, ten people who were once lost for words at a clinic, and one clinical mentor. No adviser or partner has agreed yet.",
    "Financial plan": `A five-year plan, every number assumed. Three pilot clinics in 2027, then thirty, a hundred and fifty, four hundred and fifty, and about a thousand clinics by 2031. The cost of each visit is not yet measured, so the margin is an assumption too. Running costs are covered at about ${n0(P.breakeven)} clinics; the first operating profit comes in ${P.firstProfit}.`,
    "Funding and the ask": `Money comes first, then the pilot. Until the sixteenth of December we need no money: three free tests. From January to March 2027 we apply to two grant calls: ${G[0].name}, up to ${n0(G[0].m)} million yen, with money from April, and the ${G[1].name}, which our university belongs to, up to ${n0(G[1].m)} million yen, from July. That is ${n0(P.grantFound)} of the ${n0(ask.m)} million; the last ${n0(ask.m - P.grantFound)} million we have not found yet. From April to June: ethics approval, a clinical lead and three clinics signed. From July to December: Listen in three clinics, free, six months of real visits. In December we decide. The bar: two of the three clinics agree to pay ${n0(P.listen)} yen a month; then we ask the seed investors, a university-linked fund and angels, for ${n0(seed.m)} million yen. If not, we do not ask them; we sell the language add-on to cities first. If no grant comes, there is no pilot; we apply again in September, with money from January 2028. We have not yet checked who may apply.`,
    "Risks and impact": "Six risks we heard in class, each with what we do: no clinician yet, a pilot that tests Listen rather than the second look, a small friendly pilot, the device rules, patient data and translation, and money we have not checked. If it works, patients are understood in their own language, fewer diagnoses are missed, and doctors keep their hours for patients; all of that is untested. Our rule: set the bar first, collect the data second, show every result. Thank you."
  };

  // ---------------------------------------------------------------- mount
  window.MitatePlanDeck = K.mount({ id: "bp", SL: S, NOTES, pg: "MITATE · BUSINESS PLAN", label: "Research-business plan deck", store: "mitate-bp-motion",
    sections: S.map(([t]) => { const k = NAMES.indexOf(t) + 1; return k ? `${secOf(k) + 1}. ${SECS[secOf(k)][0]}` : "Opening"; }),
    before(slides) {
      const T = K.team();
      $("bpNames").textContent = T.map(t => t[1]).filter(Boolean).join(" · ") || "Team Mitate";
      $("bpTeam").innerHTML = T.map(([r, n, w]) => `<div><i>${esc(r)}</i><b>${esc(n || "We are looking")}</b><span>${esc(w)}</span></div>`).join("");
      if ($("bpTitle")) $("bpTitle").innerHTML = `The research-business plan. <em>Ten sections, fifteen slides.</em>`;
    } });
})();
