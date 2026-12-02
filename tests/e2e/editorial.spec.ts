import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { BEYOND_BORDERS, REGION_EDITORIAL } from '../../src/data/editorial/registry';
import {
  isEntryVisible,
  toPublicBeyondBorders,
  toPublicRegion,
} from '../../src/data/editorial/publish';
import type { RegionId } from '../../src/types/region';

const ROUTES: { id: RegionId; path: string; cards: number; bb: number }[] = [
  { id: 'usl', path: 'usl', cards: 9, bb: 6 },
  { id: 'mexico', path: 'mexico', cards: 10, bb: 8 },
  { id: 'cac', path: 'cac', cards: 12, bb: 9 },
  { id: 'records5020', path: '5020', cards: 10, bb: 9 },
  { id: 'chile', path: 'chile', cards: 11, bb: 10 },
  { id: 'argentina', path: 'argentina', cards: 10, bb: 9 },
];

const ORIGIN_OF: Record<RegionId, string> = {
  usl: 'US Latin',
  mexico: 'México',
  cac: 'Centroamérica y Caribe',
  records5020: '5020 Records',
  chile: 'Chile',
  argentina: 'Argentina',
};

async function open(page: Page, p: string) {
  await page.goto(`/${p}`);
  await page.getByRole('button', { name: 'Continuar sin música' }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
}

test('registro: 67 selecciones aprobadas (9/10/12/11/11/14)', () => {
  const sel = (id: RegionId) =>
    REGION_EDITORIAL[id].entries.reduce((n, e) => n + (e.selectionCount ?? 1), 0);
  expect(ROUTES.map((r) => sel(r.id))).toEqual([9, 10, 12, 11, 11, 14]);
  // Beyond Borders (fase 06): 10 visibles + BOM Landing secreta bloqueada
  expect(BEYOND_BORDERS).toHaveLength(11);
  expect(BEYOND_BORDERS.find((b) => b.id === 'bb-morphys-club')?.authorizedException).toBe(true);
});

for (const r of ROUTES) {
  test(`/${r.path}: Our Greatest Hits, ocultas y Beyond Borders filtrado`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await open(page, r.path);
    const gh = page.locator('section.gh');
    await expect(gh).toBeVisible();
    const pub = toPublicRegion(REGION_EDITORIAL[r.id]);
    await expect(gh.locator('h2')).toHaveText(pub.intro.headline);
    const cards = gh.locator('.icr-grp:not([inert]) .hc');
    await expect(cards).toHaveCount(r.cards);
    expect(pub.highlights).toHaveLength(r.cards);

    const text = (await page.locator('.bw').innerText()).toLowerCase();
    // Las entradas ocultas (sin confirmación) no aparecen
    for (const e of REGION_EDITORIAL[r.id].entries.filter((x) => !isEntryVisible(x))) {
      expect(text, e.id).not.toContain(e.description.toLowerCase());
    }
    // CTA solo con URL verificada, nueva pestaña segura
    for (const a of await gh.locator('a[href^="http"]').all()) {
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      expect(await a.getAttribute('aria-label')).toMatch(/pestaña nueva/);
    }
    expect(await gh.locator('a[href*="asana.com"], a[href*="canva"]').count()).toBe(0);

    // Beyond Borders: sin proyectos de la propia región
    const bb = page.locator('section.bb');
    // Beyond Borders es un carrusel infinito: se cuenta solo el primer grupo (los demás son clones inertes)
    await expect(bb.locator('.icr-grp:not([inert]) .bb-card')).toHaveCount(r.bb);
    const origins = await bb.locator('.icr-grp:not([inert]) .bb-origin').allInnerTexts();
    expect(origins.every((o) => !o.includes(ORIGIN_OF[r.id]))).toBe(true);
    await expect(bb).toContainText('¿Qué crearemos juntos en 2027?');
    expect(text).not.toContain('viste a paloma');
    expect(text).toContain('póntelo en la lengua');
    expect(errors).toEqual([]);
  });
}

