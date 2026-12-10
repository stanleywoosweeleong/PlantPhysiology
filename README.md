# Plant Physiology

An interactive, phone-first app that teaches farmers the basics of plant science. The topics follow chapter 1 (Sains Tumbuhan) of the Malaysian KSSM Pertanian Tingkatan 5 syllabus: plant parts and monocots versus dicots, photosynthesis, respiration, water uptake and transpiration, translocation, plus nutrients, hormones and stress.

Each lesson has an animated picture you can play with, a mission that earns a star, practical farm advice, and numbered citations to published research. It follows the device's light or dark setting and has a toggle in the header.

It is available in English, Chinese (Simplified) and Bahasa Melayu, switchable from the header. The reference list stays in the language of publication.

- `index.html` is the standalone app. Open it in any browser, or serve it with GitHub Pages.
- `src/template.html` holds the markup and styles, `src/app.js` the logic, and `src/i18n/en.json`, `zh.json` and `ms.json` the text for each language.
- After editing any of them, run `python3 build.py`. It checks that every language pack has the same structure as English, then regenerates `src/app.html` and `index.html`.

- `research/citation-check/` holds the record of the citation check: for each cited claim, the verdict, a short supporting quote and where in the source it was found, plus which sources could be read in full, in part, or not at all.
- `tools_apply_patch.py` applies a small set of text changes to one language pack.

Facts, equations and parameter values are credited to their sources in the app's Sources tab (DOIs checked against Crossref).

## Installing and offline use

The app is a Progressive Web App (PWA). Open it once on a phone, with internet, and it is saved for offline use.

- **Android (Chrome):** the start page shows an "Install app" button, or use the browser menu, "Add to Home screen".
- **iPhone / iPad (Safari):** tap Share, then "Add to Home Screen". The start page shows this hint in the reader's language.
- **First launch:** a screen asks the reader to choose English, 中文 or Bahasa Melayu. The choice is remembered; it can be changed later from the header.
- **Offline:** every lesson, picture, tool, the quiz and the sources work without internet. Only the web fonts need a connection; offline the phone's own fonts are used.
- **Updates:** the saved copy opens instantly. When a newer version has been published, a "A new version is ready" bar appears with a Refresh button. If it is dismissed, the new version shows on the next launch.

## Publishing a change

1. Edit `src/template.html`, `src/app.js` or a language pack in `src/i18n/`.
2. Run `python3 build.py`.
3. Commit and push to `main`. GitHub Pages publishes in a minute or two.

There is no version number to change. The service worker (`sw.js`) compares the published `index.html` with the saved copy and offers the update by itself.

Browser tests (need Node and Playwright with Chromium): `node tests/update-test.js .` checks updating and offline loading; `node tests/pwa-test.js . /tmp` checks the language picker, installability and offline use. `node tests/app-test.js` checks every page in all three languages (no sideways scrolling, every citation resolves, no errors) and the main tools: glossary and its lesson links, germination simulator and seed test, flower-to-fruit pause, plant explorer order, investigations, sharing and quiz migration. `npm install --no-save axe-core && node tests/a11y-test.js` runs the axe-core accessibility audit on every page in all three languages, in light and dark mode. Run all four before pushing.

## Translation review

`docs/review/ms-translation-checklist.md` is a checklist for a native Malay speaker. It lists every piece of text in the app with the English beside it, starting with the key terms to decide and the safety-relevant advice. Regenerate it after the text changes with `python3 tools/review_checklist.py ms` (the same tool works for `zh`).

## For teachers

`docs/teacher-guide.md` maps the KSSM Pertanian Form 5 chapter 1 topics to the app, summarises each lesson and investigation, and gives the quiz answer key. Regenerate it after content changes with `python3 tools/teacher_guide.py`. Translation review checklists for Malay and Chinese are in `docs/review/` (`python3 tools/review_checklist.py ms` or `zh`).

## Reusable skill: read aloud

The read-aloud player is written up as a reusable skill in `skills/web-read-aloud/`
(guide, drop-in module, demo page, tests and a list of every pitfall met while building it).
`skills/web-read-aloud.skill` is the same folder packaged for upload as a Claude skill.
Run its tests with `node skills/web-read-aloud/assets/read-aloud-test.js`.

## Reusable skill: share box

Every app's standard share box (QR code, link, WhatsApp, Copy, and the "More apps: Woo Brothers ·
woobrothers.my" link that sends visitors and search ranking to woobrothers.my) is written up in
`skills/app-share-box/` (rules, QR script, demo page, checker and pitfalls).
`skills/app-share-box.skill` is the same folder packaged for upload as a Claude skill.
Check an app with `node skills/app-share-box/assets/share-box-test.js <url-or-file>`.

## Fonts and version

The live site uses its own copies of Fredoka and Source Sans 3 in `fonts/` (SIL Open Font License, see the `OFL-*.txt` files there), cached for offline use. `build.py` stamps a short content id and the date the content last changed into the app (`src/build-stamp.json`); the Sources page shows them.

## Sharing an address with other apps
This app lives on stanleywoosweeleong.github.io beside other apps (Soil Recovery, Wood Vinegar). To keep their icons and files apart: the manifest has its own `"id": "/PlantPhysiology/"`, icon files carry the app's name (`icons/plant-physiology-*.png`), and the service worker handles only requests inside `/PlantPhysiology/` and reads only its own cache (`crop-physiology-shell`).
