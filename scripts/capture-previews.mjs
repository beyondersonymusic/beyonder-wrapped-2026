/**
 * Captura previews reales (390×693, 9:16) de landings PÚBLICAS verificadas para las tarjetas.
 * Uso: node scripts/capture-previews.mjs <carpeta-salida>. Revisar cada captura antes de usarla
 * (sin datos personales, códigos ni contenido confidencial). Requiere Microsoft Edge.
 */
import { chromium } from '@playwright/test';
const out = process.argv[2];
const list = [
  ['usl', 'oscar-maydon-postcards', 'https://sme.wyng.com/6a58764fd05ac9b5059ee76f'],
  ['usl', 'milo-j-lvemc-tour', 'https://sme.wyng.com/6a56977a9c04d9b2bc7cdbbf'],
  ['usl', 'mariangela-956-fm', 'https://sme.wyng.com/6aa8cfccc9de9d93eae2799c'],
  ['usl', 'pedro-capo-fulanito', 'https://sme.wyng.com/6ac71c956a48c0fdf2b73bc9'],
  ['usl', 'torrres-player-cards', 'https://sme.wyng.com/6ae378c55f2eaf5b92cad87b'],
  ['usl', 'victor-manuelle-la-parranda', 'https://sme.wyng.com/6ae8ed2b74b7b06b98d3f8e3'],
  ['mexico', 'lila-downs-cambias-mi-mundo', 'https://sme.wyng.com/697e8130449d45d9422dc957'],
  ['mexico', 'cri-cri-el-raton-vaquero', 'https://sme.wyng.com/69fbf81c3d2690f66179673c'],
  ['mexico', 'enanitos-verdes-ev-plus', 'https://sme.wyng.com/6a2b9554dad3be4ca148278a'],
  ['mexico', 'kenia-os-mes-kenini', 'https://sme.wyng.com/6a45c59ca30d6409e25e4449'],
  [
    'mexico',
    'natanael-cano-preventa',
    'https://forms.sonymusicfans.com/campaign/natanaelcano-formweb-2026-3/',
  ],
  ['mexico', 'becky-g-baraja-bendita', 'https://sme.wyng.com/6a855a7298e0876a369159ee'],
  ['mexico', 'midnight-generation-rooted', 'https://sme.wyng.com/6adad10b0f83a864790f77a3'],
  ['mexico', 'tombochio-next-star-drop', 'https://sme.wyng.com/6adc135c5b2d108337bfc467'],
  ['mexico', 'paloma-morphy-popup', 'https://sme.wyng.com/6af652ebda7207e02c507772'],
  ['cac', 'somosfiltr-platform', 'https://www.somosfiltr.com/cr'],
  ['cac', 'romeo-santos-box-set', 'https://sme.wyng.com/6a599d423b65af46ceee154f?country=cr'],
  ['cac', 'milo-j-vinilo', 'https://sme.wyng.com/6a7d343d5602f7eba6024c25'],
  ['cac', 'alejandro-sanz-concurso', 'https://sme.wyng.com/6ac479d0505d9ad2643381cc'],
  ['cac', 'soda-stereo-concurso', 'https://sme.wyng.com/6ac5ba24984b1daa5bed02e9'],
  ['cac', 'milo-j-lvemc-tour', 'https://sme.wyng.com/6adc3707198c1d330477dad5'],
  ['cac', 'mon-laferte-femme-fatale', 'https://sme.wyng.com/6af58b3a94c7cead1fb22b4a'],
  ['cac', 'filtr-aeropost-blind-boxes', 'https://sme.wyng.com/6af27a4bdb985bee2629f393'],
  ['records-5020', 'beele-borondo', 'https://www.borondo.world/'],
];
const browser = await chromium.launch({ channel: 'msedge' });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 693 },
  deviceScaleFactor: 2,
  locale: 'es-MX',
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 BeyonderWrappedPreview',
});
for (const [region, name, url] of list) {
  const page = await ctx.newPage();
  try {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${region}--${name}.jpg`, type: 'jpeg', quality: 82 });
    console.log('OK', region, name, res?.status(), await page.title());
  } catch (e) {
    console.log('FAIL', region, name, String(e).slice(0, 120));
  }
  await page.close();
}
await browser.close();
