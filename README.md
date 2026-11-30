# Mitate 見立て

A second look for clinic doctors in Japan: it listens to the patient in their own language, reads what they bring, and shows
the doctor what it could be, what must not be missed, the next question to ask and the evidence for each line. The doctor decides.

Team pitch site for Entrepreneurship Advanced 2026, Tokyo University of Agriculture and Technology: design thinking
(empathize, define, ideate, prototype, test), a scripted consultation with fictional patients, a working proof of concept
(multilingual symptom reader, BM25 evidence search with a cached clinic pack, next-best-question by information gain,
a simulation and twelve live checks), competitors, limits, business model, roadmap and a 19-slide pitch deck.

Fictional patients only. Illustrative weights, not clinical likelihood ratios. Not medical advice.

## Run

```
pip install -r requirements.txt
streamlit run app.py
```

## Build and check

```
python build.py                 # one self-contained page: Evan) 113026_Mitate_Site.html and dist/mitate_artifact.html
python tools/check_site.py      # references, deck wording, scripts parse
python tools/check_refs.py      # every DOI against Crossref
node tools/test_poc.js          # the proof of concept's checks and simulation
python tools/export_deck.py     # static/Mitate_Pitch.pdf and .pptx (headless Chrome; pptxgenjs on NODE_PATH)
```

Pictures: plates from Kaitai Shinsho (1774), public domain, via Wikimedia Commons (`tools/prep_images.py`).
