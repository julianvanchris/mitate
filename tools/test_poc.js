/* Run the proof of concept's checks and the simulation in Node: node tools/test_poc.js
   Exits with an error when a check fails. The page runs the same checks live (section 06). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const site = path.join(__dirname, "..", "site");
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(site, "data.js"), "utf8"), { window: win });
const P = require(path.join(site, "poc.js"));
const T = P.tests(win.MITATE.REFS);
T.forEach(t => console.log((t.pass ? "pass  " : "FAIL  ") + t.name + " · " + t.detail));
for (const k of Object.keys(P.KB)) {
  const s = P.simulate(k, 2000, 7), f = v => v.toFixed(2);
  console.log(`${k} top-first after k questions: checklist ${s.all.curve.map(f).join(" ")} | random ${s.random.curve.map(f).join(" ")} | best ${s.best.curve.map(f).join(" ")}`);
  console.log(`${k}: questions all ${f(s.all.asked)} · random ${f(s.random.asked)} · best ${f(s.best.asked)} | right all ${f(s.all.right)} random ${f(s.random.right)} best ${f(s.best.right)} | missed must-not-miss all ${f(s.all.missed)} random ${f(s.random.missed)} best ${f(s.best.missed)}`);
}
console.log("first questions:", Object.keys(P.KB).map(k => k + " → " + P.nextQuestions(P.KB[k], {}).slice(0, 3).map(x => x.q[0] + " " + x.gain.toFixed(3)).join(", ")).join(" | "));
if (T.some(t => !t.pass)) process.exit(1);
console.log(`all ${T.length} checks passed`);
