/* Mitate site: page chrome (loader, navigation, presentation mode, reveals, cursor), the lens over the hero plate,
   citations and the source list, and the interactive pieces of each section. The consultation is in demo.js and the
   pitch deck in deck.js. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const D = window.MITATE, A = window.MitateArt;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* not kept */ } } };

  // ---------------------------------------------------------------- loader
  let readied = false;
  function ready() { if (readied) return; readied = true; $("loader").classList.add("done"); document.body.classList.add("ready"); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(ready, 350));
  setTimeout(ready, 1600);

  // ---------------------------------------------------------------- navigation, progress, side index, presentation mode
  const sections = Array.from(document.querySelectorAll("main > section[data-title]"));
  const bar = $("progress"), navLinks = Array.from(document.querySelectorAll(".topnav a"));
  let current = 0;
  function mark() {
    const id = sections[current].id;
    navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
    $("slideCount").textContent = String(current + 1).padStart(2, "0") + " / " + sections.length + " · " + sections[current].dataset.title;
  }
  const secObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { current = sections.indexOf(e.target); mark(); } }), { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => secObs.observe(s));
  function onScroll() { const h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? window.scrollY / h : 0) + ")"; }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function go(i) { current = Math.max(0, Math.min(sections.length - 1, i)); sections[current].scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); mark(); }
  function togglePresent(on) {
    const root = document.documentElement; on = on === undefined ? !root.classList.contains("present") : on;
    root.classList.toggle("present", on); $("presentBtn").classList.toggle("on", on);
    if (on) { const el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); }
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  $("presentBtn").addEventListener("click", () => togglePresent());
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, select, .deck")) return;
    if (e.key === "p" || e.key === "P") { togglePresent(); return; }
    if (!document.documentElement.classList.contains("present")) return;
    if (["ArrowDown", "PageDown", "ArrowRight", " "].indexOf(e.key) >= 0) { e.preventDefault(); go(current + 1); }
    else if (["ArrowUp", "PageUp", "ArrowLeft"].indexOf(e.key) >= 0) { e.preventDefault(); go(current - 1); }
    else if (e.key === "Escape") togglePresent(false);
  });
  mark();

  // ---------------------------------------------------------------- reveals: visible at rest; only what is below the fold waits
  const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("pre"); e.target.classList.add("in"); revObs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  if (!reduce) document.querySelectorAll("[data-reveal]").forEach(el => { if (el.getBoundingClientRect().top > window.innerHeight * 0.92) { el.classList.add("pre"); revObs.observe(el); } });
  document.querySelectorAll(".divider").forEach(el => revObs.observe(el));

  // ---------------------------------------------------------------- cursor (fine pointers only)
  if (fine && !reduce) {
    const cur = $("cursor"); let x = -100, y = -100, cx = x, cy = y;
    document.addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; cur.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerover", e => {
      cur.classList.toggle("hover", !!e.target.closest("a, button, input, label, .pt, .idea"));
      cur.classList.toggle("lens", !!e.target.closest("#heroPlate"));
    });
    (function loop() { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
  }

  // ---------------------------------------------------------------- the lens: the plate as a negative; under the lens, the printed page with its red notes
  (function lens() {
    const plate = $("heroPlate"); if (!plate) return;
    let tx = 0.5, ty = 0.4, px = tx, py = ty, last = 0, inside = false, r = 118;
    const size = () => { r = Math.max(70, Math.min(150, plate.clientWidth * 0.2)); plate.style.setProperty("--r", r + "px"); };
    size(); window.addEventListener("resize", size);
    function set() { plate.style.setProperty("--x", (px * 100).toFixed(2) + "%"); plate.style.setProperty("--y", (py * 100).toFixed(2) + "%"); }
    const hero = $("hero");
    hero.addEventListener("pointermove", e => {
      const b = plate.getBoundingClientRect();
      const u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height;
      inside = u > -0.1 && u < 1.1 && v > -0.1 && v < 1.1;
      if (inside) { tx = Math.max(0.05, Math.min(0.95, u)); ty = Math.max(0.05, Math.min(0.95, v)); last = performance.now(); }
      if (reduce && inside) { px = tx; py = ty; set(); }        // reduced motion: the lens follows the hand, nothing moves by itself
    }, { passive: true });
    if (reduce) { px = 0.48; py = 0.36; set(); return; }   // starts on the stomach and its notes
    hero.addEventListener("pointerleave", () => { inside = false; });
    let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
    (function loop(t) {
      if (visible) {
        if (!inside || t - last > 2600) { const k = t / 1000; tx = 0.5 + 0.26 * Math.sin(k * 0.31); ty = 0.46 + 0.3 * Math.sin(k * 0.23 + 1.2); }   // drifts when nobody steers
        px += (tx - px) * 0.09; py += (ty - py) * 0.09; set();
      }
      requestAnimationFrame(loop);
    })(0);
  })();

  // ---------------------------------------------------------------- empathize, define: pictures
  $("journey").innerHTML = A.journey(false);
  $("gohArt").innerHTML = A.goh(false);
  $("story").innerHTML = A.story();
  $("cagArt").innerHTML = A.cag(false);

  // ---------------------------------------------------------------- ideate: the idea bank, its filter, its map, the scores
  (function ideas() {
    const list = $("ideaList"), filt = $("ideaFilter"), picks = $("ideaPicks"), map = $("ideaMap");
    let moment = "all";
    filt.innerHTML = [["all", "All moments"]].concat(Object.entries(D.MOMENTS)).map(([k, t]) => `<button class="chip${k === "all" ? " on" : ""}" data-m="${k}">${t}</button>`).join("");
    list.innerHTML = D.IDEAS.map((d, i) => `<li class="idea${d[6] ? " pick" : ""}" data-i="${i}" data-m="${d[0]}"><span class="n">${String(i + 1).padStart(2, "0")}</span><b>${A.esc(d[1])}</b><span class="d">${A.esc(d[2])}</span><em>${D.MOMENTS[d[0]]} · ${d[3] ? "new technology" : "no new technology"}</em></li>`).join("");
    map.innerHTML = A.ideaMap(D.IDEAS, false);
    function apply() {
      list.querySelectorAll(".idea").forEach(li => {
        const d = D.IDEAS[+li.dataset.i];
        li.hidden = (moment !== "all" && d[0] !== moment) || (picks.checked && !d[6]);
      });
      map.querySelectorAll(".pt").forEach(g => { const d = D.IDEAS[+g.dataset.i]; g.style.opacity = ((moment !== "all" && d[0] !== moment) || (picks.checked && !d[6])) ? 0.18 : 1; });
    }
    filt.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; moment = b.dataset.m; filt.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === b)); apply(); });
    picks.addEventListener("change", apply);
    function hl(i) { list.querySelectorAll(".idea").forEach(li => li.classList.toggle("hl", +li.dataset.i === i)); map.querySelectorAll(".pt").forEach(g => g.querySelector("circle").setAttribute("stroke-width", +g.dataset.i === i ? 3 : 1.2)); }
    map.addEventListener("pointerover", e => { const g = e.target.closest(".pt"); if (g) hl(+g.dataset.i); });
    map.addEventListener("focusin", e => { const g = e.target.closest(".pt"); if (g) hl(+g.dataset.i); });
    map.addEventListener("pointerleave", () => hl(-1));
    list.addEventListener("pointerover", e => { const li = e.target.closest(".idea"); if (li) hl(+li.dataset.i); });
    list.addEventListener("pointerleave", () => hl(-1));
    const pips = v => `<span class="pips" aria-label="${v} of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= v ? "f" : ""}"></i>`).join("")}</span>`;
    $("scoreTable").innerHTML = `<thead><tr><th>Idea</th><th>Desirable</th><th>Feasible</th><th>Viable</th><th>Total</th></tr></thead><tbody>` +
      D.SCORES.slice().sort((a, b) => (b[1] + b[2] + b[3]) - (a[1] + a[2] + a[3])).map(([i, de, fe, vi]) => `<tr class="${D.IDEAS[i][6] ? "pick" : ""}"><td>${String(i + 1).padStart(2, "0")} ${A.esc(D.IDEAS[i][1])}</td><td>${pips(de)}</td><td>${pips(fe)}</td><td>${pips(vi)}</td><td class="tot">${de + fe + vi}</td></tr>`).join("") + `</tbody>`;
  })();

  // ---------------------------------------------------------------- engine: the seven steps
  (function pipe() {
    const P = [
      ["Listen", "The patient answers adaptive questions on the phone, by voice or text, in their own language.", "Speech recognition and a language model that asks follow-up questions and keeps the patient's own words.", "A mistranslation, or a leading question.", "Original words shown beside the translation; questions written with doctors; a human interpreter for high-risk cases."],
      ["Read", "Photos and papers the patient brings: the medicine handbook, a referral letter, a lab sheet, a boarding pass.", "A vision-language model reads text and pictures.", "Misread text; the right answer for the wrong reason.", "Shows what it read for the doctor to confirm. The first version reads documents, not medical images."],
      ["Recall", "Gathers what this visit needs.", "CAG for the clinic's protocols and red flags; RAG for drug labels, guidelines and papers; a graph of complaints and must-not-miss causes.", "An outdated or missing source.", "The cache refreshes daily; every passage is dated; the graph checks coverage."],
      ["Reason", "Ranks the possibilities and chooses the next best question.", "A language model reasons step by step; a second pass argues against the top answer, like a panel of colleagues.", "Anchoring on the first idea; answers that change with the order of facts.", "Findings sorted before reasoning; a critic pass; questions ranked by how much they could change the plan."],
      ["Check", "Rules run before the doctor sees anything.", "Plain rules: no source, no line; the must-not-miss list never hides; uncertainty shown as bars.", "Rules miss something new.", "Doctors review the rules monthly; near misses are logged."],
      ["Doctor", "The doctor reads one screen, asks, examines, and decides.", "One screen, ranked; doctor-first mode.", "Trusting the machine too much, or too many alerts.", "Few flags, ranked; doctor-first mode; when the doctor disagrees, the reason is logged."],
      ["Follow up", "After the visit, in the patient's language.", "A message drafted from the doctor's plan; a check-in after two days.", "A patient who gets worse and does not reply.", "No reply alerts the clinic; the doctor approves every message."]
    ];
    const el = $("pipe"), det = $("pipeDetail");
    el.innerHTML = P.map((p, i) => `<button class="${i === 5 ? "dr" : ""}" data-i="${i}" aria-pressed="false"><i>${String(i + 1).padStart(2, "0")}</i><b>${p[0]}</b><span>${A.esc(p[1].split(".")[0])}</span></button>`).join("");
    function show(i) {
      el.querySelectorAll("button").forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", String(k === i)); });
      const p = P[i];
      det.innerHTML = `<div><h5>What happens</h5><p>${A.esc(p[1])}</p></div><div><h5>Technology</h5><p class="tech">${A.esc(p[2])}</p></div><div><h5>What can go wrong</h5><p>${A.esc(p[3])}</p></div><div><h5>The guard</h5><p>${A.esc(p[4])}</p></div>`;
    }
    el.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); });
    show(3);
  })();

  // ---------------------------------------------------------------- competitors: matrix, map, list
  (function comp() {
    const dot = (v, us) => us ? `<i class="dot g f" title="design goal, untested"></i>` : `<i class="dot ${v === 1 ? "f" : v ? "h" : ""}" title="${v === 1 ? "yes" : v ? "partly" : "not found"}"></i>`;
    $("compTable").innerHTML = `<thead><tr><th>Who</th>${D.CRIT.map(c => `<th>${c}</th>`).join("")}<th>Status</th></tr></thead><tbody>` +
      D.COMP.map(p => `<tr class="${p.us ? "us" : ""}"><td><b>${A.esc(p.n)}</b><span>${A.esc(p.w)}</span></td>${p.v.map(v => `<td>${p.us && v ? dot(v, true) : dot(v)}</td>`).join("")}<td class="st">${A.esc(p.st)}${p.ref ? `<a class="c" data-r="${p.ref}"></a>` : ""}</td></tr>`).join("") + `</tbody>`;
    const map = $("posMap"), pl = $("players");
    map.innerHTML = A.posMap(D.COMP, false);
    const notes = {
      Ubie: "Japan's leader in AI intake; many clinics already use it. The intake drafts the record; we found no multilingual intake.",
      nodoca: "The first AI diagnosis aid in Japan with its own insurance points; one disease, its own camera.",
      EIRL: "Approved imaging software for hospitals: one kind of picture at a time.",
      OpenEvidence: "Answers clinical questions with citations; built on US evidence and partners.",
      "Glass Health": "Differentials and plans for clinicians, also as an API; US practice.",
      Isabel: "A differential generator clinicians have used for years.",
      Ada: "Patient-facing symptom assessment, certified in the EU.",
      "Health in ChatGPT": "Consumers connect their records and ask about health; not built for the clinic.",
      AMIE: "Research: a conversational diagnostic system that now reads images and documents.",
      "MAI-DxO": "Research: orchestrates virtual doctors to choose tests step by step.",
      Mitate: "For the doctor, in Japanese practice, with the patient's own language and the next question. Untested."
    };
    pl.innerHTML = D.COMP.map((p, i) => `<div class="player" data-i="${i}"><b>${A.esc(p.n)}</b><span>${A.esc(notes[p.n] || "")}</span><em>${A.esc(p.w)}</em></div>`).join("");
    function hl(i) { pl.querySelectorAll(".player").forEach(x => x.classList.toggle("on", +x.dataset.i === i)); map.querySelectorAll(".pt").forEach(g => g.classList.toggle("on", +g.dataset.i === i)); }
    map.addEventListener("pointerover", e => { const g = e.target.closest(".pt"); if (g) hl(+g.dataset.i); });
    map.addEventListener("focusin", e => { const g = e.target.closest(".pt"); if (g) hl(+g.dataset.i); });
    pl.addEventListener("pointerover", e => { const x = e.target.closest(".player"); if (x) hl(+x.dataset.i); });
  })();

  // ---------------------------------------------------------------- business: the calculator and the rings
  (function calc() {
    const ALL = 105207, SAM_SHARE = 0.6;   // clinics (MHLW 2024); the share in our specialties is our assumption
    const yen = v => v >= 1e9 ? "¥" + (v / 1e9).toFixed(v >= 1e10 ? 0 : 1) + " billion" : v >= 1e6 ? "¥" + Math.round(v / 1e6) + " million" : "¥" + Math.round(v).toLocaleString("en-US");
    const ids = ["cShare", "cPrice", "cMargin", "cCac"];
    function run() {
      const share = +$("cShare").value, price = +$("cPrice").value, margin = +$("cMargin").value / 100, cac = +$("cCac").value;
      const n = Math.round(ALL * share / 100), arr = n * price * 12, months = cac / (price * margin);
      $("cShareV").textContent = share.toFixed(1) + " %"; $("cPriceV").textContent = "¥" + price.toLocaleString("en-US");
      $("cMarginV").textContent = Math.round(margin * 100) + " %"; $("cCacV").textContent = "¥" + cac.toLocaleString("en-US");
      $("cArr").textContent = yen(arr); $("cClinics").textContent = n.toLocaleString("en-US");
      $("cPayback").textContent = months < 1 ? "under a month" : Math.ceil(months) + " months"; $("cGp").textContent = yen(arr * margin);
      $("rings").innerHTML = A.rings(ALL, ALL * SAM_SHARE, n, false);
    }
    ids.forEach(id => $(id).addEventListener("input", run)); run();
  })();

  // ---------------------------------------------------------------- citations: numbered by first appearance on the page (after the tables
  // above are drawn), then the sources the consultation cites; the list holds exactly these
  (function cite() {
    const order = [];
    const add = k => { if (!D.REFS[k]) { console.error("missing reference", k); return 0; } if (order.indexOf(k) < 0) order.push(k); return order.indexOf(k) + 1; };
    document.querySelectorAll("a.c[data-r]").forEach(a => { const n = add(a.dataset.r); a.textContent = n ? "[" + n + "]" : "[?]"; if (n) { a.href = "#ref-" + a.dataset.r; a.title = D.REFS[a.dataset.r][1]; } });
    Object.values(D.EVIDENCE).forEach(e => add(e[0]));
    Object.values(D.CASES).forEach(c => c.plan.cites.forEach(add));
    if (window.MitatePoC) window.MitatePoC.LIB.forEach(d => add(d.ref));
    $("refList").innerHTML = order.map((k, i) => { const r = D.REFS[k]; return `<li id="ref-${k}"><i>[${i + 1}]</i>${A.esc(r[1])} <a href="${r[2]}" target="_blank" rel="noopener">${A.esc(r[2].replace(/^https?:\/\//, ""))}</a></li>`; }).join("");
    window.MITATE.refNo = k => order.indexOf(k) + 1;
  })();

  // ---------------------------------------------------------------- team names: kept in this browser, read by the deck
  (function team() {
    const KEY = "mitate:team";
    let saved = null; try { saved = JSON.parse(store.get(KEY) || "null"); } catch (e) { saved = null; }
    const inputs = [0, 1, 2, 3].map(i => $("tm" + i));
    if (Array.isArray(saved)) inputs.forEach((el, i) => { if (typeof saved[i] === "string") el.value = saved[i]; });
    const publish = () => { const names = inputs.map(el => el.value.trim()); store.set(KEY, JSON.stringify(names)); window.MITATE.team = names; document.dispatchEvent(new CustomEvent("mitate-team")); };
    inputs.forEach(el => el.addEventListener("input", publish));
    window.MITATE.team = inputs.map(el => el.value.trim());
  })();
})();
