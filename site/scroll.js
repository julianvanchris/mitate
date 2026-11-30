/* Scroll feel, in the manner of plabs.id: Lenis smooth scrolling, layers moving at different speeds (data-speed: below 1
   lags behind the page, above 1 runs ahead), and the pinned statement that builds word by word while the plate strips
   slide away. A Motion toggle in the top bar turns all of it off; it is on by default because the lab PC reports reduced
   motion only because Windows animation effects are off. Present mode stops smooth scrolling so scroll-snap works. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* not kept */ } } };
  let motion = store.get("mitate-motion") !== "off", lenis = null, vh = innerHeight;

  // ---------------------------------------------------------------- smooth scrolling (Lenis, from jsDelivr; native scrolling if it did not load)
  function startLenis() {
    if (lenis || !motion || typeof window.Lenis !== "function" || root.classList.contains("present")) return;
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    (function raf(t) { if (!lenis) return; lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function stopLenis() { if (lenis) { lenis.destroy(); lenis = null; } }
  document.addEventListener("click", e => {                      // in-page links glide with Lenis
    const a = e.target.closest('a[href^="#"]'); if (!a || !lenis) return;
    const el = document.getElementById(a.getAttribute("href").slice(1)); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el, { duration: 1.4 });
  });
  new MutationObserver(() => { root.classList.contains("present") ? stopLenis() : startLenis(); }).observe(root, { attributes: true, attributeFilter: ["class"] });

  // ---------------------------------------------------------------- parallax layers
  let layers = [];
  function measure() {
    vh = innerHeight;
    layers = [...document.querySelectorAll("[data-speed]")].map(el => {
      el.style.translate = "";
      const r = el.getBoundingClientRect();
      return { el, s: +el.dataset.speed, c: r.top + scrollY + r.height / 2, h: r.height };
    });
  }
  function parallax() {
    const y = scrollY + vh / 2;
    for (const L of layers) {
      if (Math.abs(L.c - y) > vh + L.h) continue;               // off screen: leave it
      const d = Math.max(-220, Math.min(220, (L.c - y) * (L.s - 1)));
      L.el.style.translate = `0 ${d.toFixed(1)}px`;
    }
  }

  // ---------------------------------------------------------------- the pinned statement: words light up with the scroll, strips slide away
  const st = $("statement"), text = $("stText");
  if (text) {                                                     // wrap every word (Japanese stays one word) in a span
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const s = document.createElement("span"); s.className = "w"; s.textContent = w; f.appendChild(s); } });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && !n.classList.contains("w")) walk(n);
    });
    walk(text);
  }
  const words = text ? [...text.querySelectorAll(".w")] : [], strips = st ? [...st.querySelectorAll(".st-strips i")] : [];
  function statement() {
    if (!st) return;
    const r = st.getBoundingClientRect(), span = st.offsetHeight - vh;
    const p = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 1;
    const lit = p * 1.25 * words.length;                          // all words lit by 80 % of the way
    words.forEach((w, i) => { w.style.opacity = (0.14 + 0.86 * Math.max(0, Math.min(1, lit - i))).toFixed(3); });
    strips.forEach((s, i) => {
      const dir = i % 2 ? -1 : 1, q = Math.min(1, p * 1.6);
      s.style.translate = `${(dir * q * 70).toFixed(1)}% 0`; s.style.opacity = (0.85 * (1 - q)).toFixed(3);
    });
    st.style.setProperty("--p", p.toFixed(3));
  }
  function staticState() {                                        // Motion off: everything readable, nothing moves
    layers.forEach(L => { L.el.style.translate = ""; });
    words.forEach(w => { w.style.opacity = "1"; });
    strips.forEach(s => { s.style.opacity = "0"; s.style.translate = ""; });
  }

  let ticking = false;
  function frame() { ticking = false; if (!motion) return; parallax(); statement(); }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { measure(); onScroll(); });
  addEventListener("load", () => { measure(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); onScroll(); });
  let rt; if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { measure(); onScroll(); }, 200); }).observe(document.body);

  // ---------------------------------------------------------------- the Motion toggle
  const btn = $("motionBtn");
  function setMotion(on) {
    motion = on; store.set("mitate-motion", on ? "on" : "off");
    root.classList.toggle("still", !on);
    if (btn) { btn.textContent = on ? "Motion on" : "Motion off"; btn.setAttribute("aria-pressed", String(on)); }
    if (on) { startLenis(); measure(); onScroll(); } else { stopLenis(); staticState(); }
  }
  if (btn) btn.addEventListener("click", () => setMotion(!motion));
  measure(); setMotion(motion);
  window.MitateScroll = { measure, get lenis() { return lenis; }, get motion() { return motion; } };
})();
