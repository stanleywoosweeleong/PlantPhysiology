# Crop Physiology

An interactive, phone-first app that teaches farmers the basics of plant science. The topics follow chapter 1 (Sains Tumbuhan) of the Malaysian KSSM Pertanian Tingkatan 5 syllabus: plant parts and monocots versus dicots, photosynthesis, respiration, water uptake and transpiration, translocation, plus nutrients, hormones and stress.

Each lesson has an animated picture you can play with, a mission that earns a star, practical farm advice, and numbered citations to published research. It follows the device's light or dark setting and has a toggle in the header.

It is available in English, Chinese (Simplified) and Bahasa Melayu, switchable from the header. The reference list stays in the language of publication.

- `index.html` is the standalone app. Open it in any browser, or serve it with GitHub Pages.
- `src/template.html` holds the markup and styles, `src/app.js` the logic, and `src/i18n/en.json`, `zh.json` and `ms.json` the text for each language.
- After editing any of them, run `python3 build.py`. It checks that every language pack has the same structure as English, then regenerates `src/app.html` and `index.html`.

- `research/citation-check/` holds the record of the citation check: for each cited claim, the verdict, a short supporting quote and where in the source it was found, plus which sources could be read in full, in part, or not at all.
- `tools_apply_patch.py` applies a small set of text changes to one language pack.

Facts, equations and parameter values are credited to their sources in the app's Sources tab (DOIs checked against Crossref).
