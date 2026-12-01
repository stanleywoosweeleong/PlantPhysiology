# Read-aloud pitfalls and fixes

Every problem below was hit in a real app (Plant Physiology, en/zh/ms) and fixed.
Keep these fixes when changing the module.

## Browser and engine quirks

| Problem | Cause | Fix |
|---|---|---|
| Whole app blank on iOS 15/16 | Regex lookbehind `(?<=…)` / `(?<!…)` is a syntax error before Safari 16.4 | Never use lookbehind; split sentences with a marker character (`\u0001`) instead. A test forbids lookbehind. |
| First tap does nothing on iPhone | iOS allows speech only when it starts inside a user gesture | Call `speechSynthesis.speak()` synchronously in the click handler for the first sentence. |
| Reading stops after a sentence in Chrome | Chrome can garbage-collect an utterance with no references, so `onend` never fires | Keep a reference (`st.u = u`). |
| Reading stalls after an error | Some sentences fail (`onerror`) | Treat `onerror` like `onend`: move to the next sentence. |
| Sentence after pause/jump is dropped | Speaking straight after `cancel()` is ignored by some engines | If `speaking` or `pending`, wait ~120 ms before `speak()`. |
| Old sentence's `onend` advances the new reading | Callbacks from cancelled utterances still arrive | A token (`tok`) bumped on every start/stop; stale callbacks compare and return. |
| Button never appears on some phones | Voices load late; older iPhones only fire `onvoiceschanged` (no `addEventListener`) | Listen both ways and also re-check after 1 s and 3 s. |

## Voices

| Problem | Fix |
|---|---|
| Chinese read wrongly | A `zh-HK` (Cantonese) voice was picked; it reads characters differently. Prefer `zh-CN`, `cmn-*`, `zh-SG`, `zh-TW`; never fall back to `zh-HK` for Simplified Chinese. |
| No Malay voice on most phones | Accept Indonesian (`id-ID`) after `ms-MY`; it is close enough to understand. |
| Male voice sounded sharp to users | Prefer known female voice names; known male names last; unknown in between. Voice names differ per platform (iPhone: Tingting, Samantha; Windows: Huihui, Zira; Edge online: Xiaoxiao, Jenny; Google: often unnamed). |
| Wrong-language voice reading text | If no voice matches the language, hide the button. Do not fall back to the default voice. |
| `en_US` vs `en-US` | Normalise: lower case, `_` → `-`, then match exact or prefix + `-`. |

## Text

| Problem | Fix |
|---|---|
| "0.04" read as two sentences | Split on `. ! ?` only when followed by whitespace; on `。！？` always. |
| CO₂, °C, →, µmol spelled out or skipped | Per-language word lists; whole equations first; subscript digits to normal digits last. |
| Citation numbers "[1]" read | Clone the element and remove citation nodes before taking its text. |
| Same text read twice | Skip an element when an ancestor is also chosen. |
| Lesson number "Lesson 5" above the title read as noise | Check the element itself against the skip list (`closest` includes the element), not only its parent. |
| "1. Roots" paused oddly | Turn a leading `1. ` into `1 `. |
| Only 17-76 % of a page read | Include headings, `li`, `dt`/`dd`, card text, not just `p`; aim for most of the page's text. Measure it. |
| Collapsed "How to do it" sections read | Skip `details:not([open])` and anything with `offsetParent === null`. |

## Interaction

| Problem | Fix |
|---|---|
| Always restarting from the top of the lesson | Start from the first paragraph on screen; on resume, if the paused sentence is off screen, start from the screen. |
| Auto-scroll fights the reader | Record touchmove/wheel/scroll keys; no auto-scroll for 4 s afterwards. |
| "On screen" wrong under sticky bars | Measure between the header's bottom and the bottom bar's top. |
| Tapping a link or glossary word jumped the reading | Tap-to-jump ignores links, buttons, inputs, svg, header, bottom bar and dialogs. |
| Page jumped past its title on open | Unrelated but found with read-aloud: an element `id` equal to the route name (`#quiz`) made the browser scroll to it. Keep ids distinct from route names. |
| Reading continued on another page | Stop when the page key changes and when the language changes. |
| Next looked "active" while reading | Only one primary button: Listen when it is offered, otherwise Next. |
| Double tap on Back/Next skipped a page | Ignore a second tap within 500 ms; `touch-action: manipulation`. |
| Highlight printed | Remove `.reading` background in `@media print`. |
