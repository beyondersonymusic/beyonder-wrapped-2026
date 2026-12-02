import { expect, test, type Locator, type Page } from '@playwright/test';
import { SEO_PAGES } from '../../src/data/seo';

/**
 * Fase 08 — integración de Sam: estadísticas, LREG, lanzamientos globales, carruseles, metadatos OG
 * y regalos descargables.
 */
const SKIP = /Continuar sin música|Continue without music/;
const START = /Comenzar mi Wrapped|Start my Wrapped/;
const PATHS = ['usl', 'mexico', 'cac', '5020', 'chile', 'argentina'] as const;

/** Actividades y mensajes de Sam (D.tasks / D.comments) y lanzamientos globales (D.gl.n / D.glob.tot). */
const EXPECTED: Record<string, { tasks: number; comments: number; globals: number | null }> = {
  usl: { tasks: 393, comments: 1684, globals: 60 },
  mexico: { tasks: 301, comments: 2516, globals: 46 },
  cac: { tasks: 151, comments: 717, globals: 25 },
  '5020': { tasks: 68, comments: 257, globals: null },
  chile: { tasks: 71, comments: 287, globals: 6 },
  argentina: { tasks: 47, comments: 149, globals: 10 },
  lreg: { tasks: 1031, comments: 5610, globals: 147 },
};

async function open(page: Page, path: string, lang?: 'es' | 'en') {
  if (lang) await page.addInitScript((l) => localStorage.setItem('bw26:lang', l), lang);
  await page.goto(`/${path}`);
  const skip = page.getByRole('button', { name: SKIP });
  if (await skip.count()) await skip.click();
  else await page.getByRole('button', { name: START }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
}

const offsetX = (track: Locator) =>
  track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

/* ---------------- Rutas y estadísticas ---------------- */

for (const path of [...PATHS, 'lreg']) {
  test(`/${path}: estadísticas de Sam (actividades, mensajes y lanzamientos globales)`, async ({
    page,
  }) => {
    const { tasks, comments, globals } = EXPECTED[path];
    await open(page, path);
    // Actividades: el contador de la diapositiva «Hicimos…»
    await expect(page.locator('section.s [data-c]').first()).toHaveAttribute(
      'data-c',
      String(tasks),
    );
    // Mensajes: «N mensajes de ida y vuelta»
    const rally = page.locator('section[aria-label="El peloteo"] h2');
    await expect(rally).toContainText(comments.toLocaleString('es-MX'));
    // Lanzamientos globales: visibles con el total de Sam, o sección oculta si no aplica
    const gl = page.locator('section.gl');
    if (globals === null) await expect(gl).toHaveCount(0);
    else {
      await expect(gl).toHaveCount(1);
      await expect(gl.locator('.gl-lead')).toContainText(`${globals} actividades`);
    }
  });
}

test('categorías: newsletters semanales y de campaña separadas; suman las actividades', async ({
  page,
}) => {
  await open(page, 'chile');
  const totals = page.locator('section[aria-label="Los números del año"]');
  await expect(totals).toContainText('Newsletter semanal');
  await expect(totals).toContainText('Newsletter de campaña');
  await expect(totals).toContainText('71 actividades entregadas');
  await expect(totals).toContainText('tareas de Asana'); // conteo distinto al de actividades
});

test('CAC: cifras agregadas reportadas por Sam (sin recalcular) y sin rankings individuales', async ({
  page,
}) => {
  await open(page, 'cac');
  const totals = page.locator('section[aria-label="Los números del año"]');
  await expect(totals).toContainText('163,222');
  await expect(totals).toContainText('20,671');
  await expect(totals).toContainText('reportadas');
});

/* ---------------- LREG ---------------- */

test('/lreg: no está en el hub, se inicia sin música y conserva las secciones de Sam', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('a[href="/lreg"]')).toHaveCount(0);
  await expect(page.getByText(/LREG|Oficina Regional/)).toHaveCount(0);

  const mp3: string[] = [];
  page.on('request', (r) => r.url().endsWith('.mp3') && mp3.push(r.url()));
  await page.goto('/lreg');
  await expect(page.getByRole('button', { name: SKIP })).toHaveCount(0);
  await expect(page.getByText('Esta experiencia se inicia sin música.')).toBeVisible();
  await page.getByRole('button', { name: START }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
  // El <audio> global existe pero sin pista cargada y sin reproductor visible
  expect(await page.locator('audio').evaluate((a) => a.getAttribute('src'))).toBeNull();
  await expect(page.locator('.fixed.z-50')).toHaveCount(0); // ningún reproductor flotante
  expect(mp3).toEqual([]);

  for (const label of [
    'El año de cada región 🌎',
    'Lo que se entregó en cada región 📊',
    'Lo que sacamos al mundo 📱',
    'Lanzamientos globales',
    'Latin Grammy 2026',
    'Lo que armamos juntos ✨',
    'Regional Achievement Card',
    'Stickers para WhatsApp',
  ]) {
    await expect(page.locator(`section.s[aria-label="${label}"]`)).toHaveCount(1);
  }
  // Los enlaces de los Artifacts de Sam se sustituyen por nuestras rutas
  const hrefs = await page
    .locator('.lr-regs a')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs).toEqual(['/usl', '/mexico', '/cac', '/5020', '/chile', '/argentina']);
  expect(await page.content()).not.toContain('claude.ai/artifact');
});

