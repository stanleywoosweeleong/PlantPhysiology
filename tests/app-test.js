/* Feature tests for the whole app, in English, Chinese and Malay, at phone width.
   Usage: node tests/app-test.js [path/to/index.html]   (needs Playwright with Chromium)
   Prints PASS/FAIL lines and exits with code 1 if anything fails. */
const { chromium } = require("playwright");
const path = require("path");
const FILE = "file://" + path.resolve(process.argv[2] || "index.html");
const LANGS = ["en", "zh", "ms"];
/* a tiny web server for the checks that reload the page: over file://, Chromium can drop a save made just before an
   instant reload, which never happens over http (how the app is really served) */
const http = require("http"), fs = require("fs");
const ROOT = path.dirname(path.resolve(process.argv[2] || "index.html"));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); const f = path.join(ROOT, u === "/" ? "index.html" : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(0);
const HTTP = () => `http://localhost:${srv.address().port}/index.html`;
const PACK = l => require(path.join(__dirname, "..", "src", "i18n", l + ".json"));
let failed = 0;
const check = (name, ok, extra) => { if (!ok) failed++; console.log((ok ? "PASS " : "FAIL ") + name + (ok || !extra ? "" : "  -> " + extra)); };

async function page(b, lang, hash, opts = {}) {
  const { http: _h, seed: _s, ...ctx } = opts;
  const c = await b.newContext({ viewport: { width: 390, height: 850 }, permissions: ["clipboard-read", "clipboard-write"], serviceWorkers: "block", ...ctx });
  await c.addInitScript(([l, seed]) => {
    /* each test gets a fresh browser profile, so nothing needs clearing; only seed what is not there yet
       (a reload must not wipe what the page saved) */
    localStorage.setItem("cpfs-lang", JSON.stringify(l));
    for (const [k, v] of Object.entries(seed || {})) if (localStorage.getItem(k) === null && !localStorage.getItem("seeded-" + k)) {
      localStorage.setItem(k, JSON.stringify(v)); localStorage.setItem("seeded-" + k, "1"); }
  }, [lang, opts.seed]);
  const p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(String(e)));
  await p.goto((opts.http ? HTTP() : FILE) + "#" + hash); await p.waitForTimeout(300); return p;
}
const views = p => p.evaluate(() => [...document.querySelectorAll("section.view")].map(s => s.id.slice(5)));

