/* Section 05·a: the consultation. Two fictional patients with scripted answers. Each cause has an illustrative weight;
   an answer multiplies the weights (fx), and the bars show each cause's share. The next questions are ranked by how much
   their answer could move the list: the sum over causes of share × |ln fx|, plus a little for a must-not-miss cause.
   Must-not-miss flags stay on screen until a question lowers them. Nothing here is medical advice. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const D = window.MITATE, A = window.MitateArt; if (!D || !A || !$("cx")) return;
  const esc = A.esc, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const refLink = k => { const n = D.refNo ? D.refNo(k) : 0; return n ? `<a class="c" href="#ref-${k}" title="${esc(D.REFS[k][1])}">[${n}]</a>` : ""; };
  let C, S, key = "sato";

  function start(k) {
    key = k; C = D.CASES[k];
    S = { w: {}, asked: [], ev: C.ev0.slice(), flag: {}, log: C.log0.slice(), prev: null, imp: null, decided: false, busy: false, fresh: {} };
    C.dx.forEach(d => { S.w[d.id] = d.w; d.ev.forEach(e => { if (S.ev.indexOf(e) < 0) S.ev.push(e); }); });
    Object.keys(C.flags).forEach(id => { if (C.flags[id].open) S.flag[id] = "open"; });
    $("cxCases").querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b.dataset.k === k));
    $("cxLang").textContent = C.lang;
    $("cxThread").innerHTML = C.thread.map(msg).join("");
    $("cxDoc").innerHTML = (C.doc.kind === "handbook" ? A.handbook() : A.pass()) + `<figcaption>${esc(C.doc.cap)}<ul>${C.doc.read.map(r => `<li>${esc(r)}</li>`).join("")}</ul></figcaption>`;
    $("cxSum").innerHTML = `<span class="ja">${esc(C.sumJa)}</span><span class="en">${esc(C.sumEn)}</span>`;
    render();
  }
  const msg = ([who, t, g]) => `<div class="msg ${who}">${esc(t)}${g && g !== t ? `<small>${esc(g)}</small>` : ""}</div>`;

  function shares() { const tot = C.dx.reduce((a, d) => a + S.w[d.id], 0); const p = {}; C.dx.forEach(d => { p[d.id] = S.w[d.id] / tot; }); return p; }
  function impact(q, p) {
    let v = 0; for (const id in q.fx) v += (p[id] || 0) * Math.abs(Math.log(q.fx[id]));
    const mnm = id => C.dx.some(d => d.id === id && d.mnm);
    if ((q.raise && mnm(q.raise)) || (q.lower && mnm(q.lower))) v += 0.15;
    return v;
  }

  function render() {
    const p = shares();
    // flags: must-not-miss causes and warning signs
    $("cxFlags").innerHTML = Object.keys(S.flag).map(id => {
      const st = S.flag[id], f = C.flags[id][st] || C.flags[id].open;
      return `<div class="flag ${st === "up" ? "up" : st === "down" ? "down" : ""}"><span><b>${esc(f[0])}</b> ${esc(f[1])}</span></div>`;
    }).join("");
    // the list, or the doctor's own impression first
    const wrap = $("cxDdxWrap");
    if ($("cxFirst").checked && !S.imp) {
      const opts = C.dx.slice(0, 4).map(d => `<button class="chip" data-imp="${d.id}">${esc(d.n)}</button>`).join("");
      wrap.innerHTML = `<div class="cx-hid"><p>Doctor-first mode: what do you think it is? Mitate shows its list after you commit.</p><div class="seg">${opts}<button class="chip" data-imp="unsure">Not sure yet</button></div></div>`;
    } else {
      if (!wrap.querySelector("#cxDdx")) wrap.innerHTML = `<ol class="cx-ddx" id="cxDdx" aria-live="polite"></ol>`;
      list(p);
    }
    // the next questions, ranked
    const left = C.ask.filter(q => S.asked.indexOf(q.id) < 0).map(q => [q, impact(q, p)]).sort((a, b) => (a[0].test ? 1 : 0) - (b[0].test ? 1 : 0) || b[1] - a[1]);   // questions first, tests after
    $("cxAsk").innerHTML = left.length ? left.map(([q, v]) => {
      const lvl = v > 0.5 ? 3 : v > 0.2 ? 2 : 1, words = ["", "a little", "somewhat", "a lot"][lvl];
      return `<button class="askq${q.test ? " test" : ""}" data-q="${q.id}"${S.busy || S.decided ? " disabled" : ""}><b>${esc(q.q)}</b><span class="val" title="How much the answer could change the plan">${[1, 2, 3].map(k => `<i class="${k <= lvl ? "f" : ""}"></i>`).join("")} ${words}</span><span>${esc(q.why)}</span></button>`;
    }).join("") : `<p class="note light">Every question asked.</p>`;
    // decide
    const keysLeft = C.ask.filter(q => q.key && S.asked.indexOf(q.id) < 0).length;
    $("cxDecide").innerHTML = S.decided ? planHtml() : `<button class="btn ${keysLeft ? "ghost" : "solid"}" id="cxGo"${keysLeft ? " disabled" : ""}>${keysLeft ? "Decide: ask the key questions first" : "Decide: see the suggested plan"}</button>`;
    // evidence and log
    $("cxEv").innerHTML = S.ev.map(k => { const e = D.EVIDENCE[k]; return `<li class="ev" data-ev="${k}"><div class="src"><span>${esc(D.REFS[e[0]][0])} ${refLink(e[0])}</span><em>${e[1]}</em></div>${esc(e[2])}</li>`; }).join("");
    $("cxLog").innerHTML = S.log.map(l => `<li>${esc(l)}</li>`).join("");
  }

  function list(p) {
    const ol = $("cxDdx");
    const before = {}; ol.querySelectorAll(".dx").forEach(li => { before[li.dataset.id] = li.getBoundingClientRect().top; });
    const rows = C.dx.slice().sort((a, b) => p[b.id] - p[a.id]);
    ol.innerHTML = (S.imp ? `<li class="note light" style="list-style:none;margin:0 0 6px">Your impression: ${esc(S.imp)}</li>` : "") + rows.map(d => {
      let mv = "";
      if (S.prev) { const r = p[d.id] / S.prev[d.id]; mv = r > 1.25 ? `<span class="mv up">more likely after the last answer</span>` : r < 0.8 ? `<span class="mv dn">less likely after the last answer</span>` : ""; }
      const evs = d.ev.map(k => `<button class="evchip" data-ev="${k}">${esc(D.REFS[D.EVIDENCE[k][0]][0])}</button>`).join("");
      return `<li class="dx${d.mnm ? " mnm" : ""}" data-id="${d.id}"><div class="nm">${esc(d.n)}${d.mnm ? `<span class="mnm-tag">must not miss</span>` : ""}<small>${esc(d.ja)}</small></div><div class="bar" aria-label="share ${Math.round(p[d.id] * 100)} percent"><i style="--w:${(p[d.id] * 100).toFixed(1)}%"></i></div>${mv}${evs ? `<div class="evs">${evs}</div>` : ""}</li>`;
    }).join("");
    if (reduce) return;
    ol.querySelectorAll(".dx").forEach(li => {           // glide each row from its old place (FLIP)
      const old = before[li.dataset.id]; if (old === undefined) return;
      const dy = old - li.getBoundingClientRect().top; if (Math.abs(dy) < 2) return;
      li.style.transition = "none"; li.style.transform = `translateY(${dy}px)`;
      requestAnimationFrame(() => { li.style.transition = ""; li.style.transform = ""; });
    });
  }

  function planHtml() {
    const P = C.plan;
    return `<div class="cx-plan"><div class="cx-h">Suggested plan · <span>the doctor accepts, changes or rejects it</span></div>
      <p><b>${esc(P.lead)}</b> ${P.cites.map(refLink).join("")}</p><ol class="cx-log" style="font-family:var(--sans);font-size:14px;color:var(--nightText)">${P.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      <div class="cx-h" style="margin-top:12px">Draft note · <span>Japanese, for the record</span></div><div class="note-ja">${esc(P.note)}</div>
      <div class="cx-h" style="margin-top:12px">Message to the patient · <span>${esc(C.lang)}, after the doctor approves</span></div>${msg(["out", P.msg[0], P.msg[1]])}
      <p class="note light">Follow-up: a check-in message after 48 hours. If the doctor disagrees, Mitate asks why and logs it.</p></div>`;
  }

  function ask(id) {
    const q = C.ask.find(x => x.id === id); if (!q || S.busy || S.decided) return;
    S.busy = true; S.asked.push(id);
    const th = $("cxThread");
    th.insertAdjacentHTML("beforeend", q.test ? `<div class="msg t">${esc(q.q)}</div>` : msg(["d", q.qt || q.q, q.q]));
    render(); th.scrollTop = th.scrollHeight;
    setTimeout(() => {
      th.insertAdjacentHTML("beforeend", q.test ? `<div class="msg t">${esc(q.a[0])}${q.a[1] !== q.a[0] ? `<small>${esc(q.a[1])}</small>` : ""}</div>` : msg(["p", q.a[0], q.a[1]]));
      S.prev = shares();
      for (const k in q.fx) S.w[k] *= q.fx[k];
      if (q.raise) S.flag[q.raise] = "up";
      if (q.lower) S.flag[q.lower] = "down";
      (q.ev || []).forEach(e => { if (S.ev.indexOf(e) < 0) S.ev.push(e); });
      S.log.push(q.log); S.busy = false;
      render(); th.scrollTop = th.scrollHeight;
    }, reduce ? 0 : 650);
  }

  // ---------------------------------------------------------------- wiring
  $("cxCases").innerHTML = Object.keys(D.CASES).map(k => `<button class="chip" data-k="${k}">${esc(D.CASES[k].chip)}</button>`).join("");
  $("cxCases").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) start(b.dataset.k); });
  $("cxAsk").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) ask(b.dataset.q); });
  $("cxDecide").addEventListener("click", e => { if (e.target.closest("#cxGo") && !e.target.closest("#cxGo").disabled) { S.decided = true; S.log.push("Plan shown; the decision and any disagreement are logged"); render(); } });
  $("cxDdxWrap").addEventListener("click", e => {
    const b = e.target.closest("[data-imp]");
    if (b) { const d = C.dx.find(x => x.id === b.dataset.imp); S.imp = d ? d.n : "not sure yet"; S.log.push("Doctor committed an impression before seeing the list"); render(); return; }
    const c = e.target.closest(".evchip"); if (!c) return;
    const k = c.dataset.ev, on = !c.classList.contains("on");
    document.querySelectorAll("#cx .evchip, #cx .ev").forEach(x => x.classList.toggle("on", on && x.dataset.ev === k));
  });
  $("cxFirst").addEventListener("change", () => { S.imp = null; render(); });
  $("cxReset").addEventListener("click", () => start(key));
  start("sato");
  window.MitateDemo = { start, ask, state: () => S };
})();