test('/lreg en inglés: secciones nuevas traducidas', async ({ page }) => {
  await open(page, 'lreg', 'en');
  await expect(page.locator('section.gl h2')).toHaveText(/From the world to every region/);
  await expect(page.locator('.lr-regs h2')).toHaveText(/Each region’s year/);
  await expect(page.locator('.lr-collab h2')).toHaveText(/What we built together/);
});

test('Wrapped regional en inglés: lanzamientos globales traducidos', async ({ page }) => {
  await open(page, 'argentina', 'en');
  await expect(page.locator('section.gl h2')).toHaveText(/From the world to Argentina/);
  await expect(page.locator('.glc').first()).toContainText('activities in Argentina');
});

test('lanzamientos globales: las versiones de otros países no se presentan como campaña local', async ({
  page,
}) => {
  await open(page, 'argentina');
  const links = await page.locator('section.gl .icr-meas .glc').evaluateAll((cards) =>
    cards.map((c) => ({
      artist: c.querySelector('.glc-ar')?.textContent,
      cta: c.querySelector('.hc-cta')?.textContent?.trim(),
      href: c.querySelector('.hc-cta')?.getAttribute('href'),
      note: c.querySelector('.glc-note')?.textContent,
    })),
  );
  // Leon Bridges: enlace -mx heredado sustituido por la campaña de Argentina (-ar)
  const leon = links.find((l) => l.artist === 'LEON BRIDGES' || /leon bridges/i.test(l.artist!));
  expect(leon?.href).toContain('-ar');
  expect(leon?.cta).toBe('Ver campaña ↗');
  // Addison Rae: solo existe la versión de México → se identifica como tal
  const addison = links.find((l) => /addison/i.test(l.artist!));
  expect(addison?.cta).toMatch(/Ver versión de/);
  expect(addison?.note).toMatch(/no a la campaña local/);
});

/* ---------------- Carruseles ---------------- */

test('Beyond Borders: carrusel infinito con controles, arrastre y filtrado por región', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'argentina');
  const bb = page.locator('section.bb');
  await bb.scrollIntoViewIfNeeded();
  await expect(bb.locator('.icr')).toHaveCount(1);
  await expect(bb.locator('.bb-grid')).toHaveCount(0);
  // 10 proyectos visibles menos los de la propia región (Argentina: 9)
  await expect(bb.locator('.icr-meas .bb-card')).toHaveCount(9);
  // .icr-meas es la lista completa (inerte e invisible): se lee con textContent
  const titles = await bb
    .locator('.icr-meas .bb-card h3')
    .evaluateAll((els) => els.map((e) => e.textContent ?? ''));
  expect(titles.join('|')).not.toMatch(/Bailar o Morir/i);
  expect(titles.join('|')).toMatch(/Morphy/i);
  for (const name of [
    /30 años de Póntelo/i,
    /Shakira FC/i,
    /La Vida Era Más Corta/i,
    /Crea tu Fulanito/i,
    /La Parranda/i,
    /Morphy/i,
  ])
    expect(titles.join('|')).toMatch(name);

  const track = bb.locator('.icr-track');
  await page.mouse.move(2, 2);
  // Botones
  await page.evaluate(() =>
    (document.querySelector('.bb .icr-ctl button.main') as HTMLElement).click(),
  ); // pausa
  const x0 = await offsetX(track);
  await bb.getByRole('button', { name: 'Siguiente' }).click();
  await expect.poll(() => offsetX(track)).toBeLessThan(x0 - 200);
  // Arrastre con ratón: sin saltos y sin autodesplazamiento durante el gesto
  const vp = bb.locator('.icr-vp');
  const box = (await vp.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.waitForTimeout(500);
  const before = await offsetX(track);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 120, cy, { steps: 6 });
  const mid = await offsetX(track);
  await page.waitForTimeout(400);
  expect(Math.abs((await offsetX(track)) - mid)).toBeLessThan(1); // quieto mientras se arrastra
  await page.mouse.up();
  expect(mid).toBeLessThan(before - 80);
});

test('carrusel: el gesto vertical queda para el navegador (touch-action pan-y) y respeta reduced-motion', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 800 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await open(page, 'argentina');
  const bb = page.locator('section.bb');
  await bb.scrollIntoViewIfNeeded();
  const style = await bb.locator('.icr-vp').evaluate((el) => ({
    ta: getComputedStyle(el).touchAction,
    ob: getComputedStyle(el).overscrollBehaviorX,
  }));
  expect(style.ta).toBe('pan-y');
  expect(style.ob).toBe('contain');
  // reduced-motion: arranca en pausa y no se mueve solo
  await expect(bb.locator('.icr')).toHaveAttribute('data-paused', 'true');
  const track = bb.locator('.icr-track');
  const x0 = await offsetX(track);
  await page.waitForTimeout(1200);
  expect(await offsetX(track)).toBe(x0);
  await ctx.close();
});

