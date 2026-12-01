/* read-aloud-test.js — checks a read-aloud page with a fake speech engine (no sound needed).
   Usage: node read-aloud-test.js path/to/page.html
   Adapt the selectors (#listenBtn, view ids, hashes) to the app. Needs Playwright. */
const { chromium } = require("playwright");
const path = require("path");
const FILE = "file://" + path.resolve(process.argv[2] || path.join(__dirname, "demo.html"));
let fails = 0;
const check = (name, ok, info) => { console.log((ok ? "PASS " : "FAIL ") + name + (ok || !info ? "" : "  " + info)); if (!ok) fails++; };

/* A fake speechSynthesis: records what is said and "finishes" each sentence after ms milliseconds. */
function fakeSpeech([voices, ms]) {
  window.__said = []; window.__voice = []; let cur = null;
  const ss = { getVoices: () => voices, speaking: false, pending: false, addEventListener() {},
    cancel() { cur = null; },
    speak(u) { cur = u; __said.push(u.text); __voice.push(u.voice && u.voice.name); setTimeout(() => { if (cur === u && u.onend) u.onend(); }, ms); } };
  Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}

(async () => {
  const b = await chromium.launch();
  const open = async (voices, ms, hash, h) => {
    const c = await b.newContext({ viewport: { width: 390, height: h || 640 } });
    await c.addInitScript(fakeSpeech, [voices, ms]);
    const p = await c.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(FILE + (hash || "#one")); await p.waitForTimeout(200);
    return { c, p, errs };
  };
  const state = p => p.evaluate(() => { const x = document.querySelector("#listenBtn"); return x.hidden ? "hidden" : x.dataset.state; });

  /* 1. hidden when there is no voice for the language */
  { const { c, p } = await open([{ lang: "fr-FR", name: "Amélie" }], 80);
    check("button hidden without a voice for the language", (await state(p)) === "hidden"); await c.close(); }

  /* 2. hidden on pages that are not read */
  { const { c, p } = await open([{ lang: "en-GB", name: "Daniel" }], 80, "#glossary");
    check("button hidden on pages that are not read", (await state(p)) === "hidden"); await c.close(); }

  /* 3. play, pause, resume the same sentence, reset on another page */
  { const { c, p, errs } = await open([{ lang: "en-GB", name: "x" }], 80);
    await p.click("#listenBtn"); await p.waitForTimeout(200);
    const playing = (await state(p)) === "playing" && !!(await p.$(".reading"));
    await p.click("#listenBtn"); await p.waitForTimeout(50); const n = await p.evaluate(() => __said.length); await p.waitForTimeout(300);
    const held = (await state(p)) === "paused" && n === (await p.evaluate(() => __said.length));
    await p.click("#listenBtn"); await p.waitForTimeout(40);
    const resumed = await p.evaluate(n => __said[n] === __said[n - 1], n);
    await p.evaluate(() => location.hash = "two"); await p.waitForTimeout(150);
    check("play, pause, resume the same sentence, reset on another page",
      playing && held && resumed && (await state(p)) === "idle" && !(await p.$(".reading")), JSON.stringify({ playing, held, resumed }));
    check("no page errors", !errs.length, errs.join("; ")); await c.close(); }

  /* 4. wording: decimals stay whole, formulas and units in words, numbered titles as one phrase, drawings skipped */
  { const { c, p } = await open([{ lang: "en-GB", name: "x" }], 5);
    await p.click("#listenBtn"); await p.waitForTimeout(400);
    const said = await p.evaluate(() => __said);
    check("decimals stay whole", said.some(s => s.includes("0.04%")), said.join(" | "));
    check("formula and units spoken as words", said.some(s => s.includes("six carbon dioxide plus six water gives one glucose")) && said.some(s => s.includes("25 to 30 degrees Celsius")), said.join(" | "));
    check("numbered title read as one phrase", said[0] === "1 Photosynthesis", said[0]);
    check("drawings not read", !said.some(s => s.includes("skip me")));
    await c.close(); }

  /* 5. voice choice: Mandarin not Cantonese, female preferred within the language */
  { const V = [{ lang: "zh-HK", name: "Sinji" }, { lang: "zh-CN", name: "Li-mu" }, { lang: "zh-CN", name: "Tingting" }, { lang: "en-GB", name: "Daniel" }, { lang: "en-GB", name: "Serena" }];
    const { c, p } = await open(V, 5);
    await p.click("#listenBtn"); await p.waitForTimeout(100);
    check("English: female British voice preferred", (await p.evaluate(() => __voice[0])) === "Serena", await p.evaluate(() => __voice[0]));
    await p.click("#lang"); await p.evaluate(() => { __said.length = 0; __voice.length = 0; }); await p.click("#listenBtn"); await p.waitForTimeout(200);
    const said = await p.evaluate(() => __said);
    check("Chinese: Mandarin female voice, never Cantonese", (await p.evaluate(() => __voice[0])) === "Tingting", await p.evaluate(() => __voice[0]));
    check("Chinese: formula in Chinese words", said.some(s => s.includes("六个二氧化碳加六个水")), said.join(" | "));
    await c.close(); }

  /* 6. follows the reader: starts on screen, tap jumps, resume after scrolling starts from the screen */
  { const { c, p } = await open([{ lang: "en-GB", name: "x" }], 400, "#one", 320);   // a short screen, so the page scrolls
    const title = await p.evaluate(() => document.querySelector("#view-one h2").textContent.replace(/^(\d+)\.\s*/, "$1 "));
    await p.evaluate(() => document.querySelectorAll("#view-one p")[4].scrollIntoView({ block: "center" })); await p.waitForTimeout(100);
    await p.click("#listenBtn"); await p.waitForTimeout(100);
    const startsOnScreen = await p.evaluate(t => __said[0] !== t, title);
    const li = p.locator("#view-one li").last(); await li.scrollIntoViewIfNeeded(); await p.evaluate(() => __said.length = 0);
    await li.click(); await p.waitForTimeout(100);
    const jumped = await p.evaluate(() => document.querySelectorAll("#view-one li")[1].classList.contains("reading") && __said.length > 0);
    await p.click("#listenBtn"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100); await p.evaluate(() => __said.length = 0);
    await p.click("#listenBtn"); await p.waitForTimeout(100);
    const resumedTop = await p.evaluate(t => __said[0] === t, title);
    check("follows the reader (start on screen, tap to jump, resume from the screen)", startsOnScreen && jumped && resumedTop, JSON.stringify({ startsOnScreen, jumped, resumedTop }));
    await c.close(); }

  /* 7. voices that arrive late still show the button */
  { const c = await b.newContext();
    await c.addInitScript(() => { let vs = []; const ss = { getVoices: () => vs, cancel() {}, speak() {}, addEventListener() {}, onvoiceschanged: null };
      Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true });
      setTimeout(() => { vs = [{ lang: "en-US", name: "x" }]; if (ss.onvoiceschanged) ss.onvoiceschanged(); }, 300); });
    const p = await c.newPage(); await p.goto(FILE + "#one"); const before = await state(p); await p.waitForTimeout(500);
    check("late voices (onvoiceschanged) show the button", before === "hidden" && (await state(p)) === "idle"); await c.close(); }

  /* 8. no regex lookbehind anywhere (Safari < 16.4 cannot parse it) */
  { const src = require("fs").readFileSync(path.join(__dirname, "read-aloud.js"), "utf8");
    check("no regex lookbehind", !/\(\?<[=!]/.test(src)); }

  await b.close();
  console.log(fails ? `\n${fails} check(s) failed` : "\nAll checks passed"); process.exit(fails ? 1 : 0);
})();
