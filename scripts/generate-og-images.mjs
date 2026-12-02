/**
 * Genera las 8 imágenes Open Graph (1200×630) en public/assets/og/: hub, usl, mexico, cac, 5020, chile,
 * argentina y lreg. Identidad Beyonder + logo correspondiente + nombre de la región + «Wrapped 2026» con
 * la paleta del proyecto. Renderiza HTML local con Playwright (Microsoft Edge instalado).
 *
 * Uso: node scripts/generate-og-images.mjs
 * Los textos y los colores salen de la configuración regional (src/data/regions.ts) y de src/data/seo.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/assets/og');
const url = (rel) => pathToFileURL(path.join(ROOT, 'public', rel)).href;

// Node 22 ejecuta TypeScript con eliminación de tipos: reutilizamos la configuración regional.
const { REGIONS, LREG_REGION } = await import(pathToFileURL(path.join(ROOT, 'src/data/regions.ts')).href);

const PAGES = [
  {
    slug: 'hub',
    name: 'Sony Music × Beyonder',
    bg: '#080816',
    ink: '#F6F6F6',
    accent: '#AAE800',
    shape: '#DF1A90',
    logo: '/assets/branding/logo-sony-music.png',
    wide: false,
    kicker: 'Seis regiones · seis historias',
  },
  ...[...REGIONS, LREG_REGION].map((r) => ({
    slug: r.path,
    name: r.name,
    bg: r.theme.surface,
    ink: r.theme.ink,
    accent: r.theme.accent,
    shape: r.id === 'usl' || r.id === 'argentina' ? '#8A008A' : '#DF1A90',
    logo: r.logo.src,
    wide: r.logo.wide,
    kicker: r.id === 'lreg' ? 'Tu año con Beyonder' : 'Tu año con Beyonder',
  })),
];

const dark = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum < 0.5;
};

const fontFace = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url('${url('/assets/fonts/' + file)}') format('woff2')}`;

const html = (p) => {
  const isDark = dark(p.bg);
  // Los logos y el wordmark de Beyonder son oscuros sobre transparente: se invierten sobre fondos oscuros.
  const inv = isDark ? 'filter:invert(1)' : '';
  // La paleta del disco: el centro es blanco (b negra y punto rosa) como en el favicon.
  return `<!doctype html><meta charset="utf-8"><style>
${fontFace('Unbounded', 700, 'unbounded-700.woff2')}
${fontFace('Unbounded', 300, 'unbounded-300.woff2')}
${fontFace('Poppins', 600, 'poppins-600.woff2')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${p.bg};color:${p.ink};font-family:Poppins,sans-serif;position:relative}
.star{position:absolute;left:640px;top:36px;width:130px;height:130px;background:${p.accent};clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.blob{position:absolute;right:400px;bottom:-190px;width:300px;height:300px;background:${p.shape};border-radius:46% 54% 60% 40%/52% 40% 60% 48%;opacity:.95}
.disc{position:absolute;right:-70px;top:75px;width:480px;height:480px;border-radius:50%;background:repeating-radial-gradient(circle,#0b0b1c 0 3px,#17172e 3px 6px);box-shadow:0 0 0 6px #05050f,0 24px 60px rgba(0,0,0,.45)}
.disc::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 20%,rgba(255,255,255,.16) 25%,transparent 32% 70%,rgba(255,255,255,.12) 76%,transparent 84%)}
.lab{position:absolute;inset:31%;border-radius:50%;background:#F6F6F6;display:grid;place-items:center}
.lab img{width:60%}
.dot{position:absolute;right:8%;bottom:8%;width:54px;height:54px;border-radius:50%;background:#DF1A90}
.wm{position:absolute;left:64px;top:52px;height:44px;${inv}}
.col{position:absolute;left:64px;top:140px;width:660px}
.kick{font-size:24px;font-weight:600;opacity:.8;letter-spacing:.02em}
h1{font:700 100px/1 Unbounded,sans-serif;text-transform:uppercase;margin-top:8px;letter-spacing:-.01em}
h1 span{font-weight:300;letter-spacing:.1em;display:block;font-size:96px}
.reg{margin-top:26px;display:flex;align-items:center;gap:22px}
.reg img{height:${p.wide ? 52 : 64}px;${inv}}
.reg b{font:700 34px/1.1 Unbounded,sans-serif;text-transform:uppercase;max-width:420px}
.chip{display:inline-block;margin-top:22px;background:${p.accent};color:${isDark ? '#080816' : '#080816'};border-radius:99px;padding:9px 22px;font-weight:700;font-size:22px}
</style>
<div class="blob"></div><div class="star"></div>
<div class="disc"><div class="lab"><img src="${url('/assets/branding/beyonder-b.png')}"></div><div class="dot"></div></div>
<img class="wm" src="${url('/assets/branding/beyonder-logo.png')}">
<div class="col">
  <div class="kick">${p.kicker}</div>
  <h1>Wrapped<span>2026</span></h1>
  <div class="reg"><img src="${url(p.logo)}"><b>${p.name}</b></div>
</div>`;
};

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const p of PAGES) {
  const file = path.join(OUT, `${p.slug}.html`);
  fs.writeFileSync(file, html(p));
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, `${p.slug}.png`), type: 'png' });
  fs.unlinkSync(file);
  console.log('og', p.slug, fs.statSync(path.join(OUT, `${p.slug}.png`)).size, 'bytes');
}
await browser.close();