test('lanzamientos globales: con pocas tarjetas la fila es estática (sin bucle ni duplicados)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'chile');
  const gl = page.locator('section.gl');
  await gl.scrollIntoViewIfNeeded();
  await expect(gl.locator('.icr-track .glc').first()).toBeVisible();
  const cards = await gl.locator('.glc').count();
  const real = await gl.locator('.icr-meas .glc').count();
  if (cards === real) {
    await expect(gl.locator('.icr')).toHaveAttribute('data-static', 'true');
    await expect(gl.locator('.icr-ctl')).toBeHidden();
  }
});

/* ---------------- Responsive ---------------- */

for (const width of [320, 360, 375, 390, 430]) {
  test(`mobile ${width}px: sin desbordes horizontales en los siete Wrapped`, async ({
    browser,
  }) => {
    const ctx = await browser.newContext({
      viewport: { width, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    for (const path of [...PATHS, 'lreg']) {
      await open(page, path);
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 700) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(25);
      }
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${path}@${width}`).toBeLessThanOrEqual(0);
    }
    await ctx.close();
  });
}

/* ---------------- Descargas ---------------- */

test('LREG: Regional Achievement Card (PNG 1080×1350 y 1080×1920) y stickers (ZIP)', async ({
  page,
}) => {
  await open(page, 'lreg');
  const ach = page.locator('section.ach');
  await ach.scrollIntoViewIfNeeded();
  await expect(ach.locator('.ach-prev img')).toBeVisible({ timeout: 30_000 });
  for (const [name, w, h] of [
    ['Descargar reconocimiento', 1080, 1350],
    ['Descargar para Stories', 1080, 1920],
  ] as const) {
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      ach.getByRole('button', { name }).click(),
    ]);
    expect(dl.suggestedFilename()).toMatch(/^beyonder-wrapped-2026-lreg-.*\.png$/);
    const path = await dl.path();
    const fs = await import('node:fs');
    const buf = fs.readFileSync(path!);
    expect(buf.readUInt32BE(16)).toBe(w);
    expect(buf.readUInt32BE(20)).toBe(h);
  }
  const stk = page.locator('section.stk-s');
  await stk.scrollIntoViewIfNeeded();
  await expect(stk.locator('.sg img')).toHaveCount(7, { timeout: 30_000 });
  await expect(stk.locator('.chips button')).toHaveText(['Jose', 'Adri']);
});

/* ---------------- Open Graph (peticiones HTTP directas, sin JavaScript) ---------------- */

const attr = (html: string, key: string, value: string) => {
  const m = html.match(new RegExp(`<meta[^>]*${key}="${value}"[^>]*content="([^"]*)"`));
  return m?.[1];
};

for (const seo of SEO_PAGES) {
  test(`OG ${seo.route}: metadatos en el HTML inicial (sin ejecutar JS)`, async ({ request }) => {
    const res = await request.get(seo.route);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/html');
    const html = await res.text();
    expect(html).toContain(`<title>${seo.title}</title>`);
    expect(attr(html, 'name', 'description')).toBe(seo.description);
    expect(attr(html, 'property', 'og:title')).toBe(seo.title);
    expect(attr(html, 'property', 'og:description')).toBe(seo.description);
    expect(attr(html, 'property', 'og:type')).toBe('website');
    expect(attr(html, 'property', 'og:image:width')).toBe('1200');
    expect(attr(html, 'property', 'og:image:height')).toBe('630');
    expect(attr(html, 'name', 'twitter:card')).toBe('summary_large_image');
    expect(attr(html, 'name', 'robots')).toBe('noindex, nofollow');
    // URLs absolutas con el dominio del proyecto
    const url = attr(html, 'property', 'og:url')!;
    const image = attr(html, 'property', 'og:image')!;
    expect(url).toMatch(/^https:\/\/[^/]+(\/.*)?$/);
    expect(new URL(url).pathname).toBe(seo.route);
    expect(image).toMatch(/^https:\/\/[^/]+\/assets\/og\/[a-z0-9]+\.png$/);
    expect(attr(html, 'name', 'twitter:image')).toBe(image);
    expect(html).toContain('id="root"');
    // La imagen existe y mide 1200×630 (se pide al servidor local por su ruta)
    const img = await request.get(new URL(image).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()['content-type']).toContain('image/png');
    const buf = await img.body();
    expect(buf.length).toBeLessThan(300_000);
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
  });
}

test('rutas desconocidas siguen cayendo en la SPA (404 propio) sin romper recursos', async ({
  page,
  request,
}) => {
  await page.goto('/no-existe');
  await expect(page.getByText('Este disco no está en la colección')).toBeVisible();
  expect((await request.get('/assets/branding/beyonder-logo.png')).status()).toBe(200);
  expect((await request.get('/robots.txt')).status()).toBe(200);
});