test('Beyond Borders: el catálogo público no incluye bloqueados ni condicionados', () => {
  const ids = toPublicBeyondBorders(BEYOND_BORDERS).map((p) => p.id);
  expect(ids).not.toContain('bb-bom-landing-secreta'); // sin autorización de difusión
  expect(ids).not.toContain('bb-natanael-cano-preventa'); // retirado de Beyond Borders
  for (const id of ['bb-bom-bailar-o-morir', 'bb-morphys-club', 'bb-pedro-suarez-vertiz-30']) {
    expect(ids).toContain(id);
  }
  expect(ids).toHaveLength(10);
});

test('CAC: dos newsletters semanales separadas, sistema geolocalizado y sin totales en disputa', async ({
  page,
}) => {
  await open(page, 'cac');
  const tb = page.locator('section.tb').first();
  await expect(tb).toContainText('Dos newsletters. Una misma pasión por la música.');
  await expect(tb.locator('.tb-card')).toHaveCount(2);
  await expect(tb).toContainText('Sony Music CAC Weekly Newsletter');
  await expect(tb).toContainText('Filtr CAC Weekly Newsletter');
  await expect(tb).toContainText('correos propios de cada campaña');
  await expect(page.locator('section.tb').nth(1)).toContainText('Una landing, múltiples mercados.');
  // Fase 08: Sam conserva las cifras agregadas de CAC; se muestran como «reportadas», sin recalcularlas
  const totals = page.locator('section[aria-label="Los números del año"]');
  await expect(totals).toContainText('163,222');
  await expect(totals).toContainText('20,671');
  await expect(totals).toContainText('reportadas');
  await expect(page.locator('section.gh')).toContainText('SomosFiltr');
});

test('Chile: newsletter semanal destacada sin afirmar número de envíos', async ({ page }) => {
  await open(page, 'chile');
  const feat = page.locator('section.gh .icr-grp:not([inert]) .hc').first();
  await expect(feat).toContainText('Weekly Newsletters');
  await expect(feat.locator('.hl-weeks li.on')).toHaveCount(11);
  await expect(page.locator('section.gh h2')).toHaveText('Viernes tras viernes.');
  const text = await page.locator('section.gh').innerText();
  expect(text).not.toMatch(/\b47\b/);
});

test('cifras en disputa ocultas: México (pico de mensajes) y 5020 (Grammy)', async ({ page }) => {
  await open(page, 'mexico');
  await expect(page.locator('.pbub')).toContainText('El mes más conversado fue mayo');
  expect(await page.locator('.pbub').innerText()).not.toContain('794');
  await open(page, '5020');
  const g = page.locator('section[aria-label="Latin Grammy 2026"]');
  await expect(g).toContainText('CA7RIEL & PACO AMOROSO', { ignoreCase: true });
  // Fase 06: 3 categorías confirmadas (Variety y prensa) → «3 premios»
  await expect(g.locator('.gn')).toContainText('3 premios');
});

const TEAM_SIZE: Record<string, number> = {
  usl: 5,
  mexico: 4,
  cac: 4,
  '5020': 1,
  chile: 1,
  argentina: 2,
};