(async () => {
  const b = await chromium.launch();
  for (const L of LANGS) {
    console.log(`--- ${L}`);
    /* every view: loads, no sideways scroll, every citation resolves to a number */
    let p = await page(b, L, "start");
    for (const v of await views(p)) {
      await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(120);
      const r = await p.evaluate(v => ({ ov: document.documentElement.scrollWidth - innerWidth,
        empty: [...document.querySelectorAll(`#view-${v} a.cite`)].filter(a => !a.textContent.trim()).length }), v);
      check(`${L} ${v}: no overflow, citations resolve`, r.ov <= 0 && r.empty === 0, JSON.stringify(r));
    }
    check(`${L} no page errors while visiting every view`, p.errs.length === 0, p.errs.join("; "));
    await p.context().close();

    /* glossary: entries, search in another language, links from lessons, card and back */
    p = await page(b, L, "glossary");
    const n = await p.$$eval("#gl-list .gl", e => e.length);
    check(`${L} glossary lists every word`, n >= 48, n);
    await p.fill("#gl-q", "木质部"); check(`${L} glossary search finds xylem by its Chinese name`, await p.$("#gl-xylem") !== null);
    await p.fill("#gl-q", "");
    await p.evaluate(() => location.hash = "water"); await p.waitForTimeout(200);
    const links = await p.evaluate(() => [...document.querySelectorAll("#view-water a.gw")].map(a => a.dataset.g));
    check(`${L} water lesson links glossary words once each`, links.length >= 4 && new Set(links).size === links.length, links.join(","));
    await p.click("#view-water a.gw"); check(`${L} tapping a word opens its card`, !(await p.evaluate(() => document.querySelector("#gpop").hidden)));
    await p.click("#gpop-go"); await p.waitForTimeout(300);
    check(`${L} card opens the glossary on that word`, await p.evaluate(() => location.hash === "#glossary" && !!document.querySelector(".gl.hit")));
    await p.click("#backBtn"); await p.waitForTimeout(200);
    check(`${L} Back returns to the lesson`, await p.evaluate(() => location.hash === "#water"));
    await p.context().close();

    /* germination simulator: outcomes, flooded rice, mission */
    p = await page(b, L, "germination");
    const sow = async () => { await p.click("#gm-play"); await p.waitForFunction(() => !/■/.test(document.querySelector("#gm-play").textContent), null, { timeout: 9000 }); return p.textContent("#gm-name"); };
    const pick = (g, i) => p.click(`#${g} button:nth-child(${i + 1})`);
    const G = PACK(L).j.germ.end;
    await pick("gm-water", 0); check(`${L} dry soil: nothing happens`, (await sow()) === G.dry[0]);
    await pick("gm-water", 2); check(`${L} flooded maize rots`, (await sow()) === G.flood[0]);
    await pick("gm-seed", 2); check(`${L} flooded rice starts under water`, (await sow()) === G.riceFlood[0]);
    await pick("gm-water", 1); await pick("gm-seed", 3); await pick("gm-depth", 1); check(`${L} small seed sown too deep runs out of food`, (await sow()) === G.deepSmall[0]);
    await pick("gm-depth", 0);
    for (const s of [0, 1, 2, 3]) { await pick("gm-seed", s); await sow(); }
    check(`${L} germination mission completes`, await p.evaluate(() => !!JSON.parse(localStorage.getItem("cpfs-stars") || "{}").germination));
    await p.fill("#gt-k", "35"); check(`${L} seed test calculator gives 70%`, (await p.textContent("#gt-pct")) === "70%");
    await p.context().close();

    /* flower-to-fruit playback pauses when the learner leaves the lesson */
    p = await page(b, L, "plant");
    await p.click("#ff-play"); await p.waitForTimeout(300);
    const step = await p.textContent("#ff-name");
    await p.evaluate(() => location.hash = "quiz"); await p.waitForTimeout(4200); await p.evaluate(() => location.hash = "plant"); await p.waitForTimeout(200);
    check(`${L} flower playback pauses off-lesson`, (await p.textContent("#ff-name")) === step);
    const parts = await p.$$eval("#pl-seg button", e => e.map(x => +x.dataset.i));
    check(`${L} plant explorer: organs then tissues outside-in`, parts.join() === "0,1,2,3,8,4,9,6,7,5", parts.join());
    await p.context().close();

    /* investigations: predict, result, tried marker survives reload */
    p = await page(b, L, "investigate", { http: true });
    await p.click('#inv-potato [data-o="1"]');
    check(`${L} investigation shows result after prediction`, (await p.$("#inv-potato .readout")) !== null);
    await p.$eval("#inv-bag [data-tried]", b => b.click());   // a direct tap: smooth scrolling can make a coordinate tap miss
    await p.waitForFunction(() => (localStorage.getItem("cpfs-inv") || "").includes("bag"), null, { timeout: 3000 }).catch(() => {});
    await p.reload(); await p.waitForTimeout(300);
    check(`${L} 'I tried this' survives reload`, await p.evaluate(() => JSON.parse(localStorage.getItem("cpfs-inv") || "{}").bag === 1));
    await p.context().close();

    /* share card: WhatsApp link and copy */
    p = await page(b, L, "start");
    const wa = await p.getAttribute("#sh-wa", "href");
    check(`${L} WhatsApp link carries the app address`, wa.startsWith("https://wa.me/?text=") && decodeURIComponent(wa).includes("stanleywoosweeleong.github.io/PlantPhysiology/"));
    await p.click("#sh-copy"); await p.waitForTimeout(200);
    check(`${L} Copy link puts the address on the clipboard`, (await p.evaluate(() => navigator.clipboard.readText())) === "https://stanleywoosweeleong.github.io/PlantPhysiology/");
    await p.context().close();
  }

  /* read aloud from the bottom bar: play, pause, resume; hidden without a voice for the language */
  for (const [L, voice, shown] of [["en", "en-GB", true], ["zh", "zh-CN", true], ["ms", "id-ID", true], ["ms", "en-US", false]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 850 } });
    await c.addInitScript(([l, v]) => {
      localStorage.setItem("cpfs-lang", JSON.stringify(l)); window.__said = []; let cur = null;
      const ss = { getVoices: () => [{ lang: v, name: v }], cancel() { cur = null; }, addEventListener() {},
        speak(u) { cur = u; window.__said.push(u.text); setTimeout(() => { if (cur === u && u.onend) u.onend(); }, 80); } };
      Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, [L, voice]);
    const p = await c.newPage(); await p.goto(FILE + "#water"); await p.waitForTimeout(300);
    const state = () => p.evaluate(() => { const x = document.querySelector("#listenBtn"); return x.hidden ? "hidden" : x.dataset.state; });
    if (!shown) { check(`${L} Listen hidden without a ${L} voice`, (await state()) === "hidden"); await c.close(); continue; }
    await p.evaluate(() => location.hash = "start"); await p.waitForTimeout(200);
    check(`${L} Listen also offered on the Start page`, (await state()) === "idle");
    await p.evaluate(() => location.hash = "water"); await p.waitForTimeout(200);
    await p.click("#listenBtn"); await p.waitForTimeout(300);
    const playing = (await state()) === "playing" && !!(await p.$(".reading"));
    await p.click("#listenBtn"); await p.waitForTimeout(100); const n = await p.evaluate(() => __said.length); await p.waitForTimeout(300);
    const held = (await state()) === "paused" && n === (await p.evaluate(() => __said.length));
    await p.click("#listenBtn"); await p.waitForTimeout(150);
    const resumed = await p.evaluate(n => __said[n] === __said[n - 1], n);
    await p.evaluate(() => location.hash = "nutrients"); await p.waitForTimeout(200);
    check(`${L} Listen in the bottom bar plays, pauses, resumes the same sentence and resets on a new lesson`,
      playing && held && resumed && (await state()) === "idle" && !(await p.$(".reading")), JSON.stringify({ playing, held, resumed }));
    await c.close();
  }

  /* text size: three steps, remembered after a reload; quiz explanations carry citations; version line shows */
  {
    const p = await page(b, "en", "water", { http: true });
    const fs = () => p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#view-water .lede")).fontSize));
    const a = await fs(); await p.click("#sizeBtn"); const b2 = await fs(); await p.click("#sizeBtn"); const c2 = await fs();
    await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(300);
    check("text size grows in steps and is remembered", b2 > a && c2 > b2 && Math.abs((await fs()) - c2) < 0.5, [a, b2, c2].join(" "));
    await p.click("#sizeBtn");
    await p.evaluate(() => location.hash = "quiz"); await p.waitForTimeout(200); await p.click("#quiz-list .q button");
    check("quiz explanations carry a citation", !!(await p.$("#quiz-list .q p a.cite")));
    await p.evaluate(() => location.hash = "sources"); await p.waitForTimeout(200);
    check("Sources page shows the version and the teacher's guide link", /[0-9a-f]{7}/.test(await p.textContent("#ab-ver")) && (await p.getAttribute("#ab-guide", "href")).includes("teacher-guide"));
    await p.context().close();
  }

  /* read aloud picks the right voice and says numbers, units and formulas properly */
  for (const [L, want, formula] of [["zh", "zh-CN", "葡萄糖"], ["en", "en-GB", "glucose"], ["ms", "ms-MY", "glukosa"]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 850 } });
    await c.addInitScript(l => {
      localStorage.setItem("cpfs-lang", JSON.stringify(l)); window.__said = [];
      const vs = ["zh-HK", "zh-TW", "zh-CN", "en-IN", "en-GB", "id-ID", "ms-MY"].map(x => ({ lang: x, name: x }));
      Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => vs, cancel() {}, addEventListener() {},
        speak(u) { window.__said.push([u.voice.lang, u.text]); setTimeout(() => u.onend && u.onend(), 1); } }, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, L);
    const p = await c.newPage(); await p.goto(FILE + "#light"); await p.waitForTimeout(300);
    await p.click("#listenBtn"); await p.waitForTimeout(2500);
    const said = await p.evaluate(() => __said);
    check(`${L} read aloud uses the ${want} voice`, said.length > 20 && said.every(([v]) => v === want), said[0] && said[0][0]);
    check(`${L} read aloud keeps decimals whole and says formulas and units in words`,
      said.some(([, t]) => t.includes("0.04")) && !said.some(([, t]) => /^0\.$|^04/.test(t.trim())) &&
      said.some(([, t]) => t.includes(formula)) && !said.some(([, t]) => /[₀-₉°→µ²]/.test(t)));
    await c.close();
  }

  /* older iPhones (Safari before 16.4) cannot parse regular-expression lookbehind; one use blanks the whole app */
  {
    const html = fs.readFileSync(path.resolve(process.argv[2] || "index.html"), "utf8");
    check("no lookbehind in the app's code (works on iOS 15 and older)", !/\(\?<[=!]/.test(html));
  }

  /* in Chinese and Malay, no control is labelled in English, and the page title is translated */
  for (const [L, title] of [["zh", "作物生理"], ["ms", "Fisiologi Tanaman"], ["en", "Plant Physiology"]]) {
    const p = await page(b, L, "plant");
    const eng = await p.evaluate(() => [...document.querySelectorAll("[aria-label],[title]")].map(e => e.getAttribute("aria-label") || e.getAttribute("title"))
      .filter(t => /^[A-Za-z][A-Za-z ,.'·-]{3,}$/.test(t)));
    const ok = L !== "zh" ? true : eng.length === 0;   // Malay labels use Latin letters too, so only the title is checked there
    check(`${L} labels translated and page title ends with "${title}"`, ok && (await p.title()).endsWith(title), eng.join(" | ") + " | title: " + (await p.title()));
    await p.context().close();
  }

  /* link previews for WhatsApp and others; per-lesson WhatsApp links; reset offered after only an investigation */
  {
    const html = fs.readFileSync(path.resolve(process.argv[2] || "index.html"), "utf8");
    const img = (html.match(/property="og:image" content="([^"]+)"/) || [])[1] || "";
    check("link-preview tags present (title, description, 1200x630 picture)", /og:title/.test(html) && /og:description/.test(html) &&
      img.endsWith("icons/plant-physiology-og-image.png") && fs.existsSync(path.join(ROOT, "icons/plant-physiology-og-image.png")));
    const p = await page(b, "zh", "germination", { http: true });
    const href = await p.getAttribute("#view-germination .lshare", "href");
    check("each lesson has a WhatsApp link to itself", decodeURIComponent(href).includes("#germination") && (await p.$$eval(".lshare", e => e.length)) === 9);
    await p.evaluate(() => location.hash = "investigate"); await p.waitForTimeout(200);
    await p.$eval("#inv-dye [data-tried]", x => x.click()); await p.evaluate(() => location.hash = "start"); await p.waitForTimeout(200);
    check("Reset all progress is offered after only an investigation is ticked", !(await p.evaluate(() => document.querySelector("#resetAll").hidden)));
    await p.context().close();
  }

  /* within the right language, a female voice is preferred when the phone names its voices */
  for (const [L, voices, want] of [
    ["zh", [["zh-CN", "Li-Mu"], ["zh-CN", "Tingting"], ["zh-HK", "Sinji"]], "Tingting"],
    ["en", [["en-GB", "Microsoft Ryan Online (Natural)"], ["en-GB", "Microsoft Sonia Online (Natural)"], ["en-US", "Samantha"]], "Microsoft Sonia Online (Natural)"],
    ["ms", [["ms-MY", "Microsoft Osman Online (Natural)"], ["ms-MY", "Microsoft Yasmin Online (Natural)"], ["id-ID", "Damayanti"]], "Microsoft Yasmin Online (Natural)"]]) {
    const c = await b.newContext();
    await c.addInitScript(([l, vs]) => {
      localStorage.setItem("cpfs-lang", JSON.stringify(l)); window.__v = null; const V = vs.map(([lang, name]) => ({ lang, name }));
      Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => V, speak(u) { window.__v = u.voice.name; }, cancel() {}, addEventListener() {} }, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, [L, voices]);
    const p = await c.newPage(); await p.goto(FILE + "#water"); await p.waitForTimeout(250);
    await p.click("#listenBtn"); await p.waitForTimeout(150);
    check(`${L} read aloud prefers a female voice (${want})`, (await p.evaluate(() => __v)) === want, await p.evaluate(() => __v));
    await c.close();
  }

  /* closing the glossary card returns keyboard focus to the word that opened it */
  {
    const p = await page(b, "en", "water");
    for (const how of ["Escape", "close button"]) {
      const link = p.locator('#view-water a.gw[data-g="xylem"]');
      await link.focus(); await link.press("Enter"); await p.waitForTimeout(150);
      if (how === "Escape") await p.keyboard.press("Escape"); else await p.click("#gpop-x");
      await p.waitForTimeout(100);
      const back = await p.evaluate(() => { const a = document.activeElement; return a && a.matches("a.gw") && a.dataset.g === "xylem" && !!a.closest("#view-water"); });
      check(`glossary card closed with ${how}: focus returns to the word in the Water lesson`, back);
    }
    await p.context().close();
  }

  /* card pictures and investigation sketches draw, with every label inside its picture */
  for (const L of LANGS) {
    const p = await page(b, L, "start");
    const bad = [];
    for (const [v, ids] of [["plant", ["needs", "growth", "types"]], ["light", ["stages"]], ["water", ["lift"]], ["germination", ["emerge"]]]) {
      await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(150);
      for (const id of ids) {
        const r = await p.evaluate(id => { const s = document.querySelector("#art-" + id); if (!s || s.childElementCount < 5) return "missing";
          const B = s.getBoundingClientRect(), T = [...s.querySelectorAll("text")].map(t => [t.textContent, t.getBoundingClientRect()]), out = [];
          T.forEach(([n, q]) => { if (q.left < B.left - 1 || q.right > B.right + 1) out.push("outside:" + n); });
          for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const p1 = T[i][1], p2 = T[j][1];
            if (Math.min(p1.right, p2.right) - Math.max(p1.left, p2.left) > 2 && Math.min(p1.bottom, p2.bottom) - Math.max(p1.top, p2.top) > 2) out.push(T[i][0] + "×" + T[j][0]); }
          return out.join(","); }, id);
        if (r) bad.push(id + ":" + r);
      }
    }
    await p.evaluate(() => location.hash = "investigate"); await p.waitForTimeout(150);
    const sketches = await p.$$eval("#inv-list svg[data-art]", e => e.filter(s => s.childElementCount > 3).length);
    check(`${L} card pictures and investigation sketches draw, labels inside and not overlapping`, !bad.length && sketches === 6, bad.join(" | ") + " sketches " + sketches);
    await p.context().close();
  }

  /* read aloud follows the reader: starts at what is on screen, tapping a paragraph jumps there,
     resuming after scrolling away carries on from the screen, resuming in place repeats the same sentence */
  for (const L of LANGS) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(l => {
      localStorage.setItem("cpfs-lang", JSON.stringify(l)); window.__said = []; let cur = null;
      Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [{ lang: { zh: "zh-CN", ms: "ms-MY" }[l] || "en-GB", name: "v" }], cancel() { cur = null; }, addEventListener() {},
        speak(u) { cur = u; window.__said.push(u.text); setTimeout(() => { if (cur === u && u.onend) u.onend(); }, 400); } }, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    }, L);
    const p = await c.newPage(); await p.goto(FILE + "#water"); await p.waitForTimeout(300);
    const title = await p.evaluate(() => document.querySelector("#view-water h2").textContent);
    await p.evaluate(() => document.querySelectorAll("#view-water li")[3].scrollIntoView({ block: "center" })); await p.waitForTimeout(150);
    await p.click("#listenBtn"); await p.waitForTimeout(150);
    const startsOnScreen = await p.evaluate(t => __said[0] !== t && !!document.querySelector("#view-water .reading"), title);
    const last = p.locator("#view-water .farm li[data-t]").last(); await last.scrollIntoViewIfNeeded(); await p.evaluate(() => __said.length = 0);
    const bx = await last.boundingBox(); await p.mouse.click(bx.x + bx.width - 10, bx.y + 6); await p.waitForTimeout(150);
    const jumped = await p.evaluate(() => { const l = [...document.querySelectorAll("#view-water .farm li[data-t]")].pop(); return !!__said[0] && l.classList.contains("reading"); });
    await p.click("#listenBtn"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150); await p.evaluate(() => __said.length = 0);
    await p.click("#listenBtn"); await p.waitForTimeout(150);
    const resumedTop = await p.evaluate(t => __said[0] === t, title);
    check(`${L} read aloud follows the reader (start on screen, tap to jump, resume from the screen)`, startsOnScreen && jumped && resumedTop, JSON.stringify({ startsOnScreen, jumped, resumedTop }));
    await c.close();
  }

  /* phones: nothing inside a page needs sideways scrolling (scrollable areas included), even at Extra large text */
  for (const [w, size] of [[390, 1], [320, 1.3]]) for (const L of LANGS) {
    const c = await b.newContext({ viewport: { width: w, height: 800 } });
    await c.addInitScript(([l, sz]) => { localStorage.setItem("cpfs-lang", JSON.stringify(l)); localStorage.setItem("cpfs-size", JSON.stringify(sz)); }, [L, size]);
    const p = await c.newPage(); await p.goto(FILE + "#start"); await p.waitForTimeout(250); const bad = [];
    for (const v of await views(p)) {
      await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(120);
      const r = await p.evaluate(() => [...document.querySelectorAll(".view:not([hidden]) *")].filter(e => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1).map(e => e.className || e.tagName));
      if (r.length) bad.push(v + ":" + r.join(","));
    }
    check(`${L} ${w}px text x${size}: no sideways scrolling anywhere, including tables`, !bad.length, bad.join(" | "));
    await c.close();
  }

  /* low-end phones: only the page on screen is drawn at start; others are drawn when first opened */
  {
    const p = await page(b, "en", "start");
    const before = await p.evaluate(() => document.querySelector("#barrel").childElementCount);
    await p.evaluate(() => location.hash = "nutrients"); await p.waitForTimeout(200);
    const after = await p.evaluate(() => document.querySelector("#barrel").childElementCount);
    check("only the visible page is drawn at start; others draw when opened", before === 0 && after > 0, before + " → " + after);
    await p.context().close();
  }

  /* page changes: own title, announced to screen readers, focus on the new title (but kept on Back/Next) */
  for (const [L, title] of [["en", "5. Transport · Plant Physiology"], ["zh", "5. 运输 · 作物生理"], ["ms", "5. Pengangkutan · Fisiologi Tanaman"]]) {
    const p = await page(b, L, "water");
    await p.focus("#nextBtn"); await p.keyboard.press("Enter"); await p.waitForTimeout(250);
    const t = await p.title(), said = await p.textContent("#pageSay"), kept = await p.evaluate(() => document.activeElement.id === "nextBtn");
    await p.click("#whereBtn"); await p.waitForTimeout(200); await p.click('#sheetList a[href="#germination"]'); await p.waitForTimeout(300);
    const toTitle = await p.evaluate(() => document.activeElement.matches("#view-germination h2"));
    check(`${L} page change: title "${title}", announced, focus kept on Next and moved to the title from the menu`, t === title && /5/.test(said) && kept && toTitle, JSON.stringify({ t, said, kept, toTitle }));
    await p.context().close();
  }

  /* every page opens at its top: no page name may also be an element id, or the browser jumps to that element */
  {
    const p = await page(b, "en", "start");
    const clash = await p.evaluate(() => [...document.querySelectorAll("section.view")].map(s => s.id.slice(5)).filter(v => document.getElementById(v)));
    await p.evaluate(() => location.hash = "quiz"); await p.waitForTimeout(250);
    check("pages open at their top (quiz included)", !clash.length && (await p.evaluate(() => scrollY)) < 5, clash.join(","));
    await p.context().close();
  }

  /* a double tap on Next moves one lesson, not two, and the page cannot be double-tap zoomed */
  {
    const p = await page(b, "en", "water");
    await p.evaluate(() => { const n = document.querySelector("#nextBtn"); n.click(); n.click(); }); await p.waitForTimeout(300);
    check("double tap on Next moves one lesson", (await p.evaluate(() => location.hash)) === "#transport");
    check("double-tap zoom is off", (await p.evaluate(() => getComputedStyle(document.documentElement).touchAction)) === "manipulation");
    await p.context().close();
  }

  /* update notice: two rows (message with ✕, then a full-width Refresh button), never squeezed */
  for (const L of LANGS) for (const w of [360, 390]) {
    const q = await page(b, L, "home"); await q.setViewportSize({ width: w, height: 850 });
    const t = await q.evaluate(() => {
      const box = document.getElementById("uptoast"); box.hidden = false;
      const lines = e => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; };
      const msg = document.getElementById("uptoastmsg"), go = document.getElementById("uptoastgo"), x = document.getElementById("uptoastx");
      const R = box.getBoundingClientRect(), m = msg.getBoundingClientRect(), g = go.getBoundingClientRect(), xr = x.getBoundingClientRect();
      return { msgLines: lines(msg), goLines: lines(go), below: g.top >= m.bottom - 1, wide: g.width >= R.width * 0.8,
        xTap: Math.min(xr.width, xr.height) >= 44, inside: R.left >= 0 && R.right <= innerWidth };
    });
    check(`update notice in two rows (${L}, ${w}px)`, t.msgLines <= 2 && t.goLines === 1 && t.below && t.wide && t.xTap && t.inside, JSON.stringify(t));
    await q.context().close();
  }

  /* quiz: old saves migrate, question 4 cleared */
  let p = await page(b, "en", "quiz", { seed: { "cpfs-quiz2": [0, 1, null, 1, 0] } });
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("cpfs-quiz3") || "{}"));
  check("quiz: old answers migrate, question 4 cleared", saved.q1 === 0 && saved.q2 === 1 && saved.q5 === 0 && !("q4b" in saved), JSON.stringify(saved));
  const qn = await p.$$eval("#quiz-list .q", e => e.length);
  check("quiz: every question renders", qn === PACK("en").j.quiz.items.length, qn);
  await p.context().close();

  await b.close(); srv.close();
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
  process.exit(failed ? 1 : 0);
})();
