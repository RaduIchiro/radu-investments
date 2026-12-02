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
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Plex;src:url(${font("ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2")})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f3f3f1;color:#1b1b1f;font-family:Poppins;position:relative;overflow:hidden}
.bar{position:absolute;inset:0 0 auto;height:40px;border-bottom:1px solid rgba(0,0,0,.08);display:flex;align-items:center;gap:18px;padding:0 26px;font-size:17px;font-weight:600}
.bar span{font-weight:400;color:#64646c}
h1{position:absolute;left:0;right:0;top:120px;text-align:center;font-size:132px;line-height:.98;letter-spacing:-.055em;font-weight:600}
.sel{position:relative;background:#cfe1ff;padding:0 8px}
.sel:before,.sel:after{content:"";position:absolute;width:5px;background:#2f6feb;top:4px;bottom:-4px;border-radius:3px}
.sel:before{left:-3px}.sel:after{right:-3px}
.h{position:absolute;width:20px;height:20px;border-radius:50%;background:#2f6feb}
p{position:absolute;left:0;right:0;top:420px;text-align:center;font-size:26px;color:#64646c;font-weight:400}
.dock{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);display:flex;gap:12px;padding:10px 12px;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:24px;box-shadow:0 12px 32px rgba(0,0,0,.1)}
.dock i{display:block;width:58px;height:58px;border-radius:14px}
.mono{position:absolute;right:26px;top:10px;font-family:Plex;font-size:16px;color:#1b1b1f}
</style></head><body>
<div class="bar">RN <span>Long-term portfolio</span></div><div class="mono">Nagoya · Interactive Brokers</div>
<h1><span class="sel">long-term</span><br>portfolio</h1>
<div class="h" style="left:266px;top:84px"></div><div class="h" style="left:916px;top:272px"></div>
<p>Radu Ichiro Serban Nakamura · performance vs MSCI World, in %</p>
<div class="dock"><i style="background:#2f6feb"></i><i style="background:#2c9a5c"></i><i style="background:#f2b532"></i><i style="background:#e9679a"></i><i style="background:#1b1b1f"></i></div>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og-image.png" });
await browser.close();
console.log("✔ public/og-image.png");
