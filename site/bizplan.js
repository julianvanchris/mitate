/* Section 12·c: the business plan as a deck, for Day 4 (9 December 2026). A cover, a table of contents and fifteen
   slides (the course's limit: at most fifteen, cover and contents not counted). Same frame as the pitch (deck.js mount):
   arrow keys, thumbnails, Present, PDF and PowerPoint. Motion: the lens ring glides to a new place on every slide and the
   big background numeral morphs, growing out of its line in the contents; the slide leans toward the pointer and its
   layers shift with depth. Numbers: window.MITATE_PLAN, written with asserts by plan/plan_numbers.py; every planning
   number is marked as assumed on its slide. Fictional patients only. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const K = window.MitateDeckKit, P = window.MITATE_PLAN, D = window.MITATE, A = window.MitateArt;
  if (!K || !P || !D || !A || !$("bp") || !$("bpStage")) return;
  const esc = K.esc;
  const M = 'font-family="JetBrains Mono, Consolas, monospace"', F = 'font-family="Inter Tight, Arial, sans-serif"', SF = 'font-family="Instrument Serif, Georgia, serif"';
  const n0 = v => Math.round(v).toLocaleString("en-US");
  const yen = v => "¥" + n0(v), mil = v => `¥${n0(v)} million`, bil = v => `¥${(v / 1e9).toFixed(1)} billion`, pct = v => `${Math.round(v * 100)} %`;
  const frac = v => [[1 / 4, "a quarter"], [1 / 3, "a third"], [1 / 2, "half"], [2 / 3, "two thirds"], [3 / 4, "three quarters"]].reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a)[1];
  const AS = `<span class="tag assume">assumed</span>`;

  // ---------------------------------------------------------------- the fifteen, in four parts
  const PARTS = [["The need", 1, 4], ["The answer", 5, 8], ["The business", 9, 13], ["The way there", 14, 15]];
  const NAMES = ["Executive summary", "Problem", "Customers", "Why now", "Solution and value", "Product and proof of concept", "Market",
    "Competition and edge", "Business model", "Go to market", "Operations and rules", "Financial plan", "Funding", "Milestones and risks", "Team and ask"];
  // where the lens ring sits on each slide (left, top, diameter in px); it glides between them
  const LENS = [[912, 172, 196], [1000, 430, 420], [890, -170, 520], [1010, 360, 440], [-200, 400, 440], [1010, -120, 380], [820, 300, 560],
    [1030, 420, 380], [-160, -160, 480], [1000, 380, 460], [880, -180, 500], [-170, 420, 420], [1040, 400, 400], [860, 240, 520], [1010, -150, 420], [-140, 380, 460], [960, 300, 480]];
  const lens = i => { const [x, y, d] = LENS[i]; return `<span class="sl-lens" data-m="lens" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;--z:16" aria-hidden="true"></span>`; };
  const ghost = k => `<div class="sl-ghost" data-m="num" style="--z:-22" aria-hidden="true">${String(k).padStart(2, "0")}</div>`;
  const head = k => `<div class="sl-k" data-m="k">${String(k).padStart(2, "0")} · ${NAMES[k - 1]}</div><div class="sl-brand"><span data-m="brand">Mitate</span><span class="jp">見立て</span></div>`;
  const foot = left => `<div class="sl-foot" data-m="foot"><span>${left}</span><span class="sl-pg"></span></div>`;
  const S = [];
  const add = (k, cls, html) => S.push([k ? NAMES[k - 1] : html.title, cls, `${lens(S.length)}${k ? ghost(k) + head(k) : ""}${k ? html : html.body}`]);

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
  function useBar() {        // what the money pays for, before the first profitable year
    const W = 1120, t = P.teamShare, wt = Math.round(W * t);
    return `<svg viewBox="0 0 ${W} 74" role="img" aria-label="Use of funds: about ${frac(t)} for the team, about ${frac(1 - t)} to win clinics">` +
      `<rect class="grow" x="0" y="30" width="${wt - 3}" height="14" fill="#7E98BC"/><rect class="grow" x="${wt + 3}" y="30" width="${W - wt - 3}" height="14" fill="#D9875C"/>` +
      `<text x="0" y="18" ${M} font-size="12" fill="#7E98BC">THE TEAM · ABOUT ${frac(t).toUpperCase()}</text><text x="${W}" y="18" ${M} font-size="12" fill="#D9875C" text-anchor="end">WINNING CLINICS · ABOUT ${frac(1 - t).toUpperCase()}</text>` +
      `<text x="0" y="66" ${F} font-size="14" fill="#9C958A">clinical lead, engineers, regulatory work, the clinic cache</text><text x="${W}" y="66" ${F} font-size="14" fill="#9C958A" text-anchor="end">onboarding visits, medical associations, record vendors</text></svg>`;
  }

  // ---------------------------------------------------------------- cover and contents (not counted in the fifteen)
  add(0, "s-dark", { title: "Cover", body: `
    <div class="sl-plate bp-plate" style="--z:-12"><i class="neg"></i><i class="pos"></i></div>
    <div class="sl-k" data-m="k">Entrepreneurship Advanced · TUAT · Day 4, 9 December 2026</div>
    <h2 class="sl-title" style="--z:6"><span data-m="brand">Mitate</span></h2>
    <div class="sl-jp">見立て · 事業計画</div>
    <p class="sl-lede">Business plan.</p>
    <p class="sl-sub" style="max-width:600px">A second look for clinic doctors in Japan. It listens to the patient in their own language and shows the doctor what must not be missed, the next question and the evidence. The doctor decides.</p>
    <p class="sl-sub sl-names" id="bpNames"></p>
    ${foot("Plate: 腸胃篇圖, Kaitai Shinsho, 1774 · public domain · planning numbers are assumptions until the tests replace them")}` });
  add(0, "s-paper", { title: "Contents", body: `
    <div class="sl-k" data-m="k">Contents</div><div class="sl-brand"><span data-m="brand">Mitate</span><span class="jp">見立て</span></div>
    <h2 data-m="t">Fifteen answers, <em>one plan.</em></h2>
    <div class="sl-toc">${PARTS.map(([p, a, b]) => `<div><div class="sl-k2">${p}</div><ol>${NAMES.slice(a - 1, b).map((n, j) => `<li><span class="n" data-m="num@${a + j + 1}">${String(a + j).padStart(2, "0")}</span><b>${n}</b></li>`).join("")}</ol></div>`).join("")}</div>
    <p class="sl-take" style="font-size:26px">Every box on our canvas is a hypothesis. <em>This plan says which we test first.</em></p>
    ${foot("Mitate business plan · Entrepreneurship Advanced 2026 · fifteen slides after the cover and contents")}` });

  // ---------------------------------------------------------------- the need
  add(1, "s-dark", `
    <h2 data-m="t">A second look, <em>before the first decision.</em></h2>
    <p class="sl-sub" style="max-width:980px">Mitate listens to the patient in their own language, then shows the clinic doctor what it could be, what must not be missed, the next best question and the evidence for each line. The doctor decides; Mitate drafts the note.</p>
    <div class="sl-nums">
      <div><b>${n0(P.clinics)}</b><span>general clinics in Japan, 2024: our customers</span></div>
      <div><b class="acc">4 in 5</b><span>missed diagnoses in primary care began in the visit itself</span></div>
      <div><b>${yen(P.price)}</b><span>a month per clinic, a subscription ${AS}</span></div>
      <div><b>${mil(P.trough)}</b><span>to reach an operating profit in ${P.firstProfit} ${AS}</span></div>
    </div>
    <p class="sl-take">Start as a documentation tool that needs no approval; <em>add diagnosis when the regulator agrees.</em></p>
    ${foot("Sources: MHLW 2025; Singh et al. 2013 · price and funding are planning assumptions")}`);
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
    <p class="sl-take" style="font-size:25px">First: clinics in western Tokyo <em>that see many international students and workers.</em></p>
    ${foot("Composite people: quotes and segments are assumptions until interviews confirm them")}`);
  add(4, "s-paper", `
    <h2 data-m="t">Fewer hours, more languages, <em>small clinics.</em></h2>
    <div class="sl-people" style="grid-template-columns:repeat(4,1fr);margin-top:34px">
      <div>${K.icon("clock")}<b>A cap on hours</b><span>Since April 2024 most doctors' overtime is capped at 960 hours a year.</span></div>
      <div>${K.icon("speech")}<b>Four million neighbours</b><span>Foreign residents reached ${(P.foreign / 1e6).toFixed(1)} million at the end of 2025, a record.</span></div>
      <div>${K.icon("clinic")}<b>One doctor, no beds</b><span>Almost every general clinic has no beds; many belong to one doctor.</span></div>
      <div>${K.icon("seal")}<b>Rules arriving</b><span>Draft review points for generative-AI medical devices, September 2026.</span></div>
    </div>
    <p class="sl-take">The same patients, in fewer hours and more languages. <em>A second look must cost the doctor no time.</em></p>
    ${foot("Sources: MHLW, overtime rules for doctors; Immigration Services Agency 2026; MHLW 2025; PMDA 2026")}`);

  // ---------------------------------------------------------------- the answer
  add(5, "s-dark", `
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
  add(6, "s-paper", `
    <h2 data-m="t">It already runs. <em>Its clinical value is untested.</em></h2>
    <div class="sl-pic" style="margin-top:18px">${A.cag(false)}</div>
    <ul class="sl-list sl-list-4">
      <li><i>A</i>Reads symptoms in six languages<small>Japanese onomatopoeia included</small></li>
      <li><i>B</i>Finds the evidence<small>a cached clinic pack, and a library searched per question</small></li>
      <li><i>C</i>Picks the question that tells the most<small>Bayes' rule and information gain</small></li>
      <li><i>D</i>${K.NUMW[pass] || pass} checks pass on the code<small>doctors and patients come next</small></li>
    </ul>
    ${foot("Cache-augmented generation: Chan et al. 2025 · retrieval: Lewis et al. 2020 · the proof of concept runs in the site")}`);
  add(7, "s-paper2", `
    <h2 data-m="t">One clinic in a hundred <em>is a business.</em></h2>
    <div class="sl-split" style="grid-template-columns:.95fr 1.05fr;align-items:center;gap:40px">
      <div class="sl-pic">${A.rings(P.clinics, P.spec, P.target, false)}</div>
      <div>
        <ul class="sl-seg sl-mkt">
          <li class="h"><span></span><span>clinics</span><span>a year</span></li>
          <li><b>All general clinics</b><span>${n0(P.clinics)}</span><span>${bil(P.tam)}</span></li>
          <li><b>Our specialties, ${pct(P.specShare)} ${AS}</b><span>${n0(P.spec)}</span><span>${bil(P.sam)}</span></li>
          <li class="first"><b>Our target, ${pct(P.targetShare)} ${AS}</b><span>${n0(P.target)}</span><span>${mil(P.som / 1e6)}</span></li>
        </ul>
        <p class="sl-sub" style="font-size:18px;margin-top:18px">At ${yen(P.price)} a month per clinic. Specialties: internal medicine, family medicine and paediatrics.</p>
      </div>
    </div>
    ${foot("Clinic count: MHLW 2025 · the shares and the price are planning assumptions")}`);
  add(8, "s-paper", `
    <h2 data-m="t">Strong players, each with one piece. <em>We aim for the whole visit.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.1fr .9fr;gap:40px;margin-top:4px">
      <div class="sl-pic">${A.posMap(D.COMP, false, 640, 430)}</div>
      <ul class="sl-list">
        <li><i>01</i>Ubie leads AI intake in Japan<small>in ${n0(P.ubie)} institutions</small></li>
        <li><i>02</i>Approved imaging AI reads one kind of picture</li>
        <li><i>03</i>Clinician tools from the US follow US practice</li>
        <li><i>04</i>Our edge is a design goal, untested<small>the whole visit, Japanese practice, the patient's language, a source on every line, inside the clinic</small></li>
      </ul>
    </div>
    ${foot("Our reading of public pages, 30 November 2026 · Ubie product page · dashed circles: research systems")}`);

  // ---------------------------------------------------------------- the business
  add(9, "s-paper2", `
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
  add(11, "s-paper", `
    <h2 data-m="t">Inside the clinic, <em>within Japan's rules.</em></h2>
    <div class="sl-cols">
      <div>${K.icon("speech")}<b>Partners</b><ul><li>Clinic doctors as advisers</li><li>District medical associations</li><li>Electronic record vendors</li><li>Medical interpreter services</li><li>City international associations</li></ul></div>
      <div>${K.icon("clinic")}<b>What we do</b><ul><li>Curate guidelines and drug labels</li><li>Safety tests, language by language</li><li>An onboarding visit in each clinic</li><li>A monthly safety report: what was nearly missed</li><li>Run open models inside the clinic</li></ul></div>
      <div>${K.icon("seal")}<b>Rules we work within</b><ul><li>The doctor diagnoses and decides (MHLW, 2018)</li><li>Software can be a medical device (PMDA draft, 2026)</li><li>Health data: MHLW security guideline 6.0</li><li>Notifiable diseases go to the health centre</li></ul></div>
    </div>
    ${foot("Sources: MHLW 2018 notice; PMDA 2026 draft review points; MHLW security guideline 6.0; MHLW, dengue notification")}`);
  const R = P.rows, res = r => r.op >= 0 ? `profit ${n0(r.op)}` : `loss ${n0(-r.op)}`;
  add(12, "s-paper2", `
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
        <p class="sl-sub" style="font-size:16px;margin-top:16px">The three pilot clinics use it free in 2027. Running costs are covered at ${n0(P.breakeven)} clinics; the profit waits until winning new clinics slows.</p>
      </div>
    </div>
    ${foot("Assumed: price, margin, cost to win a clinic and team cost, as on slide 09 · the clinical study is not yet sized")}`);
  add(13, "s-dark", `
    <h2 data-m="t">About ${mil(P.trough)}, three rounds. <em>Each buys a proof.</em></h2>
    <div class="sl-stages">${[
      "The Listen pilot in three clinics, with ethics approval. From university and national proof-of-concept programmes (JST, NEDO).",
      "Thirty paying clinics, the Second look in the pilot clinics, a clinical lead. From a university-linked venture fund and angels.",
      "The clinical study, the device application, hundreds of clinics. From venture capital."].map((w, k) => {
        const s = P.stages[k], g = P.gates[k + 1];
        return `<div><i>${s.when}</i><b>${mil(s.m)}</b><em>${s.name}</em><span>${w}</span><p class="pv"><small>Proves</small>${esc(g.prove)}</p></div>`;
      }).join("")}
    </div>
    <div class="sl-pic" style="margin-top:26px">${useBar()}</div>
    ${foot("Amounts: the plan's losses, nearest ¥10 million, assumed · bars: next slide · routes: course Session 3")}`);

  // ---------------------------------------------------------------- the way there
  add(14, "s-paper", `
    <h2 data-m="t">What we prove, by when. <em>And what we do if not.</em></h2>
    <p class="sl-sub ladder-from"><b>From today:</b> the proof of concept runs and ${String(K.NUMW[pass] || pass).toLowerCase()} checks pass on its code, on fictional patients. No doctor or clinic has tried it yet.</p>
    <table class="sl-ladder"><thead><tr><th>By</th><th>Money</th><th>We want</th><th>To prove</th><th>Pass bar</th><th>If not</th></tr></thead><tbody>
      ${P.gates.map((g, k) => `<tr${k ? "" : ' class="now"'}><td>${esc(g.by)}</td><td>${esc(g.money)}</td><td>${esc(g.goal)}</td><td><b>${esc(g.prove)}</b></td><td>${esc(g.bar)}</td><td>${esc(g.pivot)}</td></tr>`).join("")}
    </tbody></table>
    ${foot("Money, clinics: the five-year plan, assumed · bars set before each test · Goh et al. 2024; Dratsch et al. 2023")}`);
  add(15, "s-paper2", `
    <h2 data-m="t">Help us test <em>before we build.</em></h2>
    <div class="sl-team" id="bpTeam"></div>
    <div class="sl-ask">
      <div><b>Five</b><span>clinic doctors or senior medical students, one hour each</span></div>
      <div><b>Ten</b><span>people once lost for words at a Japanese clinic</span></div>
      <div><b>One</b><span>clinical mentor who will tell us when we are wrong</span></div>
    </div>
    <p class="sl-thanks">Thank you. <span class="jp">ありがとうございました。</span></p>
    ${foot("Mitate · Entrepreneurship Advanced 2026 · fictional patients only · not medical advice")}`);

  const NOTES = {
    "Cover": "This is the business plan for Mitate, a second look for clinic doctors in Japan. Fifteen slides follow. Numbers marked assumed are planning assumptions that our tests will replace.",
    "Contents": "Four parts: the need, the answer, the business, and the way there.",
    "Executive summary": `Mitate listens to the patient in their own language and shows the doctor what must not be missed, the next question and the evidence. Our customers are Japan's general clinics, about a hundred and five thousand. We plan a subscription of ${n0(P.price)} yen a month, and about ${n0(P.trough)} million yen to reach an operating profit in ${P.firstProfit}. We start as a documentation tool that needs no approval.`,
    "Problem": "Diagnosis fails quietly. Four in five missed diagnoses in primary care began in the visit itself. In Japan about half of the malpractice claims against internists concern diagnosis.",
    "Customers": "The doctor uses Mitate; the clinic pays monthly; cities pay for the language add-on. We start with clinics in western Tokyo that see many international students and workers. The people and segments are assumptions until our interviews confirm them.",
    "Why now": "Doctors' overtime is capped since April 2024. Foreign residents are at a record. Most clinics are small, often one doctor. And the regulator drafted review points for generative-AI devices this September.",
    "Solution and value": "One screen: intake in the patient's language, possibilities each with its source, and the next question. The doctor gets a second look in seconds, the patient is understood, the clinic saves time, and the city gets equal access to care.",
    "Product and proof of concept": "The core already runs in the browser: it reads six languages, searches the evidence and picks the next question. The checks on the code pass. Its clinical value is untested; doctors and patients come next.",
    "Market": `There are ${n0(P.clinics)} general clinics in Japan. If one in a hundred pays ${n0(P.price)} yen a month, that is about ${n0(P.som / 1e6)} million yen a year. The shares and the price are our assumptions.`,
    "Competition and edge": "Ubie leads AI intake in Japan. Imaging AI reads one kind of picture, and clinician tools from the United States follow US practice. Our edge is a design goal we still have to prove: the whole visit, in Japanese practice and the patient's language.",
    "Business model": `Three tiers. Listen at ${n0(P.listen)} yen a month needs no approval. Second look at ${n0(P.second)} yen adds evidence and the next question. Diagnosis comes after approval. A clinic brings about ${n0(P.gpClinic)} yen of gross profit a year, and the cost of winning it is earned back in ${P.payback} months.`,
    "Go to market": "First clinics near universities and factories in western Tokyo, then cities with many foreign residents, then every clinic through its record vendor. Our first customer will come from someone who already trusts us: a medical association or a record vendor.",
    "Operations and rules": "We work with clinic doctors, medical associations, record vendors and interpreter services. We curate the clinic cache and test safety language by language. In Japan the doctor diagnoses and decides; software can be a medical device; health data follows the security guideline.",
    "Financial plan": `A five-year plan, every number assumed. Three pilot clinics in 2027, then thirty, a hundred and fifty, four hundred and fifty, and about a thousand clinics by 2031. Running costs are covered at about ${n0(P.breakeven)} clinics; the first operating profit comes in ${P.firstProfit}, when winning new clinics slows.`,
    "Funding": `About ${n0(P.trough)} million yen in three rounds, and each round buys one proof. Grants pay for the pilot and prove that doctors use it in real visits. The seed round proves that clinics pay and that we can win them. The Series A proves, in a clinical study, that it helps in real visits, and that the business scales. About ${frac(P.teamShare)} pays the team; about ${frac(1 - P.teamShare)} wins clinics.`,
    "Milestones and risks": `Where we start: the proof of concept runs and its checks pass, but no doctor or clinic has tried it yet. By the sixteenth of December, three tests: does the next question change a doctor's plan, who sells software to clinics, and will a clinician advise us. By the end of 2027, two of the three pilot clinics should agree to pay. By the end of 2028, thirty clinics paying about ${n0(P.price)} yen a month, each won for ${n0(P.cac)} yen or less. By 2030, the clinical study and running costs covered from ${n0(P.breakeven)} clinics. Every bar is set before the test, and every row says what we do if we miss it.`,
    "Team and ask": "Three of us today; the fourth seat is for a clinician. We ask for five doctors or senior medical students for an hour each, ten people who were once lost for words at a clinic, and one clinical mentor. Thank you."
  };

  // ---------------------------------------------------------------- mount
  window.MitatePlanDeck = K.mount({ id: "bp", SL: S, NOTES, pg: "MITATE · BUSINESS PLAN", label: "Business plan deck", store: "mitate-bp-motion",
    sections: S.map(([t]) => { const k = NAMES.indexOf(t) + 1; return k ? PARTS.find(([, a, b]) => k >= a && k <= b)[0] : "Opening"; }),
    before(slides) {
      const T = K.team();
      $("bpNames").textContent = T.map(t => t[1]).filter(Boolean).join(" · ") || "Team Mitate";
      $("bpTeam").innerHTML = T.map(([r, n, w]) => `<div><i>${esc(r)}</i><b>${esc(n || "We are looking")}</b><span>${esc(w)}</span></div>`).join("");
      if ($("bpTitle")) $("bpTitle").innerHTML = `The business plan. <em>Fifteen slides, one plan.</em>`;
    } });
})();
