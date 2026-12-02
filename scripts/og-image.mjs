/**
 * node scripts/og-image.mjs — draws public/og-image.png (1200×630), the preview shown when the link
 * is shared. It shows no figure, so it never goes out of date.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";

/* fonts are inlined, so the page needs no file access */
const font = (p) => `data:font/woff2;base64,${readFileSync(resolve("node_modules/@fontsource", p)).toString("base64")}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Limelight;src:url(${font("limelight/files/limelight-latin-400-normal.woff2")})}
@font-face{font-family:Josefin;src:url(${font("josefin-sans/files/josefin-sans-latin-400-normal.woff2")})}
@font-face{font-family:Plex;src:url(${font("ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#121110;color:#efe6d2;font-family:Josefin;position:relative;overflow:hidden}
.frame{position:absolute;inset:28px;border:1px solid rgba(201,162,74,.55)}
.frame2{position:absolute;inset:36px;border:1px solid rgba(201,162,74,.25)}
.in{position:absolute;left:96px;right:96px;top:92px}
.eye{color:#c9a24a;letter-spacing:.3em;font-size:22px}
h1{font-family:Limelight;font-weight:400;font-size:96px;line-height:1.02;margin:22px 0 26px}
.rule{height:5px;border-top:1px solid rgba(201,162,74,.7);border-bottom:1px solid rgba(201,162,74,.35);width:620px}
p{margin-top:26px;font-size:30px;color:#a89e8a}
.mono{font-family:Plex;color:#c9a24a;font-size:22px;letter-spacing:.04em;position:absolute;left:96px;bottom:84px}
.rn{position:absolute;right:96px;bottom:70px;width:110px;height:110px;border:2px solid #c9a24a;color:#c9a24a;font-family:Limelight;font-size:48px;display:grid;place-items:center}
svg{position:absolute;right:96px;top:150px;opacity:.85}
</style></head><body><div class="frame"></div><div class="frame2"></div>
<svg width="300" height="150" viewBox="0 0 120 60"><g fill="none" stroke="#c9a24a" stroke-width=".8"><path d="M10 56 A50 50 0 0 1 110 56"/><path d="M26 56 A34 34 0 0 1 94 56"/><path d="M42 56 A18 18 0 0 1 78 56"/><path d="M60 56 V6"/><path d="M60 56 L25 21"/><path d="M60 56 L95 21"/><path d="M60 56 L12 40"/><path d="M60 56 L108 40"/></g><path d="M60 50 l4 5 -4 5 -4 -5z" fill="#c9a24a"/></svg>
<div class="in"><div class="eye">◆ RADU ICHIRO SERBAN NAKAMURA ◆</div><h1>Long-term<br>portfolio</h1><div class="rule"></div><p>Performance vs MSCI World · Allocation · Positions</p></div>
<div class="mono">PERCENTAGES ONLY · UPDATED MONTHLY · INTERACTIVE BROKERS</div><div class="rn">RN</div></body></html>`;

const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og-image.png" });
await browser.close();
console.log("✔ public/og-image.png");