for (const r of ROUTES) {
  test(`/${r.path}: The People Behind the Music y Achievement Card (post + stories)`, async ({
    page,
  }) => {
    await open(page, r.path);
    // Premios individuales: equitativos y sin cifras
    const team = page.locator('section.team');
    await expect(team.locator('h2')).toHaveText('The People Behind the Music');
    const cards = team.locator('.aw-card');
    await expect(cards).toHaveCount(TEAM_SIZE[r.path]);
    for (const c of await cards.all()) {
      await expect(c.locator('.aw-name')).not.toBeEmpty();
      await expect(c.locator('.aw-title')).not.toBeEmpty();
      await expect(c.locator('.aw-ded')).not.toBeEmpty();
      // Sin cifras (el nombre del sello «5020 Records» no cuenta)
      expect((await c.locator('.aw-ded').innerText()).replace('5020', '')).not.toMatch(/\d/);
    }
    const text = (await page.locator('.bw').innerText()).toLowerCase();
    expect(text).not.toContain('mensajes en asana');
    expect(text).not.toMatch(/\d+% de todo lo que/);

    // Achievement Card antes de los stickers, con preview y dos PNG
    const order = await page
      .locator('section.ach, section.stk-s')
      .evaluateAll((els) => els.map((e) => e.className));
    expect(order[0]).toContain('ach');
    const ach = page.locator('section.ach');
    await ach.scrollIntoViewIfNeeded();
    await expect(ach.locator('.ach-prev img')).toBeVisible({ timeout: 15000 });
    for (const [name, w, h] of [
      ['Descargar reconocimiento', 1080, 1350],
      ['Descargar para Stories', 1080, 1920],
    ] as const) {
      const [dl] = await Promise.all([
        page.waitForEvent('download'),
        ach.getByRole('button', { name }).click(),
      ]);
      expect(dl.suggestedFilename()).toMatch(/^beyonder-wrapped-2026-.+.png$/);
      const buf = fs.readFileSync(await dl.path());
      expect(buf.subarray(1, 4).toString()).toBe('PNG');
      expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([w, h]);
    }
  });
}

test('mobile: Greatest Hits y Beyond Borders sin desbordes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const p of ['argentina', 'chile']) {
    await open(page, p);
    const bb = page.locator('section.bb');
    await bb.scrollIntoViewIfNeeded();
    const boxes = await bb
      .locator('.icr-grp:not([inert]) .bb-card')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    // Carrusel: tarjetas de 270–320 px que no se estrechan
    expect(Math.min(...boxes)).toBeGreaterThan(270);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  }
});

test('el build no contiene datos editoriales internos ni entradas ocultas', () => {
  const dir = path.resolve('dist/static');
  const js = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
  for (const s of [
    'sourceStatus',
    'Entregada según',
    'LOCAL-CAC-PD',
    'Shopify Store',
    'Viste a Paloma',
    'asignada a',
    'USL-021',
    'statusNote',
    'grammyArtistActivity',
    'asanaTasks',
    '"ratios"',
    'mariana.moyers',
  ]) {
    expect(js, s).not.toContain(s);
  }
  // Ninguna entrada oculta llega al bundle
  for (const region of Object.values(REGION_EDITORIAL)) {
    for (const e of region.entries.filter((x) => !isEntryVisible(x))) {
      expect(js, e.id).not.toContain(e.id);
    }
  }
  // Los originales y los documentos editoriales no se publican
  const all = fs.readdirSync(path.resolve('dist'), { recursive: true }).map(String);
  expect(all.some((f) => /\.(xlsx|md|docx)$/i.test(f) || f.includes('references'))).toBe(false);
});

test('stickers de WhatsApp: chips por persona, 7 stickers y descarga ZIP', async ({ page }) => {
  // Edge en Windows soporta Web Share con archivos (abriría la hoja del sistema): se fuerza la ruta ZIP.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'canShare', { value: undefined }),
  );
  await open(page, 'usl');
  const s = page.locator('section.stk-s');
  await s.scrollIntoViewIfNeeded();
  await expect(s).toContainText('Stickers para WhatsApp');
  await expect(s.locator('.chips button')).toHaveCount(5);
  await expect(s.locator('.sg img')).toHaveCount(7);
  const first = await s.locator('.sg img').first().getAttribute('alt');
  await s.locator('.chips button').nth(1).click();
  await expect(s.locator('.sg img').first()).not.toHaveAttribute('alt', first ?? '');
  await expect(s.locator('.sg img')).toHaveCount(7);
  const name = (await s.locator('.chips button').nth(1).innerText()).trim();
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    s.getByRole('button', { name: /Descargar stickers/ }).click(),
  ]);
  expect(dl.suggestedFilename()).toBe(`stickers-${name.toLowerCase()}.zip`);
  const buf = fs.readFileSync(await dl.path());
  expect(buf.readUInt32LE(0)).toBe(0x04034b50);
  expect(buf.toString('latin1')).toContain(`sticker-${name.toLowerCase()}-7.`);
});
