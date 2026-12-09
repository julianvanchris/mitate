/* Mitate site content shared by the page and the deck: references, the two fictional consultations, the idea bank,
   the competitor matrix. Journal references were checked against Crossref on 30 Nov 2026 (tools/check_refs.py). */
window.MITATE = (function () {
  "use strict";
  // key: [short label for slide footers, full reference, link]
  const REFS = {
    nagoya_kaitai: ["Nagoya University Medical Library", "Nagoya University Medical Library. 1774 Sugita Genpaku, Kaitai Shinsho (New Book of Anatomy). History of medicine archive. Read 30 Nov 2026.", "https://www.med.nagoya-u.ac.jp/medlib/history_en/archive/print/archive50.html"],
    ndl_kaitai: ["National Diet Library", "National Diet Library. Japan–Netherlands exchange: Kaitai Shinsho. Read 30 Nov 2026.", "https://www.ndl.go.jp/nichiran/e/data/R/042/042-001r.html"],
    nasem2015: ["NASEM 2015", "National Academies of Sciences, Engineering, and Medicine (2015). Improving Diagnosis in Health Care. The National Academies Press. doi:10.17226/21794", "https://doi.org/10.17226/21794"],
    singh2013: ["Singh et al. 2013", "Singh H, Giardina TD, Meyer AND, et al. (2013). Types and origins of diagnostic errors in primary care settings. JAMA Internal Medicine 173(6):418–425. doi:10.1001/jamainternmed.2013.2777", "https://doi.org/10.1001/jamainternmed.2013.2777"],
    newmantoker2024: ["Newman-Toker et al. 2024", "Newman-Toker DE, Nassery N, Schaffer AC, et al. (2024). Burden of serious harms from diagnostic error in the USA. BMJ Quality & Safety 33(2):109–120. doi:10.1136/bmjqs-2021-014130", "https://doi.org/10.1136/bmjqs-2021-014130"],
    watari2021: ["Watari 2021", "Watari T (2021). Malpractice claims of internal medicine involving diagnostic and system errors in Japan. Internal Medicine 60(18):2919–2925. doi:10.2169/internalmedicine.6652-20", "https://doi.org/10.2169/internalmedicine.6652-20"],
    mhlw_work: ["MHLW, doctors' work-style reform", "Ministry of Health, Labour and Welfare. 医師の時間外労働規制について: from April 2024, doctors' overtime and holiday work capped at 960 hours a year (level A), 1,860 hours under special levels.", "https://www.mhlw.go.jp/content/11201250/000859949.pdf"],
    isa2026: ["Immigration Services Agency 2026", "Immigration Services Agency of Japan (27 Mar 2026). 令和7年末現在における在留外国人数について: 4,125,395 foreign residents at the end of 2025, a record.", "https://www.moj.go.jp/isa/publications/press/13_00062.html"],
    mhlw_clinics: ["MHLW 2025, survey of medical institutions", "Ministry of Health, Labour and Welfare (2025). 令和6(2024)年医療施設（動態）調査・病院報告の概況: 105,207 general clinics, 94.9 % without beds.", "https://www.mhlw.go.jp/toukei/saikin/hw/iryosd/24/"],
    pmda_genai: ["PMDA 2026, draft review points", "PMDA Office of Review (14 Sep 2026). 生成AIを活用した医療機器の審査ポイント (Draft): review points for medical devices that use generative AI.", "https://www.pmda.go.jp/files/000282779.pdf"],
    mhlw_ai2018: ["MHLW 2018 notice", "MHLW Medical Affairs Division (19 Dec 2018). 医政医発1219第1号: AI programs that support diagnosis and treatment, and Article 17 of the Medical Practitioners' Act. The doctor diagnoses and bears the final responsibility.", "https://www.mhlw.go.jp/content/10601000/000468150.pdf"],
    goh2024: ["Goh et al. 2024", "Goh E, Gallo R, Hom J, et al. (2024). Large language model influence on diagnostic reasoning: a randomized clinical trial. JAMA Network Open 7(10):e2440969. doi:10.1001/jamanetworkopen.2024.40969", "https://doi.org/10.1001/jamanetworkopen.2024.40969"],
    hager2024: ["Hager et al. 2024", "Hager P, Jungmann F, Holland R, et al. (2024). Evaluation and mitigation of the limitations of large language models in clinical decision-making. Nature Medicine 30:2613–2622. doi:10.1038/s41591-024-03097-1", "https://doi.org/10.1038/s41591-024-03097-1"],
    chan2025: ["Chan et al. 2025", "Chan BJ, Chen C-T, Cheng J-H, Huang H-H (2025). Don't do RAG: when cache-augmented generation is all you need for knowledge tasks. Companion Proceedings of the ACM Web Conference 2025, 893–897. doi:10.1145/3701716.3715490", "https://doi.org/10.1145/3701716.3715490"],
    lewis2020: ["Lewis et al. 2020", "Lewis P, Perez E, Piktus A, et al. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks. Advances in Neural Information Processing Systems 33. arXiv:2005.11401", "https://arxiv.org/abs/2005.11401"],
    xiong2024: ["Xiong et al. 2024", "Xiong G, Jin Q, Lu Z, Zhang A (2024). Benchmarking retrieval-augmented generation for medicine. Findings of ACL 2024, 6233–6251. doi:10.18653/v1/2024.findings-acl.372", "https://doi.org/10.18653/v1/2024.findings-acl.372"],
    medgemma: ["Sellergren et al. 2025", "Sellergren A, et al. (2025). MedGemma technical report. arXiv:2507.05201", "https://arxiv.org/abs/2507.05201"],
    llmjp: ["LLM-jp 2024", "LLM-jp (2024). LLM-jp: a cross-organizational project for the research and development of fully open Japanese LLMs. arXiv:2407.03963", "https://arxiv.org/abs/2407.03963"],
    jin2024: ["Jin et al. 2024", "Jin Q, Chen F, Zhou Y, et al. (2024). Hidden flaws behind expert-level accuracy of multimodal GPT-4 vision in medicine. npj Digital Medicine 7:190. doi:10.1038/s41746-024-01185-7", "https://doi.org/10.1038/s41746-024-01185-7"],
    saab2026: ["Saab et al. 2026", "Saab K, et al. (2026). Advancing conversational diagnostic AI with multimodal reasoning. Nature Medicine 32:1726–1736. doi:10.1038/s41591-026-04371-0", "https://doi.org/10.1038/s41591-026-04371-0"],
    tu2025: ["Tu et al. 2025", "Tu T, Schaekermann M, Palepu A, et al. (2025). Towards conversational diagnostic artificial intelligence. Nature 642:442–450. doi:10.1038/s41586-025-08866-7", "https://doi.org/10.1038/s41586-025-08866-7"],
    nori2025: ["Nori et al. 2025", "Nori H, et al. (2025). Sequential diagnosis with language models. arXiv:2506.22405", "https://arxiv.org/abs/2506.22405"],
    dratsch2023: ["Dratsch et al. 2023", "Dratsch T, Chen X, Rezazade Mehrizi M, et al. (2023). Automation bias in mammography: the impact of artificial intelligence BI-RADS suggestions on reader performance. Radiology 307(4):e222176. doi:10.1148/radiol.222176", "https://doi.org/10.1148/radiol.222176"],
    jmedj_ehr: ["Japan Medical Journal, 2026", "Ueno T (2026). 標準型電子カルテ: only the entry version (導入版) is scheduled to spread from fiscal 2027. Japan Medical Journal (jmedj) column. Read 30 Nov 2026.", "https://www.jmedj.co.jp/blogs/product/product_29294"],
    ubie_ai: ["Ubie", "Ubie Inc. ユビーAI問診: AI intake that drafts the record; used in 1,800 medical institutions in all 47 prefectures. Product page, read 30 Nov 2026.", "https://intro.dr-ubie.com/products/ai-interview"],
    openevidence: ["OpenEvidence", "OpenEvidence (11 Nov 2026). Introducing OpenEvidence Access Intelligence. Describes itself as the most popular AI for doctors in the United States.", "https://www.openevidence.com/announcements/introducing-openevidence-access-intelligence-bringing-affordability-and-access-to-the-point-of-care"],
    babylon: ["Fierce Healthcare 2023", "Fierce Healthcare (2023). Babylon closes US business, sells UK business through bankruptcy process.", "https://www.fiercehealthcare.com/digital-health/babylon-closes-us-business-lays-employees-after-mindmaze-take-private-deal-collapses"],
    ppc_appi: ["PPC, privacy law", "Personal Information Protection Commission. Act on the Protection of Personal Information and guidelines: medical history is special care-required personal information (要配慮個人情報). Read 30 Nov 2026.", "https://www.ppc.go.jp/personalinfo/legal/"],
    nedo_nep: ["NEDO 2026, NEP", "NEDO (2026). 2026年度 NEP (NEDO Entrepreneurs Program) 開拓コース 公募: activity fee ¥250,000 a month, up to ¥3 million, about twelve months to 31 March 2027; briefings in January and February 2026. Read 9 Dec 2026.", "https://www.nedo.go.jp/koubo/CA2_100510.html"],
    gtie_gap: ["GTIE 2026, GAP fund", "Greater Tokyo Innovation Ecosystem (2026). GTIE GAPファンド 今後の募集予定 (2026年度以降): entry course up to ¥5 million, for researchers and graduate students of member institutions, TUAT among them; calls in early September (start in January) and early March (start in July). Updated 6 Jul 2026, read 9 Dec 2026.", "https://gtie.jp/news/44958/"],
    ec_trl: ["European Commission 2014, TRL", "European Commission (2014). Horizon 2020 Work Programme 2014–2015, General Annexes, G: Technology readiness levels (TRL). Level 3: experimental proof of concept; level 4: technology validated in the lab; level 7: system prototype demonstration in an operational environment.", "https://ec.europa.eu/research/participants/data/ref/h2020/wp/2014_2015/annexes/h2020-wp1415-annex-g-trl_en.pdf"],
    mhlw_security: ["MHLW security guideline 6.0", "Ministry of Health, Labour and Welfare (2023). 医療情報システムの安全管理に関するガイドライン 第6.0版.", "https://www.mhlw.go.jp/stf/shingi/0000516275_00006.html"],
    mhlw_dengue: ["MHLW, dengue notification", "Ministry of Health, Labour and Welfare. 感染症法に基づく医師の届出: デング熱 (doctors notify immediately). Read 30 Nov 2026.", "https://www.mhlw.go.jp/bunya/kenkou/kekkaku-kansenshou11/01-04-19.html"],
    fda_cds: ["FDA 2026", "US Food and Drug Administration (Jan 2026). Clinical Decision Support Software: guidance for industry and FDA staff.", "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software"],
    eu_aiact: ["EU AI Act", "Regulation (EU) 2024/1689 of the European Parliament and of the Council (Artificial Intelligence Act), Article 6 and Annex I.", "https://eur-lex.europa.eu/eli/reg/2024/1689/oj"],
    newmantoker2007: ["Newman-Toker et al. 2007", "Newman-Toker DE, Cannon LM, Stofferahn ME, et al. (2007). Imprecision in patient reports of dizziness symptom quality: a cross-sectional study conducted in an acute care setting. Mayo Clinic Proceedings 82(11):1329–1340. doi:10.4065/82.11.1329", "https://doi.org/10.4065/82.11.1329"],
    kattah2009: ["Kattah et al. 2009", "Kattah JC, Talkad AV, Wang DZ, Hsieh Y-H, Newman-Toker DE (2009). HINTS to diagnose stroke in the acute vestibular syndrome. Stroke 40(11):3504–3510. doi:10.1161/STROKEAHA.109.551234", "https://doi.org/10.1161/STROKEAHA.109.551234"],
    pmda_label: ["PMDA drug labels", "PMDA prescription drug database (添付文書): amlodipine besilate; dizziness and low blood pressure are listed adverse reactions. Read 30 Nov 2026.", "https://www.pmda.go.jp/PmdaSearch/iyakuSearch/"],
    who2009: ["WHO 2009", "World Health Organization (2009). Dengue: guidelines for diagnosis, treatment, prevention and control. ISBN 9789241547871.", "https://www.who.int/publications/i/item/9789241547871"],
    cdc_dengue: ["CDC, dengue care", "US Centers for Disease Control and Prevention. Clinical care of dengue: avoid aspirin and NSAIDs; acetaminophen for fever; warning signs. Read 30 Nov 2026.", "https://www.cdc.gov/dengue/hcp/clinical-care/"],
    cdc_vietnam: ["CDC Yellow Book, Vietnam", "US Centers for Disease Control and Prevention. Yellow Book, Vietnam: malaria in rural areas of some provinces only. Read 30 Nov 2026.", "https://www.cdc.gov/yellow-book/hcp/asia/vietnam.html"],
    nodoca: ["PMDA review, nodoca", "PMDA. Review report, nodoca (Aillis, Inc.): AI analysis of pharyngeal images and questionnaire as an aid to diagnosing influenza.", "https://www.pmda.go.jp/files/000248783.pdf"],
    lpixel: ["LPIXEL 2020", "ASCII (2020). LPIXEL receives approval for deep-learning medical device software; launches EIRL Chest Nodule.", "https://ascii.jp/elem/000/004/024/4024823/"],
    ada_mdr: ["Ada Health", "Ada Health (Dec 2022). Ada Assess certified as a Class IIa medical device under the EU Medical Device Regulation.", "https://about.ada.com/?p=10932"],
    chatgpt_health: ["OpenAI 2026", "OpenAI (2026). Launching Health in ChatGPT: connect medical records and Apple Health.", "https://openai.com/index/health-in-chatgpt/"],
    glass: ["Glass Health", "Glass Health. AI differential diagnosis and clinical plans for clinicians; developer API. Read 30 Nov 2026.", "https://glass.health"],
    brooke1996: ["Brooke 1996", "Brooke J (1996). SUS: a 'quick and dirty' usability scale. In Jordan PW et al. (eds), Usability Evaluation in Industry, 207–212. Taylor & Francis. doi:10.1201/9781498710411-35", "https://doi.org/10.1201/9781498710411-35"],
    isabel: ["Isabel Healthcare", "Isabel Healthcare. Differential diagnosis generator for clinicians. Read 30 Nov 2026.", "https://www.isabelhealthcare.com"]
  };

  // ---------------------------------------------------------------- the two fictional consultations
  // Patient lines: [text in the patient's language, English gloss]. fx multiplies a cause's weight; weights are illustrative.
  const CASES = {
    sato: {
      chip: "Mr. Sato, 74 · dizzy since morning",
      lang: "日本語 · Japanese",
      thread: [
        ["p", "朝起きたら、天井がグルグル回っていました。吐き気もします。", "When I woke up, the ceiling was spinning round and round. I feel sick, too."],
        ["m", "いつからですか？ 今も続いていますか？", "Since when? Is it still going on?"],
        ["p", "朝6時半ごろからです。今もです。", "Since about 6:30 this morning. It still is."],
        ["m", "お薬手帳があれば、写真を撮ってください。", "If you have your medicine handbook, please take a photo of it."]
      ],
      doc: { kind: "handbook", cap: "His medicine handbook, photographed in the waiting room. Mitate read:",
        read: ["Amlodipine 5 mg once a day: new, dispensed 24 Nov 2026", "Rosuvastatin 2.5 mg once a day: since 2023"] },
      sumJa: "74歳男性。本日起床時からの持続するめまい（本人の表現：「グルグル」）と嘔気。6日前に降圧薬（アムロジピン）を新規開始。",
      sumEn: "74-year-old man. Dizziness since waking today, continuous; his word: “guru-guru” (spinning). Nausea. Started a blood-pressure medicine (amlodipine) six days ago.",
      dx: [
        { id: "bppv", n: "Positional vertigo of the inner ear (BPPV)", ja: "良性発作性頭位めまい症", w: 30, ev: ["q_quality"] },
        { id: "vn", n: "Inflammation of the balance nerve", ja: "前庭神経炎", w: 22, ev: ["q_hints"] },
        { id: "ortho", n: "Low blood pressure from the new medicine", ja: "降圧薬による低血圧", w: 18, ev: ["q_label"] },
        { id: "stroke", n: "Stroke in the back of the brain", ja: "後方循環系の脳梗塞", w: 14, mnm: true, ev: ["q_hints", "q_burden"] },
        { id: "arr", n: "Heart rhythm problem", ja: "不整脈", w: 8, mnm: true, ev: [] },
        { id: "hypo", n: "Low blood sugar", ja: "低血糖", w: 8, ev: [] }
      ],
      flags: {
        stroke: { open: ["Stroke", "can hide as dizziness. Ask about standing, walking, speech and vision before reassuring."], up: ["Stroke", "cannot be ruled out: he cannot stand. Act now."] },
        arr: { open: ["Heart rhythm", "Ask about palpitations, chest pain and fainting."], down: ["Heart rhythm", "less likely: no palpitations, chest pain or fainting."] }
      },
      ev0: ["q_quality", "q_label"],
      log0: ["Listened: four messages in Japanese; kept his word グルグル", "Read: medicine handbook photo; two medicines, one new", "Recalled: dizziness protocol (cached), amlodipine label (retrieved)", "Reasoned: six possibilities, two must not be missed", "Checked: every line has a source; nothing left the clinic"],
      ask: [
        { id: "timing", key: true, qt: "頭を動かした時だけ起きて、1分以内に治まりますか？", q: "Does it come only when you move your head, and stop within a minute?", why: "Timing and triggers separate inner-ear causes from stroke better than the word for the feeling.",
          a: ["いいえ。じっと寝ていても、朝からずっと回っています。", "No. Even lying still, it has been spinning all morning."], fx: { bppv: 0.12, vn: 1.7, stroke: 1.7, ortho: 0.6 }, ev: ["q_quality"],
          log: "Timing: continuous since 06:30, not triggered by movement" },
        { id: "neuro", key: true, qt: "一人で立ったり歩いたりできますか？ 物が二重に見える、ろれつが回らない、しびれや力が入らないことはありますか？", q: "Can you stand and walk on your own? Any double vision, slurred speech, numbness or weakness?", why: "Being unable to stand points away from the inner ear.",
          a: ["壁につかまらないと立てません。ろれつは大丈夫です。", "I can't stand without holding the wall. My speech is fine."], fx: { stroke: 2.6, vn: 0.85 }, raise: "stroke", ev: ["q_hints", "q_burden"],
          log: "Cannot stand without support: must-not-miss flag raised for stroke" },
        { id: "posture", qt: "立ち上がった時だけ悪くなりますか？ 新しい血圧の薬を飲み始めてからですか？", q: "Is it worse only when you stand up, or did it start with the new blood-pressure pill?", why: "Checks the new medicine as a cause.",
          a: ["立った時だけではなく、横になっていても同じです。", "Not only when I stand. It's the same lying down."], fx: { ortho: 0.25 }, ev: ["q_label"],
          log: "Same lying down: the new medicine is a less likely cause" },
        { id: "heart", qt: "胸の痛み、動悸、気を失ったことはありますか？", q: "Any chest pain, racing heartbeat or fainting?", why: "Rules a heart rhythm problem in or out.",
          a: ["胸の痛みも動悸もありません。気を失ってもいません。", "No chest pain, no palpitations. I haven't fainted."], fx: { arr: 0.35 }, lower: "arr",
          log: "No heart symptoms: heart rhythm problem less likely" },
        { id: "glucose", test: true, q: "Finger-prick glucose, by the nurse", why: "Quick, and it rules low blood sugar in or out.",
          a: ["血糖 112 mg/dL", "Glucose 112 mg/dL, normal"], fx: { hypo: 0.05 }, log: "Glucose normal: low blood sugar ruled out" }
      ],
      plan: {
        lead: "Treat as a possible stroke until shown otherwise: continuous vertigo, a vascular risk factor, and he cannot stand.",
        steps: ["If you are trained in the three-step eye exam (HINTS), do it now; early scans can miss these strokes.", "Arrange urgent transfer to a hospital that treats stroke.", "Keep the patient lying down and nil by mouth until assessed."],
        cites: ["kattah2009", "newmantoker2024"],
        note: "S: 本日06:30起床時から持続性回転性めまい、嘔気。体動で誘発されない。\nO: 支えなしで立位保持困難。構音障害なし。血糖112。\nA: 急性前庭症候群。後方循環系脳梗塞を除外できず。\nP: 脳卒中対応病院へ救急搬送を依頼。",
        msg: ["佐藤さん、先生の判断で、今から脳の検査ができる病院へ行きます。救急車を呼びました。", "Mr. Sato, the doctor has decided you should go now to a hospital that can check your brain. An ambulance is on its way."]
      }
    },
    linh: {
      chip: "Linh, 24 · fever after a trip home",
      lang: "Tiếng Việt · Vietnamese",
      thread: [
        ["p", "Em bị sốt cao ba ngày nay, đau đầu, đau sau mắt và đau cơ.", "I've had a high fever for three days, a headache, pain behind my eyes and aching muscles."],
        ["m", "Gần đây bạn có đi nước ngoài không?", "Have you travelled abroad recently?"],
        ["p", "Em mới từ Việt Nam về Nhật được năm ngày.", "I came back to Japan from Vietnam five days ago."],
        ["m", "Nếu có thẻ lên máy bay, hãy chụp ảnh giúp mình.", "If you have your boarding pass, please take a photo of it."]
      ],
      doc: { kind: "pass", cap: "Her boarding pass, from her phone. Mitate read:",
        read: ["Hanoi to Tokyo Haneda, 25 Nov 2026: five days ago", "Fever began two days after landing: the infection was likely caught in Vietnam"] },
      sumJa: "24歳女性、留学生。ベトナム（ハノイ）から5日前に帰国。3日前からの高熱、頭痛、眼窩後部痛、筋肉痛。",
      sumEn: "24-year-old woman, international student. Back from Hanoi five days ago. High fever for three days, headache, pain behind the eyes, muscle aches.",
      dx: [
        { id: "flu", n: "Influenza or COVID-19", ja: "インフルエンザ／COVID-19", w: 30, ev: [] },
        { id: "dengue", n: "Dengue fever", ja: "デング熱", w: 28, ev: ["q_ws"] },
        { id: "viral", n: "Another viral fever", ja: "その他のウイルス感染症", w: 18, ev: [] },
        { id: "typhoid", n: "Typhoid fever", ja: "腸チフス", w: 10, ev: [] },
        { id: "malaria", n: "Malaria", ja: "マラリア", w: 8, mnm: true, ev: ["q_vn"] },
        { id: "mening", n: "Bacterial meningitis", ja: "細菌性髄膜炎", w: 6, mnm: true, ev: [] }
      ],
      flags: {
        malaria: { open: ["Malaria", "depends on exactly where she stayed. Ask before ruling it out."], down: ["Malaria", "less likely: city of Hanoi only. Test if any doubt remains."] },
        mening: { open: ["Meningitis", "Ask about a stiff neck, confusion and a rash that does not fade."], down: ["Meningitis", "less likely: no stiff neck or confusion."] },
        dengue: { up: ["Dengue warning sign", "bleeding gums. Monitor closely; consider hospital care."] }
      },
      ev0: ["q_notify"],
      log0: ["Listened: four messages in Vietnamese, translated to Japanese", "Read: boarding pass photo; travel dates", "Recalled: fever-after-travel protocol, notifiable diseases (cached)", "Reasoned: six possibilities, two must not be missed", "Checked: every line has a source; nothing left the clinic"],
      ask: [
        { id: "where", qt: "Bạn đã ở đâu? Có ngủ đêm trong rừng hay ở nông thôn không?", q: "Where exactly did you stay? Any nights in forests or the countryside?", why: "Malaria risk in Vietnam depends on the place.",
          a: ["Em chỉ ở nhà bố mẹ ở Hà Nội, không đi rừng hay về quê.", "Only at my parents' home in Hanoi. No forests, no countryside."], fx: { malaria: 0.2, dengue: 1.1 }, lower: "malaria", ev: ["q_vn"],
          log: "City of Hanoi only: malaria much less likely; test if any doubt remains" },
        { id: "neck", qt: "Bạn có bị cứng cổ, lú lẫn, hay phát ban mà ấn vào không mất màu không?", q: "Any stiff neck, confusion, or a rash that does not fade when pressed?", why: "Screens for meningitis.",
          a: ["Cổ em không cứng. Từ hôm qua trên tay em có mấy chấm đỏ nhỏ.", "My neck isn't stiff. Since yesterday there are small red spots on my arms."], fx: { mening: 0.25, dengue: 1.6 }, lower: "mening",
          log: "No stiff neck; small red spots on the arms since yesterday" },
        { id: "bleed", key: true, qt: "Bạn có bị chảy máu chân răng hay chảy máu mũi, đau bụng hay nôn không?", q: "Any bleeding gums or nose, belly pain or vomiting?", why: "These are dengue warning signs.",
          a: ["Khi đánh răng, lợi em chảy máu một chút.", "My gums bled a little when I brushed my teeth."], fx: { dengue: 1.9 }, raise: "dengue", ev: ["q_ws", "q_nsaid"],
          log: "Bleeding gums: a dengue warning sign; flag raised" },
        { id: "cough", qt: "Bạn có ho, đau họng, hay có ai xung quanh bị ốm không?", q: "Cough, sore throat, or anyone sick around you?", why: "Points to influenza or COVID-19.",
          a: ["Em không ho, không đau họng.", "No cough, no sore throat."], fx: { flu: 0.35 }, log: "No cough or sore throat: influenza and COVID-19 less likely" },
        { id: "ns1", key: true, test: true, q: "Rapid dengue test (NS1) and blood count, at the clinic", why: "Confirms dengue and checks platelets.",
          a: ["NS1 陽性 · 血小板 低下", "NS1 positive · platelets low"], fx: { dengue: 3, flu: 0.3, typhoid: 0.4, viral: 0.4 }, raise: "dengue", ev: ["q_notify"],
          log: "NS1 positive, platelets low: dengue likely" }
      ],
      plan: {
        lead: "Likely dengue fever with a warning sign: bleeding gums.",
        steps: ["Check platelets and haematocrit; refer to hospital for monitoring today.", "Paracetamol for fever. No aspirin or ibuprofen.", "Notify the health centre at once when confirmed."],
        cites: ["who2009", "cdc_dengue", "mhlw_dengue"],
        note: "S: ベトナム（ハノイ）から5日前帰国。3日前から発熱、頭痛、眼窩後部痛、筋肉痛。歯肉出血あり。\nO: 項部硬直なし。上肢に点状出血。NS1陽性、血小板低下。\nA: デング熱（警告徴候あり）。\nP: 病院紹介。アセトアミノフェン使用、NSAIDs回避。保健所へ直ちに届出。",
        msg: ["Linh ơi, bác sĩ nghĩ em có thể bị sốt xuất huyết. Em hãy uống paracetamol, không uống ibuprofen hay aspirin, và đến bệnh viện hôm nay để theo dõi.", "Linh, the doctor thinks you may have dengue. Take paracetamol, not ibuprofen or aspirin, and go to the hospital today to be checked."]
      }
    }
  };
  // evidence passages; kind: cached (in every visit's memory) or retrieved (searched for this question)
  const EVIDENCE = {
    q_quality: ["newmantoker2007", "cached", "Patients describe the same dizziness differently from one question to the next. Ask about timing and triggers rather than the type of feeling."],
    q_hints: ["kattah2009", "cached", "In continuous vertigo, a three-step bedside eye exam (HINTS) found stroke more often than early MRI in the original study."],
    q_burden: ["newmantoker2024", "retrieved", "Stroke is the leading cause of serious harm from missed diagnoses in the United States."],
    q_label: ["pmda_label", "retrieved", "Amlodipine label: dizziness and low blood pressure are listed adverse reactions."],
    q_ws: ["cdc_dengue", "cached", "Warning signs: belly pain, persistent vomiting, mucosal bleeding, lethargy. Patients with warning signs need close monitoring, often in hospital."],
    q_nsaid: ["cdc_dengue", "retrieved", "Avoid aspirin and NSAIDs such as ibuprofen. Use paracetamol (acetaminophen) for fever."],
    q_vn: ["cdc_vietnam", "retrieved", "Vietnam: malaria in rural areas of some provinces only; none listed for the Red River Delta, where Hanoi lies."],
    q_notify: ["mhlw_dengue", "cached", "Dengue is notifiable: once confirmed, the doctor reports to the health centre at once."]
  };

  // ---------------------------------------------------------------- the idea bank (moment, title, line, new technology?, value 1-5, effort 1-5, pick)
  const MOMENTS = { before: "Before the visit", room: "In the room", after: "After the visit", behind: "Behind the scenes" };
  const IDEAS = [
    ["before", "Intake in the patient's language", "Adaptive questions on the phone, in any language, before the visit", 1, 5, 3, 1],
    ["before", "Voice intake for older patients", "Speak instead of typing; the clinic's tablet listens", 1, 4, 3, 0],
    ["before", "Read the medicine handbook", "A photo of お薬手帳 becomes a medicine list with new drugs marked", 1, 4, 2, 1],
    ["before", "Pain picture cards", "Point at where it hurts and how it feels; printed, any language", 0, 3, 1, 0],
    ["before", "Clinic finder by language", "Which clinic nearby speaks your language and treats this", 0, 3, 2, 0],
    ["before", "Night help for phone nurses", "Support for the #7119 emergency advice line", 1, 4, 4, 0],
    ["room", "Possibilities with sources", "A ranked list where every line opens its evidence", 1, 5, 4, 1],
    ["room", "The next best question", "The one question whose answer would change the plan most", 1, 5, 4, 1],
    ["room", "Must-not-miss safety net", "Dangerous causes stay visible until ruled out", 1, 5, 3, 1],
    ["room", "Doctor-first mode", "Write your impression before you see the machine's list", 0, 4, 1, 1],
    ["room", "Live interpretation", "Speech translation during the consultation", 1, 4, 3, 0],
    ["room", "Note drafted from the conversation", "An ambient scribe writes the record in Japanese", 1, 4, 3, 0],
    ["room", "Bedside exam guide", "Short videos for exams like HINTS, on the doctor's screen", 0, 3, 2, 0],
    ["after", "Safety-net message", "“Come back if…” in the patient's language, from the doctor's plan", 1, 4, 2, 1],
    ["after", "48-hour check-in", "A short message two days later; worse answers alert the clinic", 1, 4, 2, 0],
    ["after", "Outcome feedback", "What it turned out to be, to tune the clinic's calibration", 0, 4, 4, 0],
    ["after", "Referral letter drafted", "A Japanese letter for the hospital, with the findings and codes", 1, 3, 2, 0],
    ["behind", "Model inside the clinic", "A small computer in the clinic; data never leaves", 1, 4, 3, 1],
    ["behind", "Clinic protocol cache", "The clinic's own rules loaded into the model's memory", 1, 4, 2, 1],
    ["behind", "Package-insert search", "Every Japanese drug label, searchable with the passage shown", 1, 3, 2, 0],
    ["behind", "What we nearly missed", "A monthly report of red flags caught and questions that changed plans", 0, 3, 2, 0],
    ["behind", "Learning across clinics", "Models improve without patient data leaving any clinic", 1, 3, 5, 0],
    ["behind", "Fictional patients for training", "AI actors for junior doctors to practise history-taking", 1, 2, 3, 0],
    ["behind", "Diagnostic time-out card", "A printed checklist: what else could this be?", 0, 3, 1, 0]
  ];
  // the eight strongest, scored on desirability, feasibility, viability (team's judgement, 30 Nov 2026)
  const SCORES = [[0, 5, 4, 4], [6, 5, 3, 4], [7, 5, 3, 4], [8, 5, 4, 3], [2, 4, 4, 4], [13, 4, 4, 3], [9, 4, 5, 2], [17, 4, 3, 4]];

  // ---------------------------------------------------------------- competitors (1 yes, .5 partly, 0 not found)
  const CRIT = ["Built for the doctor", "Japanese practice", "Patient's own language", "Reads photos and documents", "Shows its evidence", "Next best question", "Approved as a device"];
  const COMP = [
    { n: "Ubie", w: "AI intake and symptom checker · Japan", v: [0.5, 1, 0, 0, 0, 1, 0], st: "Intake in 1,800 institutions", ref: "ubie_ai", x: 0.42, y: 0.42, jp: 1 },
    { n: "nodoca", w: "Aillis · throat camera for influenza · Japan", v: [1, 1, 0, 1, 0, 0, 1], st: "Approved and reimbursed", ref: "nodoca", x: 0.9, y: 0.1, jp: 1 },
    { n: "EIRL", w: "LPIXEL · imaging AI · Japan", v: [1, 1, 0, 1, 0, 0, 1], st: "Approved imaging software", ref: "lpixel", x: 0.95, y: 0.18, jp: 1 },
    { n: "OpenEvidence", w: "Evidence search for clinicians · US", v: [1, 0, 0, 0, 1, 0, 0], st: "Widely used by US doctors", ref: "openevidence", x: 0.88, y: 0.46 },
    { n: "Glass Health", w: "AI differentials and plans · US", v: [1, 0, 0, 0, 0.5, 0, 0], st: "Product and API", ref: "glass", x: 0.84, y: 0.62 },
    { n: "Isabel", w: "Differential generator · UK", v: [1, 0, 0, 0, 0.5, 0, 0], st: "Long-running clinical tool", ref: "isabel", x: 0.78, y: 0.52 },
    { n: "Ada", w: "Symptom assessment · Germany", v: [0, 0, 0.5, 0, 0, 1, 1], st: "Class IIa in the EU", ref: "ada_mdr", x: 0.15, y: 0.55 },
    { n: "Health in ChatGPT", w: "OpenAI · consumer · US first", v: [0, 0, 1, 1, 0.5, 0.5, 0], st: "Consumer feature", ref: "chatgpt_health", x: 0.08, y: 0.74 },
    { n: "AMIE", w: "Google · research system", v: [0.5, 0, 0, 1, 0, 1, 0], st: "Research, not a product", ref: "saab2026", x: 0.38, y: 0.9, res: 1 },
    { n: "MAI-DxO", w: "Microsoft · research system", v: [1, 0, 0, 0, 0, 1, 0], st: "Research, not a product", ref: "nori2025", x: 0.66, y: 0.84, res: 1 },
    { n: "Mitate", w: "Our concept · Japan", v: [1, 1, 1, 1, 1, 1, 0], st: "Concept; approval planned", us: 1, x: 0.74, y: 0.93, jp: 1 }
  ];

  return { REFS, CASES, EVIDENCE, MOMENTS, IDEAS, SCORES, CRIT, COMP };
})();
