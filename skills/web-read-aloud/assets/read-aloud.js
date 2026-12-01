/* read-aloud.js — read a page aloud with the phone's own voice (Web Speech API), like a music player:
   tap to read, tap to pause, tap to carry on. No server, no audio files, works offline.
   Proven in a trilingual (English / Chinese / Malay) phone-first PWA. Plain ES2017, no lookbehind
   (Safari before 16.4 cannot parse it and the whole script would fail to load).

   Usage:
     const ra = ReadAloud({
       button: document.getElementById("listenBtn"),
       getLang: () => currentLang,                 // "en" | "zh" | "ms" | ...
       getRoot: () => document.querySelector(".view:not([hidden])"),   // the page being read
       getKey:  () => location.hash,               // changes when the learner moves to another page
       canRead: key => key !== "#glossary",        // pages that offer read-aloud
       labels:  lang => ({ play: "Read aloud", pause: "Pause reading", resume: "Resume reading" }),
       topBar:  () => document.querySelector("header"),   // sticky things that cover the page
       bottomBar: () => document.querySelector(".dock"),
       calm:    matchMedia("(prefers-reduced-motion: reduce)").matches,
       onShow:  shown => {},                       // e.g. make Listen the primary button only when shown
     });
     ra.refresh();  // after a page change or language change (also stops reading if the page changed)
     ra.stop();     // e.g. when the language changes
*/
function ReadAloud(cfg) {
  "use strict";
  const TTS = "speechSynthesis" in window;
  const ss = TTS ? window.speechSynthesis : null;

  /* ---- 1. Voice choice ----
     The language decides first, then a female-sounding voice within it. Phones do not report gender,
     so known voice names decide; unknown names sit between known female and known male. */
  const VOICE_PREF = Object.assign({
    zh: ["zh-cn", "cmn-hans", "cmn-cn", "zh-sg", "cmn", "zh-tw", "zh-hans"],   // Mandarin; never zh-HK (Cantonese)
    ms: ["ms-my", "ms", "id-id", "id"],                                          // Malaysian, then Indonesian
    en: ["en-gb", "en-us", "en-au", "en-nz", "en-ie", "en-ca", "en"],
  }, cfg.voicePref || {});
  const FEMALE = cfg.female || /female|woman|tingting|ting-ting|meijia|mei-jia|sinji|sin-ji|yu-?shu|lili|xiaoxiao|xiaoyi|xiaohan|xiaomo|xiaorui|xiaoxuan|huihui|yaoyao|hanhan|hsiaochen|hsiaoyu|yating|xiaochen|yasmin|amira|damayanti|gadis|samantha|karen|moira|tessa|serena|kate|martha|fiona|veena|victoria|allison|ava|susan|hazel|libby|sonia|maisie|jenny|aria|zira|natasha|clara|emma|olivia/i;
  const MALE = cfg.male || /\bmale\b|\bman\b|li-?mu|kangkang|yunyang|yunxi|yunjian|yunxia|yunhao|yunfeng|yunze|zhiwei|osman|ardi|daniel|arthur|aaron|fred|rishi|gordon|alex|tom|oliver|ryan|guy|david|mark|george|james|thomas|william|christopher|eric|roger|brian/i;
  const score = v => { const n = v.name || ""; return FEMALE.test(n) && !/\bmale\b/i.test(n.replace(/female/ig, "")) ? 2 : MALE.test(n) ? 0 : 1; };
  function voice() {
    if (!TTS) return null;
    const lang = cfg.getLang();
    const all = ss.getVoices().map(v => [v, (v.lang || "").toLowerCase().replace(/_/g, "-")]);
    for (const want of VOICE_PREF[lang] || [lang]) {
      const hits = all.filter(([, l]) => l === want || l.startsWith(want + "-")).map(([v]) => v);
      if (hits.length) return hits.reduce((best, v) => score(v) > score(best) ? v : best, hits[0]);
    }
    return null;   // no voice for this language: hide the button rather than read with the wrong one
  }

  /* ---- 2. Say symbols as words ----
     Voices spell out or skip formulas, units and arrows. Give each language its own wording.
     Order matters: the whole equation before its parts, "1 °C" before "°C". */
  const SAY = cfg.say || {};
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  const sayable = t => (SAY[cfg.getLang()] || []).reduce((a, [re, w]) => a.replace(re, w), t)
    .replace(/[₀-₉]/g, d => String(SUB.indexOf(d)));

  /* ---- 3. What to read ----
     Every block of reading text in page order; never controls, drawings, closed sections;
     never the same text twice (an element inside another chosen one is skipped). */
  const READ = cfg.read || "h1,h2,h3,h4,p,li,dt,dd,figcaption,blockquote";
  const SKIP = cfg.skip || "svg,button,select,input,label,output,nav,details:not([open]),table,[aria-hidden=true],.no-read";
  const DROP = cfg.drop || ".cite,sup";     // removed from the text before speaking (citation numbers etc.)
  function build(root) {
    const cand = [...root.querySelectorAll(READ)]
      .filter(e => e.offsetParent !== null && !e.closest(SKIP) && e.textContent.trim());   // closest() includes e itself
    const set = new Set(cand);
    const els = cand.filter(e => { for (let a = e.parentElement; a && a !== root; a = a.parentElement) if (set.has(a)) return false; return true; });
    const parts = [];
    els.forEach(e => {
      const c = e.cloneNode(true); c.querySelectorAll(DROP).forEach(x => x.remove());
      const t = c.textContent.trim().replace(/\s+/g, " ").replace(/^(\d+)\.\s*/, "$1 ");   // "1. Roots" reads as one phrase
      if (!t) return;
      /* sentence ends: 。！？ always; . ! ? only when a space follows, so "0.04" and "2.5" stay whole */
      t.replace(/([。！？])\s*/g, "$1\u0001").replace(/([.!?])\s+/g, "$1\u0001")
        .split("\u0001").map(x => x.trim()).filter(Boolean)
        .forEach(x => parts.push({ el: e, text: sayable(x) }));
    });
    return parts;
  }

  /* ---- 4. Follow the reader ---- */
  const top = () => (cfg.topBar && cfg.topBar() ? cfg.topBar().getBoundingClientRect().bottom : 0);
  const bottom = () => innerHeight - (cfg.bottomBar && cfg.bottomBar() ? cfg.bottomBar().offsetHeight : 0);
  const onScreen = el => { const r = el.getBoundingClientRect(); return r.bottom > top() + 8 && r.top < bottom() - 8; };
  const firstVisible = parts => { const i = parts.findIndex(p => onScreen(p.el)); return i < 0 ? 0 : i; };
  let userScrollAt = 0;   // the learner's own scrolling wins for a few seconds
  ["touchmove", "wheel"].forEach(t => addEventListener(t, () => { userScrollAt = Date.now(); }, { passive: true }));
  addEventListener("keydown", e => {
    if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key) && !(e.target.closest && e.target.closest("input,textarea,select"))) userScrollAt = Date.now();
  });
  function mark(el) {
    document.querySelectorAll(".reading").forEach(e => e.classList.remove("reading"));
    if (!el) return;
    el.classList.add("reading");
    if (Date.now() - userScrollAt < 4000) return;
    const r = el.getBoundingClientRect();
    if (r.top < top() + 8 || r.bottom > bottom() - 16) scrollTo({ top: scrollY + r.top - innerHeight * .28, behavior: cfg.calm ? "auto" : "smooth" });
  }

  /* ---- 5. The player ---- */
  let st = { key: null, parts: [], i: 0, playing: false, u: null }, tok = 0;
  function stop() { tok++; if (TTS) ss.cancel(); st = { key: null, parts: [], i: 0, playing: false, u: null }; mark(null); paint(); }
  function next() {
    if (!st.playing) return;
    if (st.i >= st.parts.length) { stop(); return; }
    const v = voice(); if (!v) { stop(); return; }
    const p = st.parts[st.i], my = ++tok, u = new SpeechSynthesisUtterance(p.text);
    u.voice = v; u.lang = v.lang; u.rate = cfg.rate || .95;
    st.u = u;   // keep a reference: Chrome can garbage-collect an utterance and never fire onend
    mark(p.el);
    u.onend = u.onerror = () => { if (my !== tok || !st.playing) return; st.i++; next(); };   // a stale or failed sentence never stalls the player
    /* right after cancel() some engines drop the next utterance: wait a moment. Otherwise speak at once,
       inside the tap, because iOS only allows speech that starts from a user gesture. */
    if (ss.speaking || ss.pending) setTimeout(() => { if (my === tok && st.playing) ss.speak(u); }, 120);
    else ss.speak(u);
  }
  function paint() {
    const b = cfg.button, key = cfg.getKey(), on = TTS && (!cfg.canRead || cfg.canRead(key)) && !!voice();
    b.hidden = !on; if (cfg.onShow) cfg.onShow(on);
    const state = st.key === key ? (st.playing ? "playing" : "paused") : "idle";
    b.dataset.state = state;
    const L = cfg.labels(cfg.getLang()), label = state === "playing" ? L.pause : state === "paused" ? L.resume : L.play;
    b.setAttribute("aria-label", label); b.title = label;
  }
  cfg.button.addEventListener("click", () => {
    const key = cfg.getKey();
    if (st.key !== key) { stop(); const parts = build(cfg.getRoot()); st = { key, parts, i: firstVisible(parts), playing: true, u: null }; }   // start where the reader is
    else if (st.playing) { st.playing = false; tok++; ss.cancel(); }                     // pause: remember the sentence
    else { st.playing = true; const p = st.parts[st.i]; if (p && !onScreen(p.el)) st.i = firstVisible(st.parts); }   // resume here, or from the screen
    paint(); if (st.playing) next();
  });
  /* tap a paragraph to read from there; links and controls keep their own job */
  document.addEventListener("click", e => {
    if (!st.key || st.key !== cfg.getKey()) return;
    if (e.target.closest(cfg.tapIgnore || "a,button,input,select,label,summary,svg,header,nav,.dock,[role=dialog]")) return;
    const i = st.parts.findIndex(p => p.el === e.target || p.el.contains(e.target)); if (i < 0) return;
    tok++; ss.cancel(); st.i = i; st.playing = true; paint(); next();
  });
  /* voices arrive late on many phones; older iPhones report them only through onvoiceschanged */
  if (TTS) {
    if (ss.addEventListener) ss.addEventListener("voiceschanged", paint);
    if ("onvoiceschanged" in ss && !ss.onvoiceschanged) ss.onvoiceschanged = paint;
    setTimeout(paint, 1000); setTimeout(paint, 3000);
  }
  paint();
  return {
    refresh() { if (st.key && st.key !== cfg.getKey()) stop(); else paint(); },
    stop, build, voice, sayable,
  };
}
if (typeof module !== "undefined") module.exports = ReadAloud;
