/* Section 05·c (proof of concept) and the checks in section 06: the user interface for poc.js.
   Read: highlights symptom phrases in six languages. Search: BM25 over the evidence library, cached pack first.
   Reason: next best question by expected information gain, with Yes/No answers. Simulation: accuracy after k questions.
   Checks: the twelve property checks, run live. Also the SUS calculator and the download and live-link buttons. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const P = window.MitatePoC, D = window.MITATE, A = window.MitateArt, SITE = window.MITATE_SITE || {};
  if (!P || !D || !A) return;
  const esc = A.esc, pct = v => Math.round(v * 100) + " %";
  const refLink = k => { const n = D.refNo ? D.refNo(k) : 0; return n ? `<a class="c" href="#ref-${k}" title="${esc(D.REFS[k][1])}">[${n}]</a>` : ""; };
  const LANG = { ja: "Japanese", vi: "Vietnamese", id: "Indonesian", zh: "Chinese", pt: "Portuguese", en: "English" };

  // ---------------------------------------------------------------- read
  const SAMPLES = [
    ["ja", "朝起きたら天井がグルグル回って、まっすぐ歩けない。吐き気もします。"],
    ["vi", "Em bị sốt cao ba ngày, đau sau mắt, và lợi em chảy máu."],
    ["id", "Saya pusing sejak pagi dan mual."],
    ["zh", "我头晕，天旋地转，说话含糊。"],
    ["pt", "Estou com tontura, tudo gira e não consigo ficar em pé."],
    ["en", "The room is spinning and I have double vision."]
  ];
  function showRead() {
    const t = $("pocText").value, r = P.read(t);
    let html = "", at = 0;
    r.hits.forEach(h => { html += esc(t.slice(at, h.start)) + `<mark class="${h.note ? "amb" : ""}" title="${esc(h.ids.join(" or "))}">${esc(t.slice(h.start, h.end))}</mark>`; at = h.end; });
    html += esc(t.slice(at));
    $("pocMarked").innerHTML = html || `<span class="note">Type or pick a sentence above.</span>`;
    $("pocLang").textContent = t.trim() ? LANG[r.lang] : "—";
    $("pocConcepts").innerHTML = r.hits.length ? r.hits.map(h => `<li><span class="w">${esc(h.words)}</span><span class="arrow" aria-hidden="true">→</span><span>${h.ids.map(i => { const c = P.LEX.find(x => x.id === i); return `<b>${esc(c.en)}</b> <span class="jp">${esc(c.ja)}</span>`; }).join(" <i>or</i> ")}${h.note ? `<em>${esc(h.note)}</em>` : ""}</span></li>`).join("")
      : `<li class="note">No symptom phrase found yet. The reader knows ${P.LEX.length} symptoms in six languages.</li>`;
  }
  $("pocSamples").innerHTML = SAMPLES.map(([l], i) => `<button class="chip" data-i="${i}">${LANG[l]}</button>`).join("");
  $("pocSamples").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; $("pocText").value = SAMPLES[+b.dataset.i][1]; showRead(); });
  $("pocText").addEventListener("input", showRead);
  $("pocText").value = SAMPLES[0][1]; showRead();

  // ---------------------------------------------------------------- search
  const QUERIES = ["stroke eye exam vertigo", "めまい 脳卒中", "dengue fever medicine", "デング 解熱剤", "doctor responsibility AI", "malaria Hanoi"];
  function showSearch() {
    const q = $("pocQ").value, res = P.search(q, 5, $("pocCache").checked);
    const top = res.length ? res[0].score : 1;
    $("pocHits").innerHTML = res.length ? res.map(d => `<li class="hit"><div class="src"><span>${esc(D.REFS[d.ref][0])} ${refLink(d.ref)}</span><em class="${d.kind}">${d.kind}</em></div><p>${esc(d.text)}</p><div class="score" aria-label="score ${d.score.toFixed(1)}"><i style="width:${(100 * d.score / top).toFixed(0)}%"></i><span class="mono">${d.score.toFixed(1)}</span></div></li>`).join("")
      : `<li class="note">Nothing matched. With the cached pack only, the search sees the five clinic passages.</li>`;
  }
  $("pocQs").innerHTML = QUERIES.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("");
  $("pocQs").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; $("pocQ").value = b.dataset.q; showSearch(); });
  $("pocQ").addEventListener("input", showSearch); $("pocCache").addEventListener("change", showSearch);
  $("pocQ").value = QUERIES[0]; showSearch();

  // ---------------------------------------------------------------- reason: the next best question
  let key = "dizzy", ans = {}, order = [];
  function showReason() {
    const kb = P.KB[key], p = P.posterior(kb, ans), H = P.entropy(p), Hmax = Math.log2(kb.causes.length);
    $("pocCx").querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b.dataset.k === key));
    const rows = kb.causes.map((c, i) => ({ c, p: p[i] })).sort((a, b) => b.p - a.p);
    $("pocCauses").innerHTML = rows.map(({ c, p: v }) => `<li class="${c[3] ? "mnm" : ""}"><span class="nm">${esc(c[1])}${c[3] ? `<span class="mnm-tag">must not miss</span>` : ""}</span><span class="bar"><i style="width:${(100 * v).toFixed(1)}%"></i></span><span class="mono">${pct(v)}</span></li>`).join("");
    $("pocUnsure").style.setProperty("--u", (100 * H / Hmax).toFixed(0) + "%");
    $("pocUnsureV").textContent = H / Hmax > 0.66 ? "very unsure" : H / Hmax > 0.4 ? "unsure" : H / Hmax > 0.2 ? "fairly sure" : "sure";
    const fl = P.flags(kb, ans);
    $("pocFlags").innerHTML = fl.map(f => `<li class="${f.state}"><b>${esc(f.c[1])}</b> ${f.state === "raised" ? "is likely enough to act on now." : f.state === "open" ? "is still possible: keep it on screen." : "is below 2 %: lowered, not forgotten."}</li>`).join("");
    const nq = P.nextQuestions(kb, ans), best = nq.length ? nq[0].gain : 1;
    $("pocAsk").innerHTML = nq.map((x, i) => `<li class="${i === 0 ? "top" : ""}"><span class="qt">${esc(x.q[1])}${x.q[2] === "test" ? ` <span class="tag untested">test</span>` : ""}</span><span class="gain" title="expected information gain ${x.gain.toFixed(3)} bits"><i style="width:${(100 * x.gain / best).toFixed(0)}%"></i></span><span class="yn"><button class="chip" data-a="1" data-q="${x.q[0]}">Yes</button><button class="chip" data-a="0" data-q="${x.q[0]}">No</button></span></li>`).join("") || `<li class="note">Every question answered.</li>`;
    $("pocDone").innerHTML = P.done(kb, ans) ? `<b class="ok">Confident and safe:</b> the top cause is above 85 % and every other must-not-miss cause is below 2 %.` : `<b>Not yet:</b> keep asking. Mitate stops when the top cause passes 85 % and every other must-not-miss cause is under 2 %.`;
    $("pocLog").innerHTML = order.map(q => { const Qx = kb.qs.find(x => x[0] === q); return `<li>${esc(Qx[1])} <b>${ans[q] ? "yes" : "no"}</b></li>`; }).join("");
  }
  $("pocCx").innerHTML = Object.keys(P.KB).map(k => `<button class="chip" data-k="${k}">${esc(P.KB[k].title)}</button>`).join("");
  $("pocCx").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; key = b.dataset.k; ans = {}; order = []; showReason(); });
  $("pocAsk").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; ans[b.dataset.q] = b.dataset.a === "1"; order.push(b.dataset.q); showReason(); });
  $("pocUndo").addEventListener("click", () => { const q = order.pop(); if (q) delete ans[q]; showReason(); });
  $("pocReset").addEventListener("click", () => { ans = {}; order = []; showReason(); });
  showReason();

  // ---------------------------------------------------------------- simulation: right cause first, after k questions
  const SIM = {};
  Object.keys(P.KB).forEach(k => { SIM[k] = P.simulate(k, 2000, 7); });
  window.MitateSim = SIM;
  function curve(k, dark) {
    const s = SIM[k], Q = s.best.curve.length - 1, W = 560, H = 330, x0 = 46, x1 = W - 120, y0 = H - 40, y1 = 20;
    const c = dark ? { ink: "#EDE8DF", grey: "#9C958A", hair: "rgba(237,232,223,.14)", acc: "#D9875C", ind: "#7E98BC" } : { ink: "#1F1D1A", grey: "#8A847A", hair: "rgba(31,29,26,.14)", acc: "#B4532A", ind: "#2E4A6E" };
    const X = q => x0 + (x1 - x0) * q / Q, Y = v => y0 - (y0 - y1) * v;
    const M = 'font-family="JetBrains Mono, Consolas, monospace"', F = 'font-family="Inter Tight, Arial, sans-serif"';
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of fictional patients whose true cause is ranked first after each question, for three ways of asking">`;
    for (const v of [0, 0.25, 0.5, 0.75, 1]) svg += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c.hair}"/><text x="${x0 - 8}" y="${Y(v) + 4}" ${M} font-size="11" fill="${c.grey}" text-anchor="end">${v * 100}</text>`;
    for (let q = 0; q <= Q; q++) svg += `<text x="${X(q)}" y="${y0 + 18}" ${M} font-size="11" fill="${c.grey}" text-anchor="middle">${q}</text>`;
    svg += `<text x="${(x0 + x1) / 2}" y="${H - 4}" ${M} font-size="11" fill="${c.grey}" text-anchor="middle">questions asked</text>`;
    svg += `<text x="${x0}" y="12" ${M} font-size="11" fill="${c.grey}">% of patients with the true cause ranked first</text>`;
    svg += `<line x1="${X(2)}" x2="${X(2)}" y1="${y1}" y2="${y0}" stroke="${c.acc}" stroke-dasharray="3 4" opacity=".6"/>`;
    const line = (arr, col, w, label, dy, dash) => {
      const d = arr.map((v, q) => (q ? "L" : "M") + X(q).toFixed(1) + " " + Y(v).toFixed(1)).join(" ");
      return `<path class="${dash ? "" : "draw"}" ${dash ? "" : 'pathLength="1"'} d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ' stroke-dasharray="5 4"' : ""}/>` + arr.map((v, q) => `<circle class="pop" cx="${X(q).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${w > 2.5 ? 3.5 : 2.5}" fill="${col}"/>`).join("") +
        `<text x="${x1 + 10}" y="${(Y(arr[Q]) + dy).toFixed(1)}" ${F} font-size="13" fill="${col}">${label}</text>`;
    };
    svg += line(s.all.curve, c.grey, 1.8, "fixed form", 16) + line(s.random.curve, c.grey, 1.4, "random order", 32, true) + line(s.best.curve, c.acc, 3, "next best question", 0);
    return svg + `</svg>`;
  }
  const at2 = k => ({ best: SIM[k].best.curve[2], form: SIM[k].all.curve[2] });
  function simWords() {
    const d = at2("dizzy"), f = at2("fever");
    const more = r => r >= 1.45 ? "about half again as often" : r >= 1.2 ? "about a third more often" : r >= 1.08 ? "somewhat more often" : "about as often";
    const reach = k => { const s = SIM[k], fin = s.all.curve[s.all.curve.length - 1]; return s.best.curve.findIndex(v => v >= fin - 0.005); };
    return { dizzy: more(d.best / d.form), fever: more(f.best / f.form), reachD: reach("dizzy"), totD: SIM.dizzy.all.curve.length - 1, reachF: reach("fever"), totF: SIM.fever.all.curve.length - 1 };
  }
  window.MitateSimWords = simWords; window.MitateCurve = curve;
  if ($("simDizzy")) {
    $("simDizzy").innerHTML = curve("dizzy", true); $("simFever").innerHTML = curve("fever", true);
    const w = simWords();
    $("simTake").innerHTML = `With time for two questions, asking the next best question put the true cause first <em>${w.dizzy}</em> than a fixed form for dizziness, and <em>${w.fever}</em> for fever after travel. It reached the full form's result after ${w.reachD} questions instead of ${w.totD} for dizziness, and after ${w.reachF} instead of ${w.totF} for fever.`;
  }

  // ---------------------------------------------------------------- checks, run live
  const T = P.tests(D.REFS), passed = T.filter(t => t.pass).length;
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
  if ($("checks")) {
    $("checks").innerHTML = T.map(t => `<li class="${t.pass ? "ok" : "bad"}"><span class="res">${t.pass ? "passed" : "failed"}</span><b>${esc(t.name)}</b><span>${esc(t.detail)}${t.src ? " " + refLink(t.src) : ""}</span></li>`).join("");
    $("checksHead").innerHTML = passed === T.length ? `${NUM[T.length] ? NUM[T.length][0].toUpperCase() + NUM[T.length].slice(1) : T.length} checks on the code. <em>All pass, every time the page loads.</em>` : `${passed} of ${T.length} checks pass. <em>Something broke.</em>`;
  }
  window.MitateChecks = T;

  // ---------------------------------------------------------------- SUS calculator (Brooke 1996)
  const SUS = ["I think that I would like to use this system frequently.", "I found the system unnecessarily complex.", "I thought the system was easy to use.",
    "I think that I would need the support of a technical person to be able to use this system.", "I found the various functions in this system were well integrated.",
    "I thought there was too much inconsistency in this system.", "I would imagine that most people would learn to use this system very quickly.",
    "I found the system very cumbersome to use.", "I felt very confident using the system.", "I needed to learn a lot of things before I could get going with this system."];
  if ($("sus")) {
    $("sus").innerHTML = SUS.map((s, i) => `<li><span>${i + 1}. ${esc(s)}</span><span class="scale" role="radiogroup" aria-label="Statement ${i + 1}">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="sus${i}" value="${v}"${v === 3 ? " checked" : ""}><i>${v}</i></label>`).join("")}</span></li>`).join("");
    const score = () => {
      let s = 0;
      for (let i = 0; i < 10; i++) { const v = +document.querySelector(`input[name="sus${i}"]:checked`).value; s += i % 2 === 0 ? v - 1 : 5 - v; }
      $("susScore").textContent = (s * 2.5).toFixed(1).replace(/\.0$/, "");
    };
    $("sus").addEventListener("change", score); score();
  }

  // ---------------------------------------------------------------- downloads and the live link
  const FILES = { pdf: ["Mitate_Pitch.pdf", "application/pdf"], plan: ["Mitate_Business_Plan.pdf", "application/pdf"], pptx: ["Mitate_Pitch.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"],
    bpdf: ["Mitate_Business_Plan_Deck.pdf", "application/pdf"], bpptx: ["Mitate_Business_Plan_Deck.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"] };
  let parent = ""; try { parent = window.parent.location.href; } catch (e) { parent = ""; }
  const onStreamlit = /streamlit\.app|localhost:85\d\d|127\.0\.0\.1:85\d\d/.test(parent || location.href);
  document.querySelectorAll("[data-dl]").forEach(a => {
    const [name, type] = FILES[a.dataset.dl];
    a.href = location.protocol === "file:" ? "static/" + name : (SITE.raw || "") + name;
    a.target = "_blank"; a.rel = "noopener";
    if (onStreamlit) a.addEventListener("click", async e => {      // same origin on Streamlit: fetch the file and save it
      e.preventDefault();
      const label = a.textContent;
      try {
        a.textContent = "Preparing…";
        const r = await fetch(new URL("app/static/" + name, parent || location.href).href, { cache: "no-store" });
        if (!r.ok) throw new Error("no file");
        const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type }));
        const t = document.createElement("a"); t.href = url; t.download = name; document.body.appendChild(t); t.click();
        setTimeout(() => { URL.revokeObjectURL(url); t.remove(); }, 4000);
      } catch (err) { window.open(a.href, "_blank", "noopener"); }
      finally { a.textContent = label; }
    });
  });
  if ($("liveQr") && SITE.qr) $("liveQr").innerHTML = SITE.qr;
  if ($("liveUrl") && SITE.url) { $("liveUrl").textContent = SITE.url.replace(/^https?:\/\//, ""); $("liveUrl").href = SITE.url; }
})();
