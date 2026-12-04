/**
 * Imagen Open Graph (1200×630) de la presentación independiente /gracias-2026-beyonder →
 * public/assets/og/gracias-2026-beyonder.png. Mismo método que generate-og-images.mjs (HTML local + Edge),
 * sin tocar las 8 imágenes de los Wrapped. Texto y logo dentro del cuadrado central 630×630 (x 285–915).
 *
 * Uso: node scripts/generate-og-gracias.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/assets/og');
const url = (rel) => pathToFileURL(path.join(ROOT, 'public', rel)).href;
const ff = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url('${url('/assets/fonts/' + file)}') format('woff2')}`;

const html = `<!doctype html><meta charset="utf-8"><style>
${ff('Unbounded', 700, 'unbounded-700.woff2')}
${ff('Poppins', 600, 'poppins-600.woff2')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#DF1A90;font-family:Poppins,sans-serif;position:relative}
.star{position:absolute;left:50px;top:44px;width:170px;height:170px;background:#AAE800;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.star.b{left:auto;right:50px;top:auto;bottom:50px;width:110px;height:110px}
.blob{position:absolute;right:-120px;top:-130px;width:340px;height:340px;background:#080816;border-radius:46% 54% 60% 40%/52% 40% 60% 48%}
.blob.b{right:auto;left:-110px;top:auto;bottom:-140px;width:300px;height:300px}
.col{position:absolute;left:285px;top:0;width:630px;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px}
h1{font:700 60px/1.04 Unbounded,sans-serif;text-transform:uppercase;color:#fff}
h1 b{color:#080816;font-weight:700}
.sub{margin-top:24px;font:700 25px/1.2 Unbounded,sans-serif;text-transform:uppercase;color:#080816}
.cap{margin-top:34px;background:#fff;border-radius:999px;padding:14px 38px;display:flex;align-items:center;justify-content:center}
.cap img{height:38px;width:auto;display:block}
</style>
<div class="blob"></div><div class="blob b"></div><div class="star"></div><div class="star b"></div>
<div class="col">
  <h1>Gracias<br>por este<br><b>2026</b></h1>
  <div class="sub">Vamos por más en 2027</div>
  <div class="cap"><img src="${url('/assets/branding/beyonder-logo.png')}" alt="Beyonder"></div>
</div>`;

fs.mkdirSync(OUT, { recursive: true });
const file = path.join(OUT, 'gracias-2026-beyonder.html');
fs.writeFileSync(file, html);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(file).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(150);
const png = path.join(OUT, 'gracias-2026-beyonder.png');
await page.screenshot({ path: png, type: 'png' });
await browser.close();
fs.unlinkSync(file);
console.log('og gracias', fs.statSync(png).size, 'bytes');
