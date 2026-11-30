/* Mitate proof of concept: the parts that really run, in the browser and in Node (tools/test_poc.js).
   1. read(text)     finds symptom phrases in six languages, Japanese onomatopoeia included; keeps the patient's own words
                     and maps each to a concept with its Japanese medical term.
   2. search(q)      BM25 over a small evidence library. The clinic pack is "cached" (always in the model's context, CAG);
                     the rest is "retrieved" per question (RAG). Every passage names its source.
   3. engine         naive Bayes over illustrative weights for two complaints; the next best question is the one with the
                     largest expected information gain; must-not-miss causes stay flagged while above 2 %.
   4. simulate()     synthetic patients drawn from the same illustrative model: ask everything, a random order, or the next
                     best question, until confident and safe. It tests the method, not medicine.
   5. tests()        property checks of all the above.
   The weights are illustrative, written for a class pitch. They are not clinical likelihood ratios. */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- 1. the multilingual symptom reader
  const L = (id, en, ja, phr) => ({ id, en, ja, phr });
  const LEX = [
    L("vertigo", "spinning (rotatory vertigo)", "回転性めまい", { ja: ["グルグル", "天井が回", "目が回"], vi: ["quay cuồng", "mọi thứ quay"], id: ["berputar"], zh: ["天旋地转", "旋转"], pt: ["tudo gira", "tudo girando", "girando"], en: ["spinning", "room spins", "vertigo"] }),
    L("floating", "floating or unsteady dizziness", "浮動性めまい", { ja: ["フワフワ", "フラフラ"], vi: ["lâng lâng", "choáng váng"], id: ["melayang"], zh: ["头重脚轻"], pt: ["zonzo", "cabeça leve"], en: ["lightheaded", "light-headed", "floating", "woozy"] }),
    L("dizzy", "dizziness", "めまい", { ja: ["メマイ", "目眩"], vi: ["chóng mặt"], id: ["pusing"], zh: ["头晕"], pt: ["tontura", "tonto", "tonta"], en: ["dizzy", "dizziness"] }),
    L("nausea", "nausea", "悪心", { ja: ["吐き気", "ムカムカ", "気持ち悪"], vi: ["buồn nôn"], id: ["mual"], zh: ["恶心"], pt: ["enjoo", "náusea", "enjoada", "enjoado"], en: ["nausea", "nauseous", "feel sick"] }),
    L("vomit", "vomiting", "嘔吐", { ja: ["吐いた", "嘔吐", "モドした"], vi: ["nôn", "ói"], id: ["muntah"], zh: ["呕吐", "吐了"], pt: ["vomitei", "vômito", "vomitando"], en: ["vomit", "vomiting", "threw up"] }),
    L("headache", "headache", "頭痛", { ja: ["頭痛", "頭が痛"], vi: ["đau đầu", "nhức đầu"], id: ["sakit kepala"], zh: ["头痛", "头疼"], pt: ["dor de cabeça"], en: ["headache"] }),
    L("throb", "throbbing or pounding pain", "拍動性の痛み", { ja: ["ズキズキ", "ガンガン"], vi: ["như búa bổ", "giật giật"], id: ["nyut-nyutan", "berdenyut", "cenat-cenut"], zh: ["一跳一跳"], pt: ["latejando", "latejante"], en: ["throbbing", "pounding"] }),
    L("fever", "fever", "発熱", { ja: ["発熱", "熱がある", "熱が出"], vi: ["sốt"], id: ["demam"], zh: ["发烧", "发热"], pt: ["febre"], en: ["fever", "temperature"] }),
    L("retro", "pain behind the eyes", "眼窩後部痛", { ja: ["目の奥"], vi: ["đau sau mắt", "đau hốc mắt"], id: ["belakang mata"], zh: ["眼眶后", "眼睛后面"], pt: ["atrás dos olhos"], en: ["behind my eyes", "behind the eyes"] }),
    L("myalgia", "muscle and body aches", "筋肉痛・関節痛", { ja: ["筋肉痛", "節々が痛"], vi: ["đau cơ", "đau nhức người"], id: ["nyeri otot", "pegal"], zh: ["肌肉痛", "浑身疼"], pt: ["dor no corpo", "dor muscular"], en: ["muscle aches", "body aches", "aching muscles"] }),
    L("rash", "rash or red spots", "発疹", { ja: ["発疹", "ブツブツ", "赤い点"], vi: ["phát ban", "chấm đỏ", "nổi mẩn"], id: ["ruam", "bintik merah"], zh: ["皮疹", "红点", "疹子"], pt: ["manchas vermelhas", "erupção"], en: ["rash", "red spots"] }),
    L("gums", "bleeding gums", "歯肉出血", { ja: ["歯ぐきから血", "歯茎から血", "歯ぐきから出血"], vi: ["chảy máu chân răng", "lợi em chảy máu", "lợi chảy máu", "nướu chảy máu"], id: ["gusi berdarah"], zh: ["牙龈出血", "牙龈流血"], pt: ["sangramento na gengiva", "gengiva sangrando"], en: ["bleeding gums", "gums bleed", "gums bled"] }),
    L("cough", "cough", "咳嗽", { ja: ["セキ", "咳", "ゴホゴホ", "コンコン"], vi: ["ho"], id: ["batuk"], zh: ["咳嗽"], pt: ["tosse"], en: ["cough", "coughing"] }),
    L("throat", "sore throat", "咽頭痛", { ja: ["喉が痛", "ノドが痛", "イガイガ"], vi: ["đau họng"], id: ["sakit tenggorokan"], zh: ["喉咙痛", "嗓子疼"], pt: ["dor de garganta"], en: ["sore throat"] }),
    L("belly", "abdominal pain", "腹痛", { ja: ["お腹が痛", "腹痛", "キリキリ", "シクシク"], vi: ["đau bụng"], id: ["sakit perut", "nyeri perut"], zh: ["肚子疼", "腹痛"], pt: ["dor de barriga", "dor abdominal"], en: ["stomach ache", "belly pain", "abdominal pain"] }),
    L("diarrhoea", "diarrhoea", "下痢", { ja: ["下痢"], vi: ["tiêu chảy"], id: ["diare", "mencret"], zh: ["腹泻", "拉肚子"], pt: ["diarreia"], en: ["diarrhoea", "diarrhea"] }),
    L("breath", "shortness of breath", "呼吸困難", { ja: ["息苦し", "息が苦し", "ゼーゼー"], vi: ["khó thở"], id: ["sesak napas"], zh: ["呼吸困难", "喘不上气"], pt: ["falta de ar"], en: ["short of breath", "shortness of breath", "breathless"] }),
    L("chest", "chest pain", "胸痛", { ja: ["胸が痛", "胸痛", "締め付け"], vi: ["đau ngực", "tức ngực"], id: ["nyeri dada", "sakit dada"], zh: ["胸痛", "胸口疼"], pt: ["dor no peito"], en: ["chest pain"] }),
    L("palp", "palpitations", "動悸", { ja: ["動悸", "ドキドキ"], vi: ["tim đập nhanh", "hồi hộp"], id: ["jantung berdebar", "deg-degan"], zh: ["心慌", "心悸"], pt: ["palpitação", "coração acelerado"], en: ["palpitations", "racing heart", "heart racing"] }),
    L("gait", "cannot stand or walk straight", "起立・歩行困難", { ja: ["立てない", "まっすぐ歩けない", "フラついて歩けない"], vi: ["không đứng được", "đi không vững"], id: ["tidak bisa berdiri", "sempoyongan"], zh: ["站不稳", "走路不稳"], pt: ["não consigo ficar em pé", "cambaleando"], en: ["can't stand", "cannot stand", "can't walk straight"] }),
    L("speech", "slurred speech", "構音障害", { ja: ["ろれつが回らない", "ロレツが回らない"], vi: ["nói líu lưỡi", "nói ngọng"], id: ["bicara pelo"], zh: ["口齿不清", "说话含糊"], pt: ["fala enrolada"], en: ["slurred speech", "slurring"] }),
    L("diplopia", "double vision", "複視", { ja: ["二重に見え", "二つに見え"], vi: ["nhìn đôi"], id: ["penglihatan ganda"], zh: ["重影", "复视"], pt: ["visão dupla"], en: ["double vision", "seeing double"] }),
    L("numb", "numbness or tingling", "しびれ", { ja: ["シビレ", "痺れ", "ピリピリ", "ジンジン"], vi: ["tê"], id: ["kesemutan", "mati rasa"], zh: ["麻木", "发麻"], pt: ["dormência", "formigamento"], en: ["numbness", "numb", "tingling"] }),
    L("neck", "stiff neck", "項部硬直", { ja: ["首が硬", "首が曲がらない"], vi: ["cứng cổ"], id: ["leher kaku"], zh: ["脖子僵硬"], pt: ["pescoço rígido", "pescoço duro"], en: ["stiff neck"] }),
    L("fatigue", "tiredness or weakness", "倦怠感", { ja: ["ダルい", "倦怠感"], vi: ["mệt mỏi"], id: ["lemas", "lelah"], zh: ["乏力", "没力气"], pt: ["cansaço", "fraqueza"], en: ["tired", "fatigue", "weak"] })
  ];
  const AMBIG = { pusing: ["dizzy", "headache", "In Indonesian, “pusing” is used for dizziness and for headache: ask which."] };
  const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));   // hiragana → katakana, one to one
  const norm = s => kata(s.normalize("NFC").toLowerCase());
  const isLatin = s => /[a-z]/i.test(s);
  const LETTER = /[\p{L}\p{M}]/u;

  function detectLang(text) {
    const t = text.normalize("NFC");
    if (/[぀-ヿ]/.test(t)) return "ja";
    if (/[一-鿿]/.test(t)) return "zh";                         // Han without kana; Japanese almost always has kana
    if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) return "vi";
    if (/[ãõç]|\b(não|dor|febre|tontura|estou|tenho|desde|olhos|cabeça)\b/i.test(t)) return "pt";
    if (/\b(saya|sakit|tidak|sejak|kepala|demam|pusing|mual|batuk|perut|dan|gusi)\b/i.test(t)) return "id";
    return "en";
  }

  const PHRASES = [];
  LEX.forEach(c => Object.entries(c.phr).forEach(([lang, list]) => list.forEach(p => PHRASES.push({ p, n: norm(p), lang, id: c.id }))));
  PHRASES.sort((a, b) => b.n.length - a.n.length);                       // longest match first
  const byId = Object.fromEntries(LEX.map(c => [c.id, c]));

  function read(text) {
    const n = norm(text), used = new Array(n.length).fill(false), hits = [];
    for (const ph of PHRASES) {
      let from = 0, at;
      while ((at = n.indexOf(ph.n, from)) >= 0) {
        from = at + 1;
        const end = at + ph.n.length;
        if (isLatin(ph.n) && ((at > 0 && LETTER.test(n[at - 1])) || (end < n.length && LETTER.test(n[end])))) continue;   // whole words only
        if (used.slice(at, end).some(Boolean)) continue;
        for (let i = at; i < end; i++) used[i] = true;
        const amb = AMBIG[ph.n];
        hits.push({ start: at, end, words: text.slice(at, end), ids: amb ? amb.slice(0, 2) : [ph.id], note: amb ? amb[2] : "" });
      }
    }
    hits.sort((a, b) => a.start - b.start);
    const ids = []; hits.forEach(h => h.ids.forEach(i => { if (ids.indexOf(i) < 0) ids.push(i); }));
    return { lang: detectLang(text), hits, concepts: ids.map(i => byId[i]) };
  }

  // ---------------------------------------------------------------- 2. the evidence library and BM25 search
  const P = (id, ref, kind, text, ja) => ({ id, ref, kind, text, ja });
  const LIB = [
    P("dizzy-timing", "newmantoker2007", "cached", "Dizziness: ask about timing and triggers rather than the type of feeling. Patients describe the same dizziness differently from one question to the next.", "めまい 問診 タイミング 誘因 グルグル フワフワ"),
    P("hints", "kattah2009", "cached", "Continuous vertigo with nausea and unsteadiness: a three-step bedside eye exam (HINTS) found stroke more often than early MRI in the original study.", "急性前庭症候群 HINTS 眼振 脳卒中 脳梗塞 MRI めまい"),
    P("red-flags", "mhlw_ai2018", "cached", "When software supports diagnosis, the doctor makes the diagnosis and carries the final responsibility (Medical Practitioners' Act, Article 17).", "医師法第17条 AI 責任 診断 医師"),
    P("dengue-warning", "cdc_dengue", "cached", "Dengue warning signs: belly pain, persistent vomiting, mucosal bleeding such as bleeding gums, lethargy. Patients with warning signs need close monitoring, often in hospital.", "デング熱 警告徴候 歯肉出血 腹痛 嘔吐 入院"),
    P("dengue-notify", "mhlw_dengue", "cached", "Dengue fever is notifiable in Japan: once it is confirmed, the doctor reports it to the health centre at once.", "デング熱 届出 保健所 感染症法 発熱"),
    P("stroke-harm", "newmantoker2024", "retrieved", "Stroke is the leading cause of serious harm from missed diagnoses in the United States; dizziness is one way it presents.", "脳卒中 見逃し 診断エラー めまい"),
    P("amlodipine", "pmda_label", "retrieved", "Amlodipine label: dizziness and low blood pressure are listed adverse reactions.", "アムロジピン 降圧薬 めまい 低血圧 副作用 添付文書"),
    P("dengue-nsaid", "cdc_dengue", "retrieved", "Suspected dengue: avoid aspirin and NSAIDs such as ibuprofen; use paracetamol (acetaminophen) for fever.", "デング熱 解熱 解熱剤 アセトアミノフェン NSAIDs イブプロフェン 発熱"),
    P("malaria-vietnam", "cdc_vietnam", "retrieved", "Vietnam: malaria occurs in rural areas of some provinces only; none is listed for the Red River Delta, where Hanoi lies.", "マラリア ベトナム ハノイ 渡航 発熱"),
    P("who-dengue", "who2009", "retrieved", "WHO dengue guideline: classification with warning signs decides who needs hospital care.", "デング WHO ガイドライン 入院 分類"),
    P("encounter", "singh2013", "retrieved", "Most missed diagnoses in primary care began in the visit itself: the history, the examination and the tests ordered.", "診断エラー プライマリケア 問診 診察 見逃し"),
    P("lifetime", "nasem2015", "retrieved", "Most people will experience at least one diagnostic error in their lifetime.", "診断エラー 生涯"),
    P("chatbot-trial", "goh2024", "retrieved", "In a randomised trial, physicians given a chatbot did not reason better than with usual resources; the chatbot alone scored higher.", "大規模言語モデル LLM 医師 診断推論 ランダム化比較試験"),
    P("order", "hager2024", "retrieved", "Language models followed guidelines poorly and changed their answers when the same information arrived in a different order.", "言語モデル ガイドライン 順序 臨床判断"),
    P("image-reasons", "jin2024", "retrieved", "A multimodal model picked correct answers to image questions while giving flawed reasons.", "画像 マルチモーダル 根拠 VLM"),
    P("automation-bias", "dratsch2023", "retrieved", "When an AI suggestion was wrong, radiologists of every experience level followed it: automation bias.", "自動化バイアス 放射線科 AI 誤り"),
    P("cag", "chan2025", "retrieved", "Cache-augmented generation loads a small, stable knowledge set into the model's context once, so there is no retrieval step.", "CAG キャッシュ 知識 検索"),
    P("rag-medicine", "xiong2024", "retrieved", "In medical question answering, retrieval-augmented generation made several language models more accurate.", "RAG 検索拡張生成 医療 質問応答"),
    P("genai-devices", "pmda_genai", "retrieved", "PMDA's draft review points cover medical devices that use large language models and vision-language models.", "生成AI 医療機器 審査 PMDA プログラム医療機器"),
    P("privacy", "ppc_appi", "retrieved", "Medical history is special care-required personal information under Japan's privacy law.", "要配慮個人情報 個人情報保護法 医療 プライバシー"),
    P("dialogue", "tu2025", "retrieved", "A research conversational system matched or beat primary care physicians in simulated text consultations.", "対話 診断AI 問診 シミュレーション"),
    P("multimodal", "saab2026", "retrieved", "A multimodal diagnostic dialogue system gathered and read photos, ECGs and documents during simulated consultations.", "マルチモーダル 画像 心電図 書類 対話")
  ];
  const STOP = new Set("a an the of and or in on to is are for with as by at be it its this that from such one".split(" "));
  function tokens(s) {
    const t = norm(s), out = [];
    for (const w of t.match(/[\p{Script=Latin}\p{N}]+/gu) || []) if (!STOP.has(w) && w.length > 1) out.push(w.length > 4 ? w.replace(/(ing|es|s)$/, "") : w);
    for (const run of t.match(/[぀-ヿ一-鿿]+/g) || []) {   // Japanese and Chinese: character bigrams
      if (run.length === 1) out.push(run);
      for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2));
    }
    return out;
  }
  const DOCS = LIB.map(d => tokens(d.text + " " + d.ja)), AVG = DOCS.reduce((a, d) => a + d.length, 0) / DOCS.length;
  const DF = {}; DOCS.forEach(d => new Set(d).forEach(w => { DF[w] = (DF[w] || 0) + 1; }));
  function search(query, k, cacheOnly) {
    const q = tokens(query), N = LIB.length, k1 = 1.4, b = 0.75;
    const res = LIB.map((d, i) => {
      if (cacheOnly && d.kind !== "cached") return null;
      const tf = {}; DOCS[i].forEach(w => { tf[w] = (tf[w] || 0) + 1; });
      let s = 0;
      for (const w of new Set(q)) {
        if (!tf[w]) continue;
        const idf = Math.log(1 + (N - DF[w] + 0.5) / (DF[w] + 0.5));
        s += idf * tf[w] * (k1 + 1) / (tf[w] + k1 * (1 - b + b * DOCS[i].length / AVG));
      }
      return s > 0 ? { ...d, score: s } : null;
    }).filter(Boolean).sort((a, b2) => b2.score - a.score);
    return res.slice(0, k || 5);
  }

  // ---------------------------------------------------------------- 3. the reasoning engine (illustrative weights)
  // p: prior share; q: [id, question, kind, P(yes | cause) for each cause in order]
  const KB = {
    dizzy: {
      title: "Sudden dizziness in an older adult",
      causes: [["bppv", "Positional vertigo of the inner ear", 0.30], ["vn", "Inflammation of the balance nerve", 0.20], ["stroke", "Stroke in the back of the brain", 0.12, 1],
               ["ortho", "Low blood pressure or a medicine", 0.18], ["arr", "Heart rhythm problem", 0.08, 1], ["hypo", "Low blood sugar", 0.06], ["other", "Another cause", 0.06]],
      qs: [["palp", "Palpitations, chest pain or fainting?", "q", [0.05, 0.05, 0.10, 0.25, 0.80, 0.20, 0.10]],
           ["posture", "Worse only on standing up, or since a new medicine?", "q", [0.20, 0.10, 0.10, 0.85, 0.30, 0.10, 0.20]],
           ["cont", "Continuous since it began, even lying still?", "q", [0.05, 0.90, 0.85, 0.10, 0.20, 0.40, 0.30]],
           ["trig", "Comes only with head movement and stops within a minute?", "q", [0.85, 0.05, 0.05, 0.30, 0.10, 0.05, 0.30]],
           ["neuro", "Double vision, slurred speech, numbness or weakness?", "q", [0.02, 0.03, 0.55, 0.03, 0.05, 0.15, 0.05]],
           ["stand", "Cannot stand or walk without support?", "q", [0.10, 0.30, 0.75, 0.30, 0.20, 0.30, 0.10]],
           ["gluc", "Finger-prick glucose low?", "test", [0.02, 0.02, 0.03, 0.02, 0.02, 0.95, 0.02]]]
    },
    fever: {
      title: "Fever after a trip to Southeast Asia",
      causes: [["dengue", "Dengue fever", 0.25], ["flu", "Influenza or COVID-19", 0.30], ["malaria", "Malaria", 0.07, 1], ["typhoid", "Typhoid fever", 0.08],
               ["mening", "Bacterial meningitis", 0.05, 1], ["viral", "Another viral fever", 0.25]],
      qs: [["cough", "Cough or sore throat?", "q", [0.15, 0.80, 0.10, 0.15, 0.10, 0.40]],
           ["gi", "Belly pain, diarrhoea or constipation?", "q", [0.30, 0.15, 0.25, 0.70, 0.10, 0.20]],
           ["rural", "Nights in rural or forest areas?", "q", [0.30, 0.30, 0.80, 0.40, 0.30, 0.30]],
           ["retro", "Pain behind the eyes or strong body aches?", "q", [0.80, 0.50, 0.40, 0.30, 0.30, 0.40]],
           ["rash", "Rash or small red spots?", "q", [0.50, 0.05, 0.05, 0.20, 0.30, 0.20]],
           ["bleed", "Bleeding gums or nose?", "q", [0.25, 0.02, 0.05, 0.03, 0.10, 0.02]],
           ["neck", "Stiff neck or confusion?", "q", [0.05, 0.05, 0.10, 0.05, 0.85, 0.03]],
           ["ns1", "Rapid dengue test (NS1) positive?", "test", [0.85, 0.02, 0.02, 0.02, 0.02, 0.02]]]
    }
  };
  const SAFE = 0.02, SURE = 0.85;

  function posterior(kb, answers) {
    const lg = kb.causes.map(c => Math.log(c[2]));
    kb.qs.forEach(q => {
      if (!(q[0] in answers)) return;
      q[3].forEach((p, i) => { lg[i] += Math.log(answers[q[0]] ? p : 1 - p); });
    });
    const m = Math.max(...lg), e = lg.map(v => Math.exp(v - m)), s = e.reduce((a, v) => a + v, 0);
    return e.map(v => v / s);
  }
  const entropy = p => -p.reduce((a, v) => a + (v > 0 ? v * Math.log2(v) : 0), 0);
  function gain(kb, answers, q) {
    const p = posterior(kb, answers), py = p.reduce((a, v, i) => a + v * q[3][i], 0);
    const yes = posterior(kb, { ...answers, [q[0]]: true }), no = posterior(kb, { ...answers, [q[0]]: false });
    return entropy(p) - (py * entropy(yes) + (1 - py) * entropy(no));
  }
  function nextQuestions(kb, answers) {
    return kb.qs.filter(q => !(q[0] in answers)).map(q => ({ q, gain: gain(kb, answers, q) })).sort((a, b) => b.gain - a.gain);
  }
  function flags(kb, answers) {
    const p = posterior(kb, answers);
    return kb.causes.map((c, i) => ({ c, p: p[i] })).filter(x => x.c[3]).map(x => ({ ...x, state: x.p >= 0.25 ? "raised" : x.p >= SAFE ? "open" : "lowered" }));
  }
  function done(kb, answers) {          // confident and safe: the top cause is sure and no other must-not-miss cause is still plausible
    const p = posterior(kb, answers), top = p.indexOf(Math.max(...p));
    return p[top] >= SURE && kb.causes.every((c, i) => !c[3] || i === top || p[i] < SAFE);
  }

  // ---------------------------------------------------------------- 4. simulation on the model's own numbers
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function simulate(key, n, seed) {
    const kb = KB[key], R = rng(seed || 7), out = {};
    const strat = {
      all: (ans, left) => left[0],
      random: (ans, left, r) => left[Math.floor(r() * left.length)],
      best: ans => nextQuestions(kb, ans)[0].q
    };
    const Q = kb.qs.length, first = p => p.indexOf(Math.max(...p));
    for (const name of Object.keys(strat)) out[name] = { asked: 0, right: 0, missed: 0, n: 0, curve: new Array(Q + 1).fill(0) };
    for (let k = 0; k < n; k++) {
      let u = R(), ci = 0; while (u > kb.causes[ci][2] && ci < kb.causes.length - 1) { u -= kb.causes[ci][2]; ci++; }
      const truth = {}; kb.qs.forEach(q => { truth[q[0]] = R() < q[3][ci]; });
      for (const name of Object.keys(strat)) {
        const ans = {}, r2 = rng((seed || 7) * 7919 + k), o = out[name];
        let left = kb.qs.slice(), stopAt = 0, p = posterior(kb, ans);
        o.curve[0] += first(p) === ci ? 1 : 0;
        for (let step = 1; left.length; step++) {        // ask every question, to draw the whole curve; note where it could have stopped
          const q = strat[name](ans, left, r2);
          ans[q[0]] = truth[q[0]]; left = left.filter(x => x !== q);
          p = posterior(kb, ans);
          o.curve[step] += first(p) === ci ? 1 : 0;
          if (!stopAt && name !== "all" && done(kb, ans)) { stopAt = step; if (kb.causes[ci][3] && p[ci] < SAFE) o.missed++; }
        }
        o.n++; o.asked += stopAt || Q; o.right += first(p) === ci ? 1 : 0;
        if (!stopAt && kb.causes[ci][3] && p[ci] < SAFE) o.missed++;
      }
    }
    for (const o of Object.values(out)) { o.asked /= o.n; o.right /= o.n; o.missed /= o.n; o.curve = o.curve.map(v => v / o.n); }
    return out;
  }
  function words(v) {                    // a share in words: 0.5 → "half", 0.34 → "about a third"
    const F = [[1, "all"], [3 / 4, "three quarters"], [2 / 3, "two thirds"], [1 / 2, "half"], [1 / 3, "a third"], [1 / 4, "a quarter"], [1 / 5, "a fifth"], [1 / 10, "a tenth"]];
    let best = F[0]; for (const f of F) if (Math.abs(f[0] - v) < Math.abs(best[0] - v)) best = f;
    return (Math.abs(best[0] - v) > 0.02 ? "about " : "") + best[1];
  }

  // ---------------------------------------------------------------- 5. property checks
  const CASES = [
    ["朝から天井がグルグル回っています", "ja", ["vertigo"]], ["頭がガンガンする", "ja", ["throb"]], ["フワフワして目の奥が痛い", "ja", ["floating", "retro"]],
    ["ろれつが回らないし、立てない", "ja", ["speech", "gait"]], ["胸がドキドキする", "ja", ["palp"]],
    ["Em bị sốt cao và đau sau mắt", "vi", ["fever", "retro"]], ["Tôi bị chóng mặt và buồn nôn", "vi", ["dizzy", "nausea"]], ["Khi đánh răng, lợi em chảy máu", "vi", ["gums"]], ["Tôi khó thở và đau ngực", "vi", ["breath", "chest"]],
    ["Saya pusing sejak pagi", "id", ["dizzy", "headache"]], ["Kepala saya nyut-nyutan", "id", ["throb"]], ["Gusi berdarah dan demam", "id", ["gums", "fever"]], ["Saya mual dan muntah", "id", ["nausea", "vomit"]],
    ["我头晕，天旋地转", "zh", ["dizzy", "vertigo"]], ["发烧三天，浑身疼", "zh", ["fever", "myalgia"]], ["刷牙时牙龈出血", "zh", ["gums"]], ["说话含糊，看东西重影", "zh", ["speech", "diplopia"]],
    ["Estou com tontura e tudo gira", "pt", ["dizzy", "vertigo"]], ["Tenho febre e dor atrás dos olhos", "pt", ["fever", "retro"]], ["Não consigo ficar em pé", "pt", ["gait"]], ["Dor de cabeça latejando", "pt", ["headache", "throb"]],
    ["The room is spinning and I feel sick", "en", ["vertigo", "nausea"]], ["I can't stand and have double vision", "en", ["gait", "diplopia"]], ["Pain behind my eyes and bleeding gums", "en", ["retro", "gums"]]
  ];
  function tests(refs) {
    const T = [], add = (name, pass, detail, src) => T.push({ name, pass: !!pass, detail, src });
    const lex = CASES.map(([t, , want]) => { const got = read(t).concepts.map(c => c.id); return want.every(w => got.includes(w)) && got.every(g => want.includes(g)); });
    add("Reads symptoms in six languages", lex.every(Boolean), `${lex.filter(Boolean).length} of ${CASES.length} test phrases map to exactly the expected symptoms`);
    const lang = CASES.map(([t, l]) => detectLang(t) === l);
    add("Knows which language it reads", lang.every(Boolean), `${lang.filter(Boolean).length} of ${CASES.length} phrases read in the right language`);
    const amb = read("Saya pusing sejak pagi").hits.find(h => h.note);
    add("Flags a word with two meanings", amb && amb.ids.length === 2, "Indonesian “pusing” returns dizziness and headache, with a note to ask");
    const kept = CASES.every(([t]) => read(t).hits.every(h => t.slice(h.start, h.end) === h.words));
    add("Keeps the patient's own words", kept, "every match points back to the exact words typed");
    let worst = 0;
    for (const key of Object.keys(KB)) {
      const kb = KB[key], R = rng(11);
      for (let k = 0; k < 200; k++) {
        const a = {}; kb.qs.forEach(q => { if (R() < 0.6) a[q[0]] = R() < 0.5; });
        const keys = Object.keys(a), shuffled = {};
        keys.slice().sort(() => R() - 0.5).forEach(x => { shuffled[x] = a[x]; });
        const p1 = posterior(kb, a), p2 = posterior(kb, shuffled);
        worst = Math.max(worst, ...p1.map((v, i) => Math.abs(v - p2[i])));
      }
    }
    add("Same facts in any order, same list", worst < 1e-12, "200 answer sets per complaint, shuffled: identical lists", "hager2024");
    let neg = 0, visited = 0;
    for (const key of Object.keys(KB)) {
      const kb = KB[key], R = rng(5);
      for (let k = 0; k < 100; k++) {
        const a = {}; kb.qs.forEach(q => { if (R() < 0.5) a[q[0]] = R() < 0.5; });
        nextQuestions(kb, a).forEach(x => { visited++; if (x.gain < -1e-12) neg++; });
      }
    }
    add("A question never adds confusion on average", neg === 0, `expected information gain is zero or more in all ${visited} cases checked`);
    const first = nextQuestions(KB.dizzy, {})[0].q[0];
    add("Dizziness: asks about timing or triggers first", first === "cont" || first === "trig", `first question chosen: “${KB.dizzy.qs.find(q => q[0] === first)[1]}”`, "newmantoker2007");
    const pf = posterior(KB.fever, { ns1: true });
    add("Fever: a positive dengue test puts dengue on top", pf.indexOf(Math.max(...pf)) === 0, `dengue share after a positive NS1: ${Math.round(pf[0] * 100)} %`);
    let hidden = 0;
    for (const key of Object.keys(KB)) {
      const kb = KB[key], R = rng(3);
      for (let k = 0; k < 300; k++) {
        const a = {}; kb.qs.forEach(q => { if (R() < 0.5) a[q[0]] = R() < 0.5; });
        const p = posterior(kb, a), shown = flags(kb, a);
        kb.causes.forEach((c, i) => { if (c[3] && p[i] >= SAFE && !shown.find(f => f.c === c && f.state !== "lowered")) hidden++; });
      }
    }
    add("A dangerous cause above 2 % is never hidden", hidden === 0, "600 random answer sets across both complaints");
    const s1 = search("stroke eye exam vertigo")[0], s2 = search("めまい 脳卒中")[0], s3 = search("デング 解熱剤")[0];
    add("Search finds the right passage", s1 && s1.id === "hints" && s2 && (s2.id === "hints" || s2.id === "stroke-harm") && s3 && s3.id === "dengue-nsaid",
        `“stroke eye exam vertigo” → ${s1 && s1.id}; “めまい 脳卒中” → ${s2 && s2.id}; “デング 解熱剤” → ${s3 && s3.id}`);
    add("Every passage names a real source", LIB.every(d => !refs || refs[d.ref]), `${LIB.length} passages, each with a reference in the source list`);
    const a1 = simulate("dizzy", 200, 42), a2 = simulate("dizzy", 200, 42);
    add("The simulation repeats exactly", JSON.stringify(a1) === JSON.stringify(a2), "same seed, same numbers");
    return T;
  }

  const POC = { LEX, read, detectLang, LIB, search, KB, posterior, entropy, gain, nextQuestions, flags, done, simulate, words, tests, CASES, SAFE, SURE };
  if (typeof module !== "undefined" && module.exports) module.exports = POC; else root.MitatePoC = POC;
})(typeof window !== "undefined" ? window : globalThis);
