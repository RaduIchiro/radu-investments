/**
 * node scripts/og-image.mjs (after `npm run build`) draws public/og-image.png (1200×630), the preview
 * shown when the link is shared. It photographs the real home page, day theme, without the
 * performance card: no figure, so it never goes out of date.
 */
import puppeteer from "puppeteer-core";
import { preview } from "vite";

const server = await preview({ preview: { port: 4179, strictPort: true, host: "127.0.0.1" } });
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--hide-scrollbars"] });
try {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1200, height: 630 });
  await page.evaluateOnNewDocument(() => localStorage.setItem("theme", "light"));
  await page.goto("http://127.0.0.1:4179/", { waitUntil: "networkidle0" });
  await page.addStyleTag({
    content: `header, nav, [class*=_card_], [class*=_tags_], [class*=_guide_], [class*=_flock_] { display: none !important }
      [class*=_title_] { font-size: 104px !important }
      [class*=_lede_] { font-size: 27px !important; max-width: none !important; opacity: 1 !important; white-space: nowrap }`
  });
  await page.evaluate(async () => {
    document.querySelector("[class*=_lede_]").textContent = "Radu Ichiro Serban Nakamura, performance against the MSCI World, in %";
    scrollTo(0, 0);
    await document.fonts.ready;
  });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: "public/og-image.png" });
  console.log("✔ public/og-image.png");
} finally {
  await browser.close();
  await server.close();
}
