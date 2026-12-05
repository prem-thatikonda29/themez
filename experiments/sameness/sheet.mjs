// Screenshots every page, records basic style facts, and writes index.html (the wall).
// Run: npm i --no-save playwright && node experiments/sameness/sheet.mjs
import { chromium } from "playwright";
import { readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = process.env.SAMENESS_DIR || dirname(fileURLToPath(import.meta.url));
mkdirSync(join(dir, "shots"), { recursive: true });
const files = readdirSync(join(dir, "pages")).filter((f) => f.endsWith(".html")).sort();
if (!files.length) throw new Error("No pages yet. Run run.sh first.");

const browser = await chromium.launch();
const rows = [];
for (const file of files) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await page.goto(pathToFileURL(join(dir, "pages", file)).href, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(dir, "shots", file.replace(".html", ".png")) });
  const facts = await page.evaluate(() => {
    const font = (el) => el && getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim();
    return {
      headingFont: font(document.querySelector("h1")),
      bodyFont: font(document.body),
      background: getComputedStyle(document.body).backgroundColor,
      headings: [...document.querySelectorAll("h2")].map((h) => h.textContent.trim()),
    };
  });
  rows.push({ file, setup: file.split("-")[0], ...facts });
  await page.close();
}
await browser.close();

const tally = (list, key) =>
  Object.entries(list.reduce((m, r) => ((m[r[key]] = (m[r[key]] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
const setups = [...new Set(rows.map((r) => r.setup))];
let html = '<!doctype html><meta charset="utf-8"><title>Sameness wall</title><style>body{font:14px system-ui;margin:24px}.g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}img{width:100%;border:1px solid #ccc}</style>';
for (const s of setups) {
  const list = rows.filter((r) => r.setup === s);
  html += `<h2>${s} (${list.length})</h2><div class="g">` +
    list.map((r) => `<a href="pages/${r.file}"><img src="shots/${r.file.replace(".html", ".png")}" alt="${r.file}"></a>`).join("") + "</div>";
  for (const key of ["headingFont", "bodyFont", "background"]) {
    const line = tally(list, key).map(([v, n]) => `${v} ×${n}`).join(", ");
    console.log(s, key, "→", line);
    html += `<p><b>${key}:</b> ${line.replace(/</g, "&lt;")}</p>`;
  }
}
writeFileSync(join(dir, "index.html"), html);
writeFileSync(join(dir, "facts.json"), JSON.stringify(rows, null, 2));
