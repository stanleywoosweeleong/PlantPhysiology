/* Accessibility audit with axe-core on every page, in light and dark mode and in all three languages.
   Usage: npm install --no-save axe-core && node tests/a11y-test.js [path/to/index.html]
   (or point AXE_DIR at a folder whose node_modules holds axe-core)
   Exits with code 1 if axe reports any violation. */
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js", { paths: [process.cwd(), __dirname, ...(process.env.AXE_DIR ? [process.env.AXE_DIR] : [])] }), "utf8");
const FILE = "file://" + path.resolve(process.argv[2] || "index.html");
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const lang of ["en", "zh", "ms"]) for (const scheme of ["light", "dark"]) {
    const c = await b.newContext({ viewport: { width: 390, height: 850 }, colorScheme: scheme });
    await c.addInitScript(l => localStorage.setItem("cpfs-lang", JSON.stringify(l)), lang);
    const p = await c.newPage(); await p.goto(FILE + "#start"); await p.waitForTimeout(300);
    const views = await p.evaluate(() => [...document.querySelectorAll("section.view")].map(s => s.id.slice(5)));
    for (const v of views) {
      await p.evaluate(v => location.hash = v, v); await p.waitForTimeout(150);
      await p.addScriptTag({ content: AXE });
      const r = await p.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations
        .map(x => `${x.id} (${x.impact}) ×${x.nodes.length}: ${x.nodes[0].target.join(" ")}`));
      if (r.length) { bad += r.length; r.forEach(x => console.log(`FAIL ${lang} ${scheme} ${v}: ${x}`)); }
    }
    console.log(`checked ${lang} ${scheme}: ${views.length} pages`);
    await c.close();
  }
  await b.close();
  console.log(bad ? `\n${bad} violation(s)` : "\nNo accessibility violations");
  process.exit(bad ? 1 : 0);
})();
