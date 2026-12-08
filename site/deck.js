/* Section 13: the pitch deck. Sixteen 1280×720 slides scaled to the frame; arrow keys, thumbnails, Present (full screen,
   key F). One message per slide in plain words; few numbers and never a minus sign. A picture on every slide: the plate,
   the page's own drawings (art.js), or a figure computed from the page's data. Slide changes morph: what two slides share
   (wordmark, kicker, title, footer, the plate) glides through the View Transitions API, then the content enters.
   Without the API, or with Motion off, slides fade. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const D = window.MITATE, A = window.MitateArt;
  if (!D || !A) return;
  const esc = A.esc;
  const M = 'font-family="JetBrains Mono, Consolas, monospace"', F = 'font-family="Inter Tight, Arial, sans-serif"', SF = 'font-family="Instrument Serif, Georgia, serif"';
  const head = k => `<div class="sl-k" data-m="k"><span class="sl-n"></span> · ${k.replace(/^\d\d · /, "")}</div><div class="sl-brand"><span data-m="brand">Mitate</span><span class="jp">見立て</span></div>`;   // numbers filled in order
  const foot = left => `<div class="sl-foot" data-m="foot"><span>${left}</span><span class="sl-pg"></span></div>`;
  const plate = (style, small) => `<div class="sl-plate${small ? " small" : ""}" data-m="plate" style="${style || ""}"><i class="neg"></i><i class="pos"></i><span class="ring"></span></div>`;
  const dvImg = id => { const el = $(id); return el ? getComputedStyle(el).getPropertyValue("--img").trim() : ""; };

  // ---------------------------------------------------------------- pictures made for the deck
  function visit() {        // where missed diagnoses begin (Singh et al. 2013)
    const W = 520, H = 300, seg = [["History", 0], ["Examination", 1], ["Tests ordered", 1], ["Follow-up", 0]], x0 = 10, w = (W - 20) / 4;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The visit in four steps; most missed diagnoses began in history, examination and tests">`;
    seg.forEach(([t], i) => { const x = x0 + i * w; s += `<rect class="pop" x="${x + 4}" y="150" width="${w - 8}" height="54" rx="27" fill="none" stroke="#1F1D1A" stroke-width="1.4"/><text x="${x + w / 2}" y="182" ${F} font-size="15" fill="#1F1D1A" text-anchor="middle">${t}</text>`; });
    s += `<path class="draw" pathLength="1" d="M${x0 + 4} 132 V112 H${x0 + 3 * w - 4} V132" fill="none" stroke="#B4532A" stroke-width="2.4"/>`;
    s += `<text x="${x0 + 1.5 * w}" y="96" ${SF} font-size="28" fill="#B4532A" text-anchor="middle">four in five began here</text>`;
    s += `<text x="${x0 + 1.5 * w}" y="246" ${M} font-size="11" fill="#8A847A" text-anchor="middle">missed diagnoses in primary care, by where the process broke</text>`;
    return s + `</svg>`;
  }
  const ICON = {
    clock: `<circle cx="40" cy="40" r="30"/><path d="M40 22v18l12 8"/>`,
    speech: `<path d="M12 18h40a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H32l-12 10V50h-8a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"/><path d="M50 58h10l10 8v-8a6 6 0 0 0 6-6V40" stroke="#B4532A"/>`,
    clinic: `<path d="M12 66V30l28-16 28 16v36z"/><path d="M34 66V48h12v18"/><path d="M40 26v12M34 32h12" stroke="#B4532A"/>`,
    seal: `<rect x="14" y="12" width="44" height="56" rx="3"/><path d="M22 26h28M22 36h28M22 46h16"/><circle cx="56" cy="58" r="12" stroke="#B4532A"/>`
  };
  const icon = k => `<svg viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="#1F1D1A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  function before_after() {  // Mr. Sato before and after two questions: computed from the consultation's own weights
    const C = D.CASES.sato, ids = ["bppv", "vn", "stroke", "ortho"], name = id => C.dx.find(d => d.id === id).n;
    const sh = w => { const t = C.dx.reduce((a, d) => a + w[d.id], 0); const o = {}; C.dx.forEach(d => { o[d.id] = w[d.id] / t; }); return o; };
    const w0 = {}; C.dx.forEach(d => { w0[d.id] = d.w; });
    const w1 = Object.assign({}, w0); ["timing", "neuro"].forEach(q => { const fx = C.ask.find(a => a.id === q).fx; for (const k in fx) w1[k] *= fx[k]; });
    const p0 = sh(w0), p1 = sh(w1), mx = Math.max(...ids.map(i => Math.max(p0[i], p1[i])));
    const W = 1120, H = 300, col = [0, 580], bw = 300;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mr. Sato's list before and after two questions: inner-ear vertigo falls, stroke rises to the top">`;
    [["Before: what he wrote", p0], ["After two questions: “Does it come with movement?” “Can you stand?”", p1]].forEach(([t, p], c) => {
      const x = col[c];
      s += `<text x="${x}" y="18" ${M} font-size="12" fill="#9C958A">${esc(t)}</text>`;
      ids.slice().sort((a, b) => p[b] - p[a]).forEach((id, r) => {
        const y = 44 + r * 62, hot = id === "stroke";
        s += `<text x="${x}" y="${y + 18}" ${F} font-size="16" fill="${hot ? "#D9875C" : "#EDE8DF"}">${esc(name(id))}</text>`;
        s += `<rect x="${x}" y="${y + 28}" width="${bw}" height="8" rx="4" fill="rgba(126,152,188,.18)"/><rect class="grow" x="${x}" y="${y + 28}" width="${(bw * p[id] / mx).toFixed(1)}" height="8" rx="4" fill="${hot ? "#D9875C" : "#7E98BC"}"/>`;
      });
    });
    s += `<path d="M512 150h40M544 142l8 8-8 8" stroke="#9C958A" stroke-width="1.6" fill="none"/>`;
    return s + `</svg>`;
  }
  function satoAfter(qs) {   // Mr. Sato's shares after the given questions, from the consultation's own weights
    const C = D.CASES.sato, w = {}; C.dx.forEach(d => { w[d.id] = d.w; });
    qs.forEach(q => { const fx = C.ask.find(a => a.id === q).fx; for (const k in fx) w[k] *= fx[k]; });
    const t = C.dx.reduce((a, d) => a + w[d.id], 0), p = {}; C.dx.forEach(d => { p[d.id] = w[d.id] / t; });
    return p;
  }
  function screen() {        // the doctor's screen for Mr. Sato after two questions
    const C = D.CASES.sato, p = satoAfter(["timing", "neuro"]), rows = C.dx.slice().sort((a, b) => p[b.id] - p[a.id]).slice(0, 4), mx = p[rows[0].id];
    const W = 780, H = 232, J = 'font-family="Hiragino Sans, Yu Gothic, Noto Sans JP, sans-serif"';
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mitate's screen for Mr. Sato: stroke cannot be ruled out, ranked possibilities, the next question">`;
    s += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="#171512" stroke="rgba(237,232,223,.16)"/>`;
    s += `<text x="22" y="34" ${J} font-size="15" fill="#EDE8DF">74歳男性 · 06:30から持続するめまい「グルグル」</text><text x="${W - 22}" y="34" ${M} font-size="11" fill="#9C958A" text-anchor="end">Mr. Sato, 74</text>`;
    s += `<circle cx="28" cy="62" r="6" fill="#D9875C"/><text x="42" y="67" ${F} font-size="14" fill="#EDE8DF"><tspan fill="#D9875C" font-weight="600">Stroke</tspan> cannot be ruled out: he cannot stand. Act now.</text>`;
    rows.forEach((d, i) => {
      const y = 84 + i * 27, hot = d.id === "stroke";
      s += `<text x="22" y="${y + 12}" ${F} font-size="13.5" fill="${hot ? "#D9875C" : "#CFC8BC"}">${esc(d.n)}</text>`;
      s += `<rect x="430" y="${y + 4}" width="300" height="7" rx="3.5" fill="rgba(126,152,188,.18)"/><rect class="grow" x="430" y="${y + 4}" width="${(300 * p[d.id] / mx).toFixed(1)}" height="7" rx="3.5" fill="${hot ? "#D9875C" : "#7E98BC"}"/>`;
    });
    s += `<rect x="22" y="${H - 38}" width="436" height="24" rx="12" fill="none" stroke="rgba(237,232,223,.3)"/><text x="36" y="${H - 22}" ${F} font-size="12.5" fill="#EDE8DF">Ask next: any chest pain, racing heartbeat or fainting?</text>`;
    s += `<text x="${W - 22}" y="${H - 22}" ${M} font-size="11" fill="#7E98BC" text-anchor="end">Kattah 2009 · Newman-Toker 2024</text>`;
    return s + `</svg>`;
  }
  function miniMatrix() {
    const rows = ["Ubie", "nodoca", "OpenEvidence", "Ada", "AMIE", "Mitate"], cols = [0, 1, 2, 4, 5];
    const dot = (v, us) => us ? `<i class="dot g f"></i>` : `<i class="dot ${v === 1 ? "f" : v ? "h" : ""}"></i>`;
    return `<table class="sl-tbl"><thead><tr><th></th>${cols.map(c => `<th>${D.CRIT[c]}</th>`).join("")}</tr></thead><tbody>` +
      rows.map(n => { const p = D.COMP.find(x => x.n === n); return `<tr class="${p.us ? "us" : ""}"><td>${esc(n)}</td>${cols.map(c => `<td>${dot(p.v[c], p.us)}</td>`).join("")}</tr>`; }).join("") + `</tbody></table>`;
  }
  function timeline() {
    const st = [["Dec 2026", "Pitch, Wizard of Oz"], ["2027", "Listen pilot"], ["2027 to 2028", "Second look"], ["2028 to 2029", "Clinical study"], ["2029 on", "Diagnosis, at scale"]];
    const W = 1120, H = 200, x0 = 20, x1 = W - 40;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Roadmap from the pitch in December 2026 to approved diagnosis from 2029">`;
    s += `<path class="draw" pathLength="1" d="M${x0} 60H${x1}" stroke="#EDE8DF" stroke-width="1.4"/>`;
    st.forEach(([w, t], i) => {
      const x = x0 + (x1 - x0) * i / (st.length - 1);
      s += `<circle class="pop" cx="${x}" cy="60" r="9" fill="${i ? "#0F0E0C" : "#D9875C"}" stroke="#D9875C" stroke-width="2"/>`;
      s += `<text x="${x}" y="30" ${M} font-size="13" fill="#D9875C" text-anchor="${i === st.length - 1 ? "end" : i ? "middle" : "start"}">${w}</text>`;
      s += `<text x="${x}" y="100" ${SF} font-size="26" fill="#EDE8DF" text-anchor="${i === st.length - 1 ? "end" : i ? "middle" : "start"}">${esc(t)}</text>`;
    });
    s += `<text x="${x0 + (x1 - x0) * 0.25}" y="150" ${M} font-size="12" fill="#7E98BC" text-anchor="middle">documentation tool · no approval needed</text>`;
    s += `<text x="${x0 + (x1 - x0) * 0.75}" y="150" ${M} font-size="12" fill="#7E98BC" text-anchor="middle">consult PMDA · apply as medical device software</text>`;
    return s + `</svg>`;
  }

  // ---------------------------------------------------------------- the slides
  const SL = [];
  SL.push(["Title", "s-dark", `
    <div class="sl-k" data-m="k">Entrepreneurship Advanced · TUAT · 9 December 2026</div>
    <h2 class="sl-title"><span data-m="brand">Mitate</span></h2>
    <div class="sl-jp">見立て</div>
    <p class="sl-lede">A second look, before the first decision.</p>
    <p class="sl-sub" style="max-width:600px">It listens to the patient in their own language and shows the clinic doctor what it could be, what must not be missed, the next question and the evidence.</p>
    <p class="sl-sub sl-names" id="slNames"></p>
    ${plate("")}
    ${foot("Plate: 腸胃篇圖, Kaitai Shinsho, 1774 · red notes by its translators · public domain")}`]);
  SL.push(["The moment", "s-dark", `${head("01 · Saturday, seven in the evening")}
    <h2 data-m="t">A full waiting room, one doctor, <em>and a patient who says グルグル.</em></h2>
    <div class="sl-words"><span class="jp acc">グルグル</span><span>chóng mặt</span><span>pusing</span><span class="jp">头晕</span><span>tontura</span><span>dizzy</span></div>
    <p class="sl-take">Six ways to say one symptom. <em>A translation app hears only “dizzy”.</em></p>
    ${foot("A fictional scene · dizzy in Japanese, Vietnamese, Indonesian, Chinese, Portuguese and English")}`]);
  SL.push(["The problem", "s-paper", `${head("02 · The problem")}
    <h2 data-m="t">Diagnosis fails quietly, <em>mostly in the conversation.</em></h2>
    <div class="sl-split">
      <ul class="sl-facts">
        <li><b>Most of us</b><span>will meet a diagnostic error at least once in our lives.</span></li>
        <li><b class="acc">Four in five</b><span>missed diagnoses in primary care began in the visit itself.</span></li>
        <li><b>Stroke</b><span>is the top cause of serious harm from missed diagnoses. Dizziness is one way it hides.</span></li>
        <li><b>About half</b><span>of lawsuits against internists in Japan are about diagnosis.</span></li>
      </ul>
      <div class="sl-pic sl-in" style="padding-top:40px">${visit()}</div>
    </div>
    ${foot("Sources: NASEM 2015; Singh et al. 2013; Newman-Toker et al. 2024; Watari 2021")}`]);
  SL.push(["Why now", "s-paper2", `${head("03 · Why Japan, why now")}
    <h2 data-m="t">Fewer hours, more languages, <em>small clinics.</em></h2>
    <div class="sl-people" style="grid-template-columns:repeat(4,1fr);margin-top:34px">
      <div>${icon("clock")}<b>A cap on hours</b><span>Since April 2024 most doctors' overtime is capped at 960 hours a year.</span></div>
      <div>${icon("speech")}<b>Four million neighbours</b><span>Foreign residents reached a record at the end of 2025.</span></div>
      <div>${icon("clinic")}<b>One doctor, no beds</b><span>Almost every general clinic has no beds; more than a third belong to one doctor.</span></div>
      <div>${icon("seal")}<b>Rules arriving</b><span>Draft review points for generative-AI medical devices, September 2026.</span></div>
    </div>
    <p class="sl-take">The same patients, in fewer hours and more languages. <em>A second look must cost the doctor no time.</em></p>
    ${foot("Sources: MHLW, overtime rules for doctors; Immigration Services Agency 2026; MHLW 2025; PMDA 2026")}`]);
  SL.push(["The insight", "s-paper", `${head("04 · The insight")}
    <h2 data-m="t">A strong model is not enough. <em>The hand-off is the product.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.1fr .9fr;align-items:center">
      <div class="sl-pic sl-in">${A.goh(false, true)}</div>
      <div><p class="sl-sub sl-in">In a randomised trial, doctors given a chatbot reasoned no better than doctors without one.</p><p class="sl-sub sl-in" style="margin-top:18px">The chatbot alone did better. <b>What failed was how they worked together.</b></p></div>
    </div>
    ${foot("Source: Goh et al. 2024, JAMA Network Open · medians shown as bars, axis from 40")}`]);
  SL.push(["Who it is for", "s-paper2", `${head("05 · Who it is for")}
    <h2 data-m="t">Built for the doctor. <em>Spoken in the patient's language.</em></h2>
    <div class="sl-people">
      <div class="pri"><div class="ini">M</div><b>Dr. Mori, 58</b><q>I need it to tell me when it isn't a cold.</q><span>Runs a clinic alone. Pays with his time.</span></div>
      <div><div class="ini">L</div><b>Linh, 24</b><q>I can't say the pain is behind my eyes.</q><span>Student from Vietnam. Her story gets lost in translation.</span></div>
      <div><div class="ini">S</div><b>Mr. Sato, 74</b><q>It's just グルグル. It will pass.</q><span>Lives alone; a new pill he forgot to mention.</span></div>
    </div>
    ${foot("Composite people · quotes are assumptions until interviews confirm them")}`]);
  SL.push(["The solution", "s-dark", `${head("06 · The solution")}
    <h2 data-m="t" style="max-width:760px">Mitate: a second look, <em>on one screen.</em></h2>
    <div class="sl-pic sl-in" style="position:absolute;left:80px;top:232px;width:780px">${screen()}</div>
    ${plate("top:120px;bottom:auto;height:330px;width:240px;right:80px", true)}
    <div class="sl-verbs" style="position:absolute;left:80px;right:80px;bottom:86px">
      <div><i>01</i><b>Listen</b><span>in the patient's own language, before the visit</span></div>
      <div><i>02</i><b>Read</b><span>the medicine handbook, the boarding pass</span></div>
      <div><i>03</i><b>Think</b><span>possibilities, each with its source</span></div>
      <div><i>04</i><b>Ask</b><span>the one question that changes the plan</span></div>
      <div class="dr"><i>05</i><b>Decide</b><span>the doctor does; Mitate drafts the note</span></div>
    </div>
    ${foot("Design · untested")}`]);
  SL.push(["How it works", "s-paper", `${head("07 · How it works")}
    <h2 data-m="t">Cached for every visit, <em>retrieved for this one.</em></h2>
    <div class="sl-pic sl-in" style="margin-top:26px">${A.cag(false)}</div>
    <p class="sl-sub sl-in" style="margin-top:22px">Open models run inside the clinic. Every line carries its source, or it is dropped. The doctor decides.</p>
    ${foot("Cache-augmented generation: Chan et al. 2025 · retrieval: Lewis et al. 2020 · design, untested")}`]);
  SL.push(["The prototype", "s-dark", `${head("08 · The prototype")}
    <h2 data-m="t">One question, <em>and the list changes.</em></h2>
    <div class="sl-pic sl-in" style="margin-top:30px">${before_after()}</div>
    <p class="sl-take">Stroke can hide as dizziness. <em>Mitate keeps it on screen until a question rules it out.</em></p>
    ${foot("Live in section 05·a · fictional patient, illustrative weights, not medical advice")}`]);
  const SW = window.MitateSimWords ? window.MitateSimWords() : null, CHK = window.MitateChecks || [];
  const NUMW = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
  if (SW && window.MitateCurve) SL.push(["Proof of concept", "s-paper", `${head("Proof of concept")}
    <h2 data-m="t">It already runs: <em>it reads, searches and picks the next question.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.05fr .95fr;gap:44px;margin-top:4px">
      <div class="sl-pic sl-in">${window.MitateCurve("dizzy", false)}</div>
      <ul class="sl-list">
        <li><i>A</i>Reads symptoms in six languages, onomatopoeia included<small>グルグル stays グルグル, next to “spinning”</small></li>
        <li><i>B</i>Finds the evidence<small>a cached clinic pack, and a library searched per question</small></li>
        <li><i>C</i>Picks the question that tells the most<small>Bayes' rule and information gain, in the browser</small></li>
      </ul>
    </div>
    <p class="sl-take" style="font-size:25px">With time for two questions, the right cause came first <em>${SW.dizzy}</em> than with a fixed form.</p>
    ${foot("Simulation: 2,000 fictional patients from the model's own illustrative numbers · it tests the method, not medicine")}`]);
  if (CHK.length) SL.push(["What we tested", "s-paper2", `${head("What we tested")}
    <h2 data-m="t">${NUMW[CHK.filter(t => t.pass).length] || CHK.filter(t => t.pass).length} checks pass on the code. <em>The tests that matter come next.</em></h2>
    <div class="sl-split" style="margin-top:10px">
      <ul class="sl-list">${CHK.filter((t, i) => [0, 2, 4, 6, 8, 9].includes(i)).map(t => `<li><i>${t.pass ? "ok" : "no"}</i>${esc(t.name)}</li>`).join("")}</ul>
      <ul class="sl-list">
        <li><i>01</i>Five doctors, six fictional cases each<small>Wizard of Oz: does the next question change a plan?</small></li>
        <li><i>02</i>Ten people try the intake in their language<small>could they say what they wanted?</small></li>
        <li><i>03</i>A usability score after every session<small>the System Usability Scale, 0 to 100</small></li>
        <li><i>04</i>One planted wrong suggestion<small>do doctors catch it?</small></li>
      </ul>
    </div>
    ${foot("Code checks run every time the page loads · clinical value untested")}`]);
  SL.push(["Competitors", "s-paper", `${head("09 · Competitors")}
    <h2 data-m="t">Strong players, <em>each with one piece.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.15fr .85fr;gap:40px;margin-top:6px">
      <div class="sl-pic sl-in">${A.posMap(D.COMP, false, 640, 440)}</div>
      <ul class="sl-list">
        <li><i>01</i>Ubie leads AI intake in Japan.</li>
        <li><i>02</i>Approved imaging AI reads one kind of picture.</li>
        <li><i>03</i>Clinician tools from the US follow US practice.</li>
        <li><i>04</i>The strongest diagnostic systems are still research.</li>
      </ul>
    </div>
    ${foot("Our reading of public pages, 30 November 2026 · dashed circles: research systems")}`]);
  SL.push(["Our edge", "s-paper2", `${head("10 · Our edge")}
    <h2 data-m="t">The whole visit, <em>in Japanese practice and the patient's language.</em></h2>
    <div class="sl-in">${miniMatrix()}</div>
    <p class="sl-take" style="font-size:24px">Our marks are <em>design goals, not results.</em> The interviews come first.</p>
    ${foot("Full table in section 07 · filled: yes · half: partly · empty: not found")}`]);
  SL.push(["Limits and risks", "s-dark", `${head("11 · Limits and risks")}
    <h2 data-m="t">What could sink us, <em>and what we do about it.</em></h2>
    <div class="sl-split" style="grid-template-columns:1.25fr .75fr">
      <ul class="sl-list">
        <li><i>01</i>Doctors may not benefit from a chatbot.<small>We design the hand-off and test it before we code.</small></li>
        <li><i>02</i>Right answers for wrong reasons.<small>No source, no line; a critic pass argues back.</small></li>
        <li><i>03</i>Trusting the machine too much.<small>Doctor-first mode and a planted error in every test.</small></li>
        <li><i>04</i>Privacy and the law.<small>Runs in the clinic; the doctor decides; we ask the regulator first.</small></li>
        <li><i>05</i>Clinics may not pay.<small>Start with the time saved: the intake and the drafted note.</small></li>
      </ul>
      <div class="sl-in" style="height:420px;background:var(--dv) center/cover no-repeat;filter:invert(1) contrast(1.3) brightness(.8);opacity:.8" role="img" aria-label="Plate from Kaitai Shinsho as a negative"></div>
    </div>
    ${foot("Goh et al. 2024; Jin et al. 2024; Dratsch et al. 2023; MHLW 2018 notice")}`]);
  SL.push(["Business model", "s-paper", `${head("12 · Business model")}
    <h2 data-m="t">Clinics subscribe. <em>Cities pay for languages.</em></h2>
    <div class="sl-split" style="grid-template-columns:1fr 1fr;align-items:center">
      <div class="sl-pic sl-in">${A.bizloop(false)}</div>
      <ul class="sl-list">
        <li><i>01</i>Listen: intake and a drafted note.<small>A documentation tool; no approval needed.</small></li>
        <li><i>02</i>Second look: evidence and the next question.<small>The doctor decides.</small></li>
        <li><i>03</i>Diagnosis: after approval.<small>Medical device software, later.</small></li>
      </ul>
    </div>
    ${foot("Monthly subscription per clinic · prices are planning assumptions")}`]);
  const share = 0.01, price = 30000, clinics = Math.round(105207 * share), arr = clinics * price * 12;
  SL.push(["Market", "s-paper2", `${head("13 · Market and go-to-market")}
    <h2 data-m="t">Start where language hurts most, <em>then follow the records.</em></h2>
    <div class="sl-split" style="grid-template-columns:.95fr 1.05fr;align-items:center">
      <div class="sl-pic sl-in">${A.rings(105207, 105207 * 0.6, clinics, false)}</div>
      <div><p class="sl-sub sl-in">One clinic in a hundred, at a planning price of ¥${price.toLocaleString("en-US")} a month, is about <b>¥${Math.round(arr / 1e6)} million a year</b>.</p>
      <ul class="sl-list sl-in" style="margin-top:24px"><li><i>01</i>Clinics near universities and factories in western Tokyo</li><li><i>02</i>Cities with many foreign residents</li><li><i>03</i>Every clinic, through its electronic record</li></ul></div>
    </div>
    ${foot("Clinic count: MHLW 2025 · price, share and specialty share are planning assumptions")}`]);
  SL.push(["Roadmap", "s-dark", `${head("14 · Roadmap")}
    <h2 data-m="t">Earn trust in steps. <em>Ask the regulator before we claim to diagnose.</em></h2>
    <div class="sl-pic sl-in" style="margin-top:40px">${timeline()}</div>
    <p class="sl-take" style="font-size:26px">In Japan the doctor diagnoses and carries the final responsibility. <em>Mitate is built around that rule.</em></p>
    ${foot("Sources: MHLW 2018 notice; PMDA 2026 draft review points")}`]);
  SL.push(["What we test first", "s-paper2", `${head("15 · What we test first")}
    <h2 data-m="t">Every box is a hypothesis. <em>The riskiest: one question changes the plan.</em></h2>
    <div class="sl-people">
      <div><div class="ini">T</div><b>Team</b><q>A clinician must join before any pilot.</q><span>We ask the doctors in our tests to advise us an hour a month.</span></div>
      <div class="pri"><div class="ini">P</div><b>Product · the riskiest</b><q>The next question changes the doctor's plan.</q><span>Five doctors, six fictional cases each. If not, we ship the intake and the note alone.</span></div>
      <div><div class="ini">D</div><b>Distribution</b><q>Clinics buy through someone they already trust.</q><span>We ask five clinics near campus who sold them their software.</span></div>
    </div>
    <p class="sl-take">A result that misses is the material for the next hypothesis. <em>We decide by 16 December.</em></p>
    ${foot("Team, product and distribution hypotheses, side by side · each tested by 16 December · the canvas is in section 09")}`]);
  SL.push(["Team and ask", "s-paper", `${head("16 · Team and ask")}
    <h2 data-m="t">Help us test <em>before we build.</em></h2>
    <div class="sl-team" id="slTeam"></div>
    <div class="sl-ask">
      <div><b>Five</b><span>clinic doctors or senior medical students, one hour each</span></div>
      <div><b>Ten</b><span>people once lost for words at a Japanese clinic</span></div>
      <div><b>One</b><span>clinical mentor who will tell us when we are wrong</span></div>
    </div>
    <p class="sl-thanks">Thank you. <span class="jp">ありがとうございました。</span></p>
    ${foot("Mitate · Entrepreneurship Advanced 2026 · fictional patients only")}`]);
  const SITE = window.MITATE_SITE || {};
  if (SITE.qr) SL.push(["Try it live", "s-dark", `${head("Try it live")}
    <h2 data-m="t">Open it on your phone. <em>Run the consultation yourself.</em></h2>
    <div class="sl-live">
      <div><div class="sl-k2">The live site</div><p class="sl-url">${esc(SITE.url.replace(/^https?:\/\//, ""))}</p>
        <p class="sl-sub sl-in" style="max-width:560px">The consultation, the working core, the checks and this deck, as PDF or PowerPoint.</p></div>
      <div class="sl-qr sl-in">${SITE.qr}<span>scan to open</span></div>
    </div>
    <p class="sl-take">Mitate: <em>a second look, before the first decision.</em></p>
    ${foot("Fictional patients only · not medical advice")}`]);
  const NOTES = {
    "Title": "We are Team Mitate. Mitate is the Japanese word for a doctor's diagnostic judgment. We built a second look for clinic doctors: it listens to the patient in their own language and shows the doctor what must not be missed, the next question, and the evidence.",
    "The moment": "A Saturday evening clinic. A man says the ceiling goes guru-guru. A student says chóng mặt. A translation app turns all of these into one word, dizzy, and the detail that matters is lost.",
    "The problem": "Diagnosis fails quietly. Most of us will meet a diagnostic error in our lives. Four in five missed diagnoses in primary care begin in the visit itself. Stroke is the top cause of serious harm, and dizziness is one way it hides. In Japan, about half of the lawsuits against internists are about diagnosis.",
    "Why now": "Since April 2024 doctors' overtime is capped. Japan has more than four million foreign residents. Most clinics are small, often one doctor. And the regulator published draft review points for generative-AI devices this September.",
    "The insight": "A randomised trial gave doctors a chatbot. They did not reason better, although the chatbot alone scored higher. What failed was the hand-off between the machine and the doctor. That is a design problem.",
    "Who it is for": "Our user is Dr. Mori, who runs a clinic alone. Linh, a student from Vietnam, and Mr. Sato, who lives alone, are the patients whose stories get lost. All three are composites; we check the quotes in interviews.",
    "The solution": "Mitate does five things: it listens in the patient's language, reads the medicine handbook or a boarding pass, thinks with sources, asks the one question that changes the plan, and leaves the decision to the doctor.",
    "How it works": "Two kinds of memory. The clinic's protocols are cached in the model for every visit; drug labels and guidelines are searched for each question. Every line on the screen carries its source, or it is dropped.",
    "The prototype": "Mr. Sato after two questions. Because he cannot stand, stroke moves to the top. Mitate keeps stroke on screen until a question rules it out.",
    "Proof of concept": "This is more than a mock-up. The core runs today: it reads six languages, searches the evidence, and picks the next question by information gain. In a simulation with fictional patients, asking the next best question found the right cause sooner than a fixed form.",
    "What we tested": "The checks on the code pass every time the page loads, including the same answer whatever the order of the facts. What we have not tested is what matters most: doctors and patients. That is next.",
    "Competitors": "Strong players each hold one piece: Ubie in intake, approved imaging AI for single pictures, US tools for US practice, and research systems that are not products.",
    "Our edge": "Mitate's marks are design goals: for the doctor, in Japanese practice, in the patient's language, with evidence and the next question. We will earn them in tests.",
    "Limits and risks": "Five risks: doctors may not benefit, right answers for the wrong reasons, over-trust, privacy and the law, and clinics that will not pay. Each has a guard.",
    "Business model": "Clinics subscribe monthly. Cities pay for the language add-on. We start with a documentation tool that needs no approval and add diagnosis only after the regulator agrees.",
    "Market": "Japan has about a hundred thousand general clinics. One clinic in a hundred at a planning price of thirty thousand yen a month is about three hundred eighty million yen a year. We start in western Tokyo, near universities and factories.",
    "Roadmap": "We earn trust in steps: Wizard of Oz this month, a documentation pilot in 2027, then a clinical study and an application as medical device software.",
    "What we test first": "Every box on our canvas is a hypothesis, so we wrote the riskiest three side by side. Team: a clinician must join before any pilot. Product, the riskiest of all: the next question changes the doctor's plan. We test it with five doctors on six fictional cases; if no plan changes, we ship the intake and the note alone. Distribution: clinics buy through someone they already trust, so we ask clinics near campus who sold them their software.",
    "Team and ask": "We ask for five doctors or senior medical students for one hour each, ten people who were once lost for words at a clinic, and one clinical mentor. Thank you.",
    "Try it live": "Scan the code to try the consultation and the working core on your phone. The deck is there too, as PDF and PowerPoint."
  };

  // ---------------------------------------------------------------- the pitch, in the shared frame
  window.MitateDeckKit = { mount, visit, icon, screen, miniMatrix, timeline, team, dvImg, NUMW, esc };
  if (!$("deck") || !$("deckStage")) return;
  window.MitateDeck = mount({ id: "deck", SL, NOTES, pg: "MITATE", label: "Pitch deck", store: "mitate-deck-motion",
    before(slides) {
      slides.forEach((s, i) => s.querySelectorAll(".sl-n").forEach(n => { n.textContent = String(i).padStart(2, "0"); }));
      if ($("deckTitle")) $("deckTitle").innerHTML = `${NUMW[slides.length] || slides.length} slides. <em>One story.</em>`;
      if (slides[11]) slides[11].style.setProperty("--dv", dvImg("d-test"));
      const T = team();          // the team slide reads the site's team cards (#team): role, name and work are written once, in index.html
      $("slNames").textContent = T.map(t => t[1]).filter(Boolean).join(" · ") || "Team Mitate";
      $("slTeam").innerHTML = T.map(([r, n, w]) => `<div><i>${esc(r)}</i><b>${esc(n || "We are looking")}</b><span>${esc(w)}</span></div>`).join("");
    } });

  function team() { return [...document.querySelectorAll("#team .team > div")].map(d => ["i", ".tm", "span"].map(q => d.querySelector(q).textContent.trim())); }

  /* mount(cfg): one deck in its frame. cfg.id names the elements: #id (the frame), #idStage, #idThumbs, #idProg, #idCount,
     #idPrev, #idNext, #idFull, #idMotion. cfg.SL = [[title, class, html], ...]; cfg.NOTES = {title: speaker notes};
     cfg.before(slides) runs after the slides are in the page, before entrances are set. Morph: elements with data-m="x" glide
     between slides that share x; data-m="x@k" takes part only when the other slide is number k (index from 0).
     3D: the slide tilts with the pointer and layers with style="--z:n" shift by n px (negative: behind the page). */
  function mount(cfg) {
    const id = cfg.id, deck = $(id), stage = $(id + "Stage"), thumbs = $(id + "Thumbs"), prog = $(id + "Prog"), SL = cfg.SL, N = SL.length, NOTES = cfg.NOTES || {};
    stage.innerHTML = SL.map(([t, cls, html], i) => `<section class="slide ${cls}" data-i="${i}" aria-label="Slide ${i + 1}: ${t}">${html}</section>`).join("");
    const slides = Array.from(stage.querySelectorAll(".slide"));
    slides.forEach((s, i) => { const pg = s.querySelector(".sl-pg"); if (pg) pg.textContent = `${cfg.pg} · ${String(i + 1).padStart(2, "0")} / ${N}`; });
    thumbs.innerHTML = SL.map(([t], i) => `<button data-i="${i}" title="${t}">${String(i + 1).padStart(2, "0")}</button>`).join("");
    thumbs.style.setProperty("--n", N);
    deck.setAttribute("aria-label", `${cfg.label}, ${N} slides`);
    if (cfg.before) cfg.before(slides);

    // entrances: content rises in reading order; curves draw, dots pop; what morphs is left to the morph
    const SEQ = ".sl-lede, .sl-sub, .sl-facts li, .sl-pic, .sl-people > div, .sl-verbs > div, .sl-words span, .sl-list li, .sl-team > div, .sl-ask > div, .sl-thanks, .sl-take, .sl-in, .sl-jp, .sl-toc li, .sl-nums > div, .sl-tiers > div, .sl-cols > div, .sl-stages > div, .sl-seg li";
    slides.forEach(s => {
      let i = 0;
      s.querySelectorAll(SEQ).forEach(el => { const fix = '[data-m]:not([data-m*="@"])'; if (el.closest(fix) || el.querySelector(fix)) return; el.classList.add("sl-in"); el.style.animationDelay = (220 + 70 * i++) + "ms"; });
      s.querySelectorAll(".draw").forEach((el, k) => { el.style.animationDelay = (420 + 160 * k) + "ms"; });
      s.querySelectorAll(".pop").forEach((el, k) => { el.style.animationDelay = (520 + 80 * k) + "ms"; });
      s.querySelectorAll(".grow, .grow-y").forEach((el, k) => { el.style.animationDelay = (600 + 60 * k) + "ms"; });
    });
    function play(s) { slides.forEach(x => x.classList.remove("play")); void s.offsetWidth; s.classList.add("play"); }

    // navigate: morph when the browser can
    let cur = 0, seq = 0, motion = true;
    const VT = typeof document.startViewTransition === "function";
    try { motion = localStorage.getItem(cfg.store) !== "off"; } catch (e) { /* storage blocked: keep motion on */ }
    function setMotion(on) {
      motion = on; deck.classList.toggle("calm", !on);
      const b = $(id + "Motion"); b.textContent = on ? "Motion on" : "Motion off"; b.setAttribute("aria-pressed", String(on));
      if (!on) { tilt.tx = tilt.ty = 0; kick(); }
      try { localStorage.setItem(cfg.store, on ? "on" : "off"); } catch (e) { /* not remembered */ }
    }
    const name = (s, on, other) => s.querySelectorAll("[data-m]").forEach(e => {
      let m = e.dataset.m; const at = m.indexOf("@");
      if (at > 0) { if (on && +m.slice(at + 1) !== other) return; m = m.slice(0, at); }
      e.style.viewTransitionName = on ? "m-" + m : "";
    });
    function show(i) {
      cur = (i + N) % N;
      slides.forEach((s, k) => s.classList.toggle("on", k === cur));
      thumbs.querySelectorAll("button").forEach((b, k) => b.classList.toggle("on", k === cur));
      $(id + "Count").textContent = String(cur + 1).padStart(2, "0") + " / " + N + " · " + SL[cur][0];
      prog.style.transform = `scaleX(${(cur + 1) / N})`;
    }
    function go(i) {
      const next = (i + N) % N; if (next === cur) return;
      const from = slides[cur], to = slides[next], was = cur;
      if (!VT || !motion) { show(next); play(to); return; }
      const my = ++seq, root = document.documentElement;
      root.dataset.deckDir = next > cur ? "fwd" : "back";
      root.classList.add("deck-vt"); stage.classList.add("vt"); name(from, true, next);
      let t;
      const done = () => { name(to, false); root.classList.remove("deck-vt"); stage.classList.remove("vt"); };
      try { t = document.startViewTransition(() => { name(from, false); show(next); name(to, true, was); play(to); }); }
      catch (e) { name(from, false); done(); show(next); play(to); return; }
      t.finished.finally(() => { if (my === seq) done(); });
    }
    function scale() {
      const w = deck.clientWidth, h = deck.clientHeight, s = Math.min(w / 1280, h / 720);
      stage.style.transform = `translate(${(w - 1280 * s) / 2}px, ${(h - 720 * s) / 2}px) scale(${s})`;
    }
    function present() {
      const max = () => { deck.classList.toggle("deck-max"); scale(); deck.focus({ preventScroll: true }); play(slides[cur]); };
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      if (deck.classList.contains("deck-max") || !deck.requestFullscreen) { max(); return; }
      deck.requestFullscreen().then(() => { deck.focus({ preventScroll: true }); play(slides[cur]); }).catch(max);
    }

    // 3D: the slide leans toward the pointer; layers with --z shift with depth (eased, so it floats)
    const tilt = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
    function kick() { if (!tilt.raf) tilt.raf = requestAnimationFrame(step); }
    function step() {
      tilt.x += (tilt.tx - tilt.x) * 0.07; tilt.y += (tilt.ty - tilt.y) * 0.07;
      stage.style.setProperty("--px", tilt.x.toFixed(4)); stage.style.setProperty("--py", tilt.y.toFixed(4));
      tilt.raf = Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) > 0.0008 ? requestAnimationFrame(step) : 0;
    }
    deck.addEventListener("pointermove", e => {
      if (!motion || e.pointerType === "touch") return;
      const r = deck.getBoundingClientRect();
      tilt.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); tilt.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)); kick();
    });
    deck.addEventListener("pointerleave", () => { tilt.tx = tilt.ty = 0; kick(); });

    $(id + "Prev").addEventListener("click", () => go(cur - 1));
    $(id + "Next").addEventListener("click", () => go(cur + 1));
    thumbs.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) go(+b.dataset.i); });
    deck.addEventListener("click", e => { if (e.target.closest("a, button")) return; const r = deck.getBoundingClientRect(); go(cur + (e.clientX - r.left < r.width * 0.3 ? -1 : 1)); deck.focus({ preventScroll: true }); });
    deck.addEventListener("keydown", e => {
      if (["ArrowRight", "PageDown", " "].indexOf(e.key) >= 0) { e.preventDefault(); e.stopPropagation(); go(cur + 1); }
      else if (["ArrowLeft", "PageUp"].indexOf(e.key) >= 0) { e.preventDefault(); e.stopPropagation(); go(cur - 1); }
      else if (e.key === "Home") { e.preventDefault(); go(0); } else if (e.key === "End") { e.preventDefault(); go(N - 1); }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); present(); }
      else if (e.key === "Escape" && deck.classList.contains("deck-max")) { deck.classList.remove("deck-max"); scale(); }
    });
    $(id + "Full").addEventListener("click", present);
    $(id + "Motion").addEventListener("click", () => setMotion(!motion));
    setMotion(motion);
    document.addEventListener("fullscreenchange", scale);
    window.addEventListener("resize", scale);
    if (window.ResizeObserver) new ResizeObserver(scale).observe(deck);
    if (location.hash === "#print-" + id) { document.body.classList.add("print-deck"); deck.closest("section").classList.add("print-me"); }   // headless PDF of this deck alone
    show(0); scale();
    let seen = false;
    new IntersectionObserver(es => { if (es[0].isIntersecting && !seen) { seen = true; play(slides[cur]); } }, { threshold: 0.35 }).observe(deck);
    return { go, count: N, slides, titles: SL.map(x => x[0]), notes: i => NOTES[SL[i][0]] || "", sections: cfg.sections || null };
  }
})();
