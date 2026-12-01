---
name: web-read-aloud
description: Adds a read-aloud player to a web app or PWA using the device's own voices (Web Speech API, speechSynthesis) - no server, no audio files, works offline. A Listen button in a bottom player bar reads the current page sentence by sentence, highlights the paragraph being read, pauses and resumes on the same sentence, starts from what is on screen, jumps to a tapped paragraph, picks the right voice per language (Mandarin not Cantonese, Malaysian before Indonesian, female preferred), and speaks formulas, units and symbols as words. Use whenever the user wants text-to-speech, read aloud, listen mode, a voice reader, audio for lessons, or accessibility for low-literacy readers in a web page - in any language, especially multilingual apps (English, Chinese, Malay and others).
---

# Web read-aloud player

A read-aloud feature built and field-tested in a trilingual (English / Chinese / Malay),
phone-first, offline teaching app for farmers. It uses only the browser's
`speechSynthesis`, so it costs nothing, needs no network, and speaks in whatever
voices the phone already has.

Files in this skill:

- `assets/read-aloud.js` — the drop-in module (`ReadAloud(config)`), plain ES2017.
- `assets/demo.html` — a working two-language page with the player bar, styles and config.
- `assets/read-aloud-test.js` — Playwright tests with a fake speech engine (no sound needed).
- `references/pitfalls.md` — every bug hit while building it, and the fix. Read before changing behaviour.

## How it behaves (the user-facing contract)

1. **A player button, not a page button.** Listen sits in the fixed bottom bar between
   Back and Next, like a music player, so it never needs scrolling back to. When Listen
   is offered it is the large middle (primary) button; when it is not, Next is.
2. **One button, three states:** idle (speaker icon, "Read this page aloud") → playing
   (pause icon, "Pause reading") → paused (play icon, "Resume reading"). The aria-label
   and title change with it, in the current language.
3. **Hidden when it cannot work well:** no `speechSynthesis`, no voice for the current
   language, or a page not meant to be read (glossary, source lists). Never read one
   language with another language's voice.
4. **Sentence by sentence,** with the paragraph being read highlighted (`.reading`)
   and kept in view.
5. **Follows the reader:** starts at the first paragraph on screen (not the top);
   tapping a paragraph while reading or paused jumps there; resuming after scrolling
   away carries on from the screen; resuming in place repeats the interrupted
   sentence. For 4 seconds after the reader scrolls, it does not auto-scroll.
6. **Stops** when the reader moves to another page or changes language.
7. **Speaks symbols as words** in each language (CO₂ → "carbon dioxide" / "二氧化碳"
   / "karbon dioksida"; °C, units, arrows, ranges, whole equations). Citation numbers
   and drawings are never read; decimals (0.04) are not split as sentence ends.

## Steps to add it to an app

1. **Read the app first:** how pages/views are shown (hash routes, hidden sections),
   how the current language is stored, what sticky header/bottom bar exist, where
   citation markers or footnotes live, and the minimum browsers it must support.
2. **Copy `assets/read-aloud.js`** in (or paste it into a single-file app). Match the
   host's style if it differs, but keep the logic.
3. **Add the button** to the bottom bar with the three icons (`.i-say`, `.i-pause`,
   `.i-play`) and `hidden data-state="idle"`, plus the CSS from `assets/demo.html`
   (`.reading`, the state-to-icon rules, the `primary` size, and the print rule that
   removes the highlight). If the app has no bottom bar, add one; a fixed bar with
   `env(safe-area-inset-bottom)` padding.
4. **Configure** `ReadAloud({...})` (see the header of `read-aloud.js`):
   - `getKey` / `getRoot` — identify and return the page being read.
   - `canRead` — which pages offer Listen.
   - `labels(lang)` — the three button labels, translated.
   - `say` — per-language `[regex, words]` lists. Build these by scanning the app's text
     for symbols, subscripts, units, arrows, ranges and equations; put whole equations
     before their parts and the singular ("1 °C") before the plural. Have a speaker of
     each language check the wording.
   - `read` / `skip` / `drop` — what counts as reading text, what is never read
     (controls, svg, closed `<details>`, tables, eyebrow labels, quiz questions you do not
     want read), and what is stripped (citation markers). If some buttons *should* be read
     (quiz options), tag them and exclude them from `skip`.
   - `voicePref` — add other languages as ordered BCP-47 prefixes, most wanted first.
   - `topBar` / `bottomBar` — so "on screen" means the area between them.
   - `onShow` — swap the primary style between Listen and Next.
5. **Wire page and language changes:** call `ra.refresh()` after every route change
   and `ra.stop()` then `ra.refresh()` after a language change.
6. **Test** with `assets/read-aloud-test.js`, adapted to the app's ids and hashes, in
   every language the app has. Then test on real phones (below).
7. **Tell the user** what voices their readers will hear: it depends on each phone.
   Android often names voices vaguely, so the phone's own default is used; iPhones and
   Windows have named voices, so a female voice can be preferred.

## Real-device checks (cannot be automated)

- An older iPhone (iOS 15/16): the page loads (no lookbehind) and the first sentence
  speaks on the first tap.
- A low-end Android phone: voices may appear only after a few seconds; the button
  must appear then.
- Chinese text with the Mandarin voice; check that no Cantonese voice was picked.
- Malay with only an Indonesian voice installed: acceptable, but say so to the user.
- Turn on reduce motion: scrolling to the paragraph is instant, not smooth.

## Adapting

- **Speed:** `rate` (default 0.95, slightly slow for learners).
- **More languages:** add to `voicePref`, `say`, `labels`, and the female/male name
  lists if you know the platform voice names.
- **Whole-site reading** (not page by page): make `getKey` constant and `getRoot` the
  main element.
- Keep the gender preference honest: it only reorders voices by known names; it cannot
  detect gender, and unknown voices stay in the middle.
