# Mitate 見立て

A second look for clinic doctors in Japan: it listens to the patient in their own language, reads what they bring, and shows
the doctor what it could be, what must not be missed, the next question to ask and the evidence for each line. The doctor decides.

Team pitch site for Entrepreneurship Advanced 2026, Tokyo University of Agriculture and Technology: design thinking
(empathize, define, ideate, prototype, test), a scripted consultation with fictional patients, a working proof of concept
(multilingual symptom reader, BM25 evidence search with a cached clinic pack, next-best-question by information gain,
a simulation and twelve live checks), competitors, limits, business model, roadmap, a 20-slide pitch deck and the research-business plan as a deck for Day 4
(the course's ten sections in fifteen slides after a cover and contents: the course's limit). Both decks morph between slides (View Transitions; PowerPoint's
Morph in the .pptx) and lean toward the pointer in 3D.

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
python plan/plan_numbers.py     # every plan number with asserts: plan/numbers.tex and site/plannum.js (the plan deck)
python tools/export_deck.py     # static/Mitate_Pitch.pdf and .pptx (headless Chrome; pptxgenjs on NODE_PATH)
python tools/export_deck.py plan   # static/Mitate_Business_Plan_Deck.pdf and .pptx
python tools/qa_deck.py plan [office]   # layout check of a deck: overlaps, overflow, wording; office = the PowerPoint fonts
python tools/check_layout.py plan      # the .pptx in PowerPoint (COM): colliding lines, overflow, Morph, and each slide against the browser's render
```

Pictures: plates from Kaitai Shinsho (1774), public domain, via Wikimedia Commons (`tools/prep_images.py`).
