/**
 * npm run screenshots — full-page captures of the production build, in every combination of
 * viewport (1440×900, 390×844), theme (dark, light) and language (en, fr). Fails if the browser
 * console reports any error or warning from the page.
 *
 * Needs the production build served locally: `npm run build && npm run preview` in another terminal
 * (or PREVIEW_URL=... to point elsewhere). Uses the Google Chrome already installed on the Mac.
 */
import { mkdirSync } from "node:fs";
import puppeteer from "puppeteer-core";

const URL = process.env.PREVIEW_URL ?? "http://localhost:4173/";
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = "screenshots";
mkdirSync(OUT, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900, isMobile: false },
  { name: "mobile", width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 }
];
const problems = [];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars"] });
for (const vp of viewports) {
  for (const theme of ["dark", "light"]) {
    for (const lang of ["en", "fr"]) {
      const page = await browser.newPage();
      const tag = `${vp.name}-${theme}-${lang}`;
      page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && problems.push(`${tag}: console ${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => problems.push(`${tag}: page error: ${e.message}`));
      page.on("requestfailed", (r) => problems.push(`${tag}: request failed: ${r.url()}`));
      await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.isMobile, hasTouch: vp.isMobile, deviceScaleFactor: vp.deviceScaleFactor ?? 1 });
      await page.evaluateOnNewDocument((t, l) => {
        localStorage.setItem("theme", t);
        localStorage.setItem("lang", l);
      }, theme, lang);
      await page.goto(URL, { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);
      /* scroll through the page so every section plays its entrance, then come back to the top */
      await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = "auto";
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      /* open the first thesis so the expanded state is captured too */
      await page.click('[aria-controls="thesis-IUSQ"]');
      await new Promise((r) => setTimeout(r, 2000));
      await page.screenshot({ path: `${OUT}/${tag}-top.png` });
      /* full page: grow the window to the page height (puppeteer's own fullPage mode drops composited layers) */
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewport({ width: vp.width, height, isMobile: vp.isMobile, hasTouch: vp.isMobile, deviceScaleFactor: vp.deviceScaleFactor ?? 1 });
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: `${OUT}/${tag}.png` });
      await page.close();
      console.log(`✔ ${tag}`);
    }
  }
}
await browser.close();

if (problems.length) {
  console.error(`✖ ${problems.length} console problem(s):\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
console.log(`✔ 8 combinations captured in ${OUT}/, 0 console errors`);
