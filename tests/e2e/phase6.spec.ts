import fs from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { REGION_EDITORIAL, BEYOND_BORDERS } from '../../src/data/editorial/registry';
import { toPublicBeyondBorders, toPublicRegion } from '../../src/data/editorial/publish';
import { audioState, startWithMusic } from './helpers';

const SKIP = /Continuar sin música|Continue without music/;
const PATHS = ['usl', 'mexico', 'cac', '5020', 'chile', 'argentina'] as const;

async function open(page: Page, path: string, lang?: 'es' | 'en') {
  if (lang) await page.addInitScript((l) => localStorage.setItem('bw26:lang', l), lang);
  await page.goto(`/${path}`);
  await page.getByRole('button', { name: SKIP }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
}

const offsetX = (track: Locator) =>
  track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

async function shown(page: Page, sel: string) {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  return el;
}

/* ---------------- Carruseles ---------------- */

test('Our Greatest Hits: carrusel infinito, controles, teclado, arrastre y sin paginación', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'chile');
  const gh = await shown(page, 'section.gh');
  const track = gh.locator('.icr-track');
  await page.mouse.move(2, 2); // fuera del carrusel: sin pausa por hover

  await expect(gh.locator('.cn, .ci')).toHaveCount(0); // sin indicador de paginación

  // Autodesplazamiento
  const x0 = await offsetX(track);
  await page.waitForTimeout(1500);
  expect(await offsetX(track)).toBeLessThan(x0 - 10);

  // Estructura del bucle: grupos duplicados inertes, periodo exacto y contenido que llena el viewport
  const geo = await gh.evaluate((root) => {
    const grps = Array.from(root.querySelectorAll<HTMLElement>('.icr-grp'));
    const vp = root.querySelector<HTMLElement>('.icr-vp')!;
    const period = grps[1].offsetLeft - grps[0].offsetLeft;
    const first = (g: HTMLElement) => g.querySelector('h3')?.textContent;
    return {
      n: grps.length,
      inert: grps.slice(1).every((g) => g.hasAttribute('inert') && g.ariaHidden === 'true'),
      period,
      width: grps[0].offsetWidth,
      same: first(grps[0]) === first(grps[1]),
      total: (root.querySelector('.icr-track') as HTMLElement).scrollWidth,
      vp: vp.clientWidth,
    };
  });
  expect(geo.n).toBeGreaterThanOrEqual(2);
  expect(geo.inert).toBe(true);
  expect(geo.same).toBe(true);
  expect(geo.period).toBe(geo.width + 16);
  expect(geo.total).toBeGreaterThanOrEqual(geo.vp + geo.period);

  // Pausa / reanudar
  await gh.getByRole('button', { name: 'Pausar desplazamiento automático' }).click();
  await page.mouse.move(2, 2);
  await expect(gh.locator('.icr')).toHaveAttribute('data-paused', 'true');
  const p0 = await offsetX(track);
  await page.waitForTimeout(1200);
  expect(await offsetX(track)).toBe(p0);

  // Siguiente / anterior / flecha del teclado (un paso = ancho de tarjeta + 16)
  const step = (await gh.locator('.icr-grp:not([inert]) .hc').first().boundingBox())!.width + 16;
  const next = gh.getByRole('button', { name: 'Siguiente' });
  await next.click();
  await page.waitForTimeout(600);
  expect(p0 - (await offsetX(track))).toBeCloseTo(step, 0);
  await gh.getByRole('button', { name: 'Anterior' }).click();
  await page.waitForTimeout(600);
  expect(await offsetX(track)).toBeCloseTo(p0, 0);
  await next.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(600);
  expect(p0 - (await offsetX(track))).toBeCloseTo(step, 0);

  // Arrastre con ratón (en pausa para aislar el movimiento manual)
  const before = await offsetX(track);
  const box = (await gh.locator('.icr-vp').boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 220, cy, { steps: 8 });
  await page.mouse.up();
  expect(before - (await offsetX(track))).toBeGreaterThan(180);

  // Reanudar
  await gh.getByRole('button', { name: 'Reanudar desplazamiento automático' }).click();
  await page.mouse.move(2, 2);
  await expect(gh.locator('.icr')).toHaveAttribute('data-paused', 'false');
  await page.waitForTimeout(3200); // espera la retención posterior al arrastre
  const r0 = await offsetX(track);
  await page.waitForTimeout(1000);
  expect(await offsetX(track)).toBeLessThan(r0);
});

test('Our Greatest Hits: ancho de tarjetas (desktop 300–340, mobile 270–310) y alturas iguales', async ({
  page,
}) => {
  for (const [w, min, max] of [
    [1440, 300, 340],
    [390, 270, 310],
  ] as const) {
    await page.setViewportSize({ width: w, height: 844 });
    await open(page, 'usl');
    const gh = await shown(page, 'section.gh');
    const sizes = await gh
      .locator('.icr-grp:not([inert]) .hc')
      .evaluateAll((els) =>
        els.map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height]),
      );
    expect(sizes.length).toBe(9);
    for (const [cw] of sizes) {
      expect(cw).toBeGreaterThanOrEqual(min);
      expect(cw).toBeLessThanOrEqual(max);
    }
    const hs = sizes.map((s) => s[1]);
    expect(Math.max(...hs) - Math.min(...hs)).toBeLessThan(1.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
});

test('prefers-reduced-motion: los carruseles arrancan en pausa y no se mueven solos', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'usl');
  for (const sel of ['section.gh', 'section[aria-label="Latin Grammy 2026"]']) {
    const s = await shown(page, sel);
    const root = s.locator('.icr');
    await expect(root).toHaveAttribute('data-paused', 'true');
    await expect(
      s.getByRole('button', { name: 'Reanudar desplazamiento automático' }),
    ).toBeVisible();
    const track = s.locator('.icr-track');
    const a = await offsetX(track);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1200);
    expect(await offsetX(track)).toBe(a);
    // los controles manuales siguen funcionando (salto instantáneo)
    await s.getByRole('button', { name: 'Siguiente' }).click();
    expect(await offsetX(track)).toBeLessThan(a - 100);
  }
});

/* ---------------- Latin Grammy ---------------- */

const SPOTIFY: Record<string, string[]> = {
  usl: [
    'https://open.spotify.com/album/0sQR1p7NyAUqMPmWdZ6UBd',
    'https://open.spotify.com/album/5AxmSsnsKHfxZeTU2n1vOk',
    'https://open.spotify.com/album/6nlTW8Ja8rG55vBZ8tWF4p',
  ],
  mexico: ['https://open.spotify.com/album/31p2i3SWxfOaoI70jPMfNI'],
  cac: ['https://open.spotify.com/album/5EZgOVl4ZDzNOc10oJwXnA'],
  '5020': ['https://open.spotify.com/track/53rDh4kB1LJyLgnxm8K6Np'],
  chile: [],
  argentina: [],
};

for (const p of PATHS) {
  test(`/${p}: Latin Grammy con enlaces de Spotify verificados`, async ({ page }) => {
    await open(page, p);
    if (p === 'chile') {
      // Chile no tiene obras premiadas ni presencia: la sección no se muestra
      await expect(page.locator('section[aria-label="Latin Grammy 2026"]')).toHaveCount(0);
      return;
    }
    const g = await shown(page, 'section[aria-label="Latin Grammy 2026"]');
    const links = g.locator('.icr-grp:not([inert]) .gc-sp, .gc-row .gc-sp');
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(SPOTIFY[p]);
    for (const a of await links.all()) {
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(a).toContainText('Escuchar en Spotify');
    }
    // Solo USL (3 obras) usa el carrusel con controles
    await expect(g.locator('.icr')).toHaveCount(p === 'usl' ? 1 : 0);
  });
}

test('Latin Grammy (USL): controles, pausa por interacción y 3 premios de CA7RIEL en 5020', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'usl');
  const g = await shown(page, 'section[aria-label="Latin Grammy 2026"]');
  const track = g.locator('.icr-track');
  await page.mouse.move(2, 2);
  const a = await offsetX(track);
  await page.waitForTimeout(1300);
  expect(await offsetX(track)).toBeLessThan(a - 10);
  // hover (ratón) pausa el movimiento
  const box = (await g.locator('.icr-vp').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(250);
  const h0 = await offsetX(track);
  await page.waitForTimeout(1000);
  expect(await offsetX(track)).toBe(h0);
  // swipe táctil emulado con eventos de puntero
  await page.mouse.move(2, 2);
  await g.locator('.icr-vp').evaluate((vp) => {
    const r = vp.getBoundingClientRect();
    const mk = (type: string, x: number) =>
      new PointerEvent(type, {
        pointerId: 7,
        pointerType: 'touch',
        clientX: x,
        clientY: r.top + 80,
        bubbles: true,
      });
    vp.dispatchEvent(mk('pointerdown', r.left + 600));
    vp.dispatchEvent(mk('pointermove', r.left + 500));
    vp.dispatchEvent(mk('pointermove', r.left + 380));
    vp.dispatchEvent(mk('pointerup', r.left + 380));
  });
  const s1 = await offsetX(track);
  expect(h0 - s1).toBeGreaterThan(150);

  await open(page, '5020');
  const g5 = await shown(page, 'section[aria-label="Latin Grammy 2026"]');
  await expect(g5.locator('.gn')).toHaveText('3 premios 🏆');
  await expect(g5.locator('.gp')).toContainText('Mejor Interpretación Electrónica');
});

/* ---------------- Beyond Borders ---------------- */

const BB_EXPECTED_COUNT: Record<string, number> = {
  usl: 6,
  mexico: 8,
  cac: 9,
  '5020': 9,
  chile: 10,
  argentina: 9,
};

for (const p of PATHS) {
  test(`/${p}: Beyond Borders (título, proyectos, filtrado y contraste)`, async ({ page }) => {
    await open(page, p);
    const bb = await shown(page, 'section.bb');
    await expect(bb.locator('h2')).toHaveText(/proyectos destacados de otras regiones/i);
    await expect(bb.locator('.bb-lead')).toHaveText(
      'Durante 2026 colaboramos con diferentes equipos de Sony Music en el desarrollo de plataformas digitales, campañas interactivas, soluciones CRM y experiencias para fans. Conoce algunos de nuestros proyectos más destacados.',
    );
    await expect(bb.locator('.icr-grp:not([inert]) .bb-card')).toHaveCount(BB_EXPECTED_COUNT[p]);
    const text = (await bb.innerText()).toLowerCase();
    expect(text).not.toContain('natanael'); // retirado de Beyond Borders
    expect(text).toContain('póntelo en la lengua'); // incorporado aunque falten recursos
    if (p === 'argentina') expect(text).not.toContain('bailar o morir');
    else expect(text).toContain('bailar o morir');
    if (p === 'mexico') expect(text).not.toContain("morphy's club");
    else {
      expect(text).toContain("morphy's club");
      expect(text).toContain('en desarrollo');
      expect(text).toContain('misiones, minijuegos');
    }

    // Contraste: colores propios independientes de la sección contenedora
    const cs = await bb
      .locator('.bb-card')
      .first()
      .evaluate((card) => {
        const c = (el: Element | null) => (el ? getComputedStyle(el).color : '');
        return {
          bg: getComputedStyle(card).backgroundColor,
          h3: c(card.querySelector('h3')),
          d: c(card.querySelector('.bb-d')),
          cap: c(card.querySelector('.bb-cap')),
          ar: c(card.querySelector('.bb-ar')),
          link: c(card.querySelector('.bb-body a')),
        };
      });
    expect(cs.bg).toBe('rgb(21, 20, 38)');
    expect(cs.h3).toBe('rgb(255, 255, 255)');
    expect(cs.d).toBe('rgb(209, 209, 219)');
    expect(cs.cap).toBe('rgb(170, 232, 0)');
    if (cs.ar) expect(cs.ar).toBe('rgb(255, 111, 192)');
    if (cs.link) expect(cs.link).toBe('rgb(170, 232, 0)');
    // Morphy's no tiene CTA (no hay lanzamiento ni URL pública)
    if (p !== 'mexico') {
      const m = bb.locator('.bb-card', { hasText: /Morphy/i });
      await expect(m.locator('a')).toHaveCount(0);
    }
  });
}

test('Natanael Cano sigue en Our Greatest Hits de México', async ({ page }) => {
  await open(page, 'mexico');
  const gh = await shown(page, 'section.gh');
  await expect(gh.locator('.icr-grp:not([inert]) .hc', { hasText: 'Natanael Cano' })).toHaveCount(
    1,
  );
});

/* ---------------- Premios del equipo ---------------- */

test('premios: orden, textos refinados y tarjetas centradas', async ({ page }) => {
  const names = async (p: string) => {
    await open(page, p);
    const t = await shown(page, 'section.team');
    return { t, names: await t.locator('.aw-name').allInnerTexts() };
  };
  let r = await names('cac');
  expect(r.names.map((n) => n.toLowerCase())).toEqual([
    'fabián ramírez',
    'adrián herrera',
    'roman chavarria',
    'kevin valerio',
  ]);
  const f = r.t.locator('.aw-card').first();
  await expect(f.locator('.aw-emoji')).toHaveText('🤝');
  await expect(f.locator('.aw-title')).toHaveText('El vínculo que nos une');
  await expect(f.locator('.aw-ded')).toHaveText(
    'Por acompañarnos semana tras semana, fortalecer nuestra colaboración y ser una pieza fundamental en los proyectos que construimos juntos en Centroamérica y Caribe.',
  );
  await expect(r.t.locator('.aw-card').nth(1).locator('.aw-title')).toHaveText(
    'Más allá de las fronteras',
  );
  expect(await r.t.innerText()).not.toMatch(/cargo|director|gerente|manager/i);

  r = await names('usl');
  const berny = r.t.locator('.aw-card').nth(2);
  await expect(berny.locator('.aw-name')).toHaveText(/berny malavenda/i);
  await expect(berny.locator('.aw-title')).toHaveText('Impulsando grandes proyectos');
  await expect(berny.locator('.aw-ded')).toContainText('especialmente durante los últimos meses');
  // tarjetas del mismo tamaño y la última fila centrada (5 integrantes → 2 + 2 + 1)
  const geo = await r.t.locator('.aw-grid').evaluate((g) => {
    // medidas de layout (offset*): no les afecta la animación de entrada (transform)
    const el = g as HTMLElement;
    const cards = Array.from(g.children) as HTMLElement[];
    const last = cards.at(-1)!;
    return {
      w: cards.map((c) => c.offsetWidth),
      last: last.offsetLeft + last.offsetWidth / 2, // el.s > * es position:relative → offsetParent = la lista
      mid: el.offsetWidth / 2,
    };
  });
  expect(Math.max(...geo.w) - Math.min(...geo.w)).toBeLessThan(1);
  expect(Math.abs(geo.last - geo.mid)).toBeLessThan(2);

  r = await names('argentina');
  expect(r.names.map((n) => n.toLowerCase())).toEqual(['guada casigno', 'francisco casamayor']);
  await expect(r.t.locator('.aw-card').first().locator('.aw-title')).toHaveText(
    'Una colaboración que conecta',
  );
  await expect(r.t.locator('.aw-card').nth(1).locator('.aw-title')).toHaveText(
    'Hagámoslo realidad',
  );
  // los chips de stickers siguen al equipo
  const chips = await page.locator('section.stk-s .chips button').allInnerTexts();
  expect(chips).toEqual(['Guada', 'Francisco']);
});

/* ---------------- Achievement Cards ---------------- */

async function pngSize(page: Page, name: string) {
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name }).click(),
  ]);
  const buf = fs.readFileSync(await dl.path());
  return { file: dl.suggestedFilename(), w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

test('Achievement Card: 3 logros + 4 métricas, ambos formatos e idiomas', async ({ page }) => {
  for (const lang of ['es', 'en'] as const) {
    await open(page, 'usl', lang);
    const ach = await shown(page, 'section.ach');
    await expect(ach.locator('.ach-prev img')).toBeVisible({ timeout: 15000 });
    const alt = (await ach.locator('.ach-prev img').getAttribute('alt')) ?? '';
    // 4 métricas de las estadísticas públicas de USL
    // (fase 08: actividades 393, landings 61, formularios 49 y mensajes 1,684 de Sam)
    for (const m of ['393', '61', '49', '1,684']) expect(alt).toContain(m);
    if (lang === 'es') {
      expect(alt).toContain('Más allá de una landing.');
      expect(alt).toContain('Shakira FC');
    } else {
      expect(alt).toContain('More than a landing.');
      expect(alt).toContain('landings & contests');
    }
    const kinds =
      lang === 'es'
        ? ['Descargar reconocimiento', 'Descargar para Stories']
        : ['Download recognition', 'Download for Stories'];
    const a = await pngSize(page, kinds[0]);
    const b = await pngSize(page, kinds[1]);
    expect([a.w, a.h]).toEqual([1080, 1350]);
    expect([b.w, b.h]).toEqual([1080, 1920]);
    expect(a.file).toBe(
      `beyonder-wrapped-2026-usl-${lang === 'es' ? 'reconocimiento' : 'recognition'}.png`,
    );
    expect(b.file).toBe('beyonder-wrapped-2026-usl-stories.png');
  }
});

test('Achievement Card: ninguna cifra controvertida ni de Beyond Borders en los datos', async () => {
  const { ACHIEVEMENTS, metricValue } = await import('../../src/data/achievements');
  for (const [id, cfg] of Object.entries(ACHIEVEMENTS)) {
    expect(cfg.achievements).toHaveLength(3);
    expect(cfg.metrics).toHaveLength(4);
    for (const a of cfg.achievements)
      expect(`${a.es} ${a.en}`.replace(/2026/g, '')).not.toMatch(/Beyond Borders|\d{2,}/);
    void id;
  }
  const cac = (await import('../../src/data/regions/cac')).default;
  const vals = ACHIEVEMENTS.cac.metrics.map((m) => metricValue(m, cac));
  expect(vals).not.toContain(163222);
  expect(vals).not.toContain(20671);
});

/* ---------------- i18n ES / EN ---------------- */

test('selector de idioma: hub y los seis Wrapped, persistencia y atributo lang', async ({
  page,
}) => {
  await page.goto('/');
  const sw = page.getByRole('group', { name: 'Idioma' });
  await expect(sw).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('es');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Select your region' })).toBeVisible();
  await expect(page.getByText('A year of big ideas, music and experiences.')).toBeVisible();
  await expect(page.locator('main#regiones')).toContainText('Central America & Caribbean');
  await expect(page.locator('main#regiones')).toContainText('Mexico');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
  expect(await page.evaluate(() => localStorage.getItem('bw26:lang'))).toBe('en');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Select your region' })).toBeVisible();
  // visible en la pantalla de inicio y dentro de cada Wrapped
  for (const p of PATHS) {
    await page.goto(`/${p}`);
    await expect(page.getByRole('group', { name: 'Language' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start my Wrapped' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue without music' }).click();
    await expect(page.getByRole('group', { name: 'Language' })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page.getByRole('button', { name: 'Back to region selection' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Volver a la selección de regiones' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('bw26:lang'))).toBe('es');
});

test('cambio de idioma sin recargar ni interrumpir la música', async ({ page }) => {
  await page.goto('/usl');
  await startWithMusic(page);
  await page.evaluate(() => ((window as unknown as { __m: number }).__m = 42));
  const before = await audioState(page);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('region', { name: 'Music player' })).toBeVisible();
  await page.waitForTimeout(1500);
  const after = await audioState(page);
  expect(await page.evaluate(() => (window as unknown as { __m: number }).__m)).toBe(42); // sin recarga
  expect(after.src).toBe(before.src);
  expect(after.count).toBe(1);
  expect(after.paused).toBe(false);
  expect(after.currentTime).toBeGreaterThan(before.currentTime);
  expect(await page.title()).toBe('US Latin | Beyonder Wrapped 2026');
});

test('textos en inglés en las secciones principales (sin ES residual en la interfaz)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'usl', 'en');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
  const bw = page.locator('.bw');
  await expect(bw).toHaveAttribute('lang', 'en');
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(30);
  }
  const text = await bw.innerText();
  for (const s of [
    'January to November',
    'The back-and-forth',
    'Heat calendar',
    'The busiest day was',
    'Projects that day:',
    'The People Behind the Music',
    'Latin pride sounds loud',
    'Listen on Spotify',
    'Album: La Vida Era Más Corta',
    'Best Folk Album',
    'Featured projects from other regions',
    'What will we create together in 2027?',
    'Download recognition',
    'WhatsApp stickers',
    'Music is better with you.',
    'Weekly Newsletter',
  ]) {
    expect(text.toLowerCase(), s).toContain(s.toLowerCase());
  }
  for (const s of [
    'Hicimos',
    'Calendario de calor',
    'Mes por mes',
    'Descargar',
    'El peloteo',
    'Escuchar en Spotify',
  ]) {
    expect(text, s).not.toContain(s);
  }
  // diccionarios completos: toda entrada visible tiene traducción
  for (const reg of Object.values(REGION_EDITORIAL)) {
    for (const h of toPublicRegion(reg).highlights) expect(h.en?.description, h.id).toBeTruthy();
  }
  for (const b of toPublicBeyondBorders(BEYOND_BORDERS))
    expect(b.en?.description, b.id).toBeTruthy();
});

test('stickers: mismos diseños en ES y EN (7 por persona, sin traducir las imágenes)', async ({
  page,
}) => {
  const sizes: string[][] = [];
  for (const lang of ['es', 'en'] as const) {
    await open(page, 'chile', lang);
    const s = await shown(page, 'section.stk-s');
    await expect(s.locator('.sg img')).toHaveCount(7);
    sizes.push(
      await s
        .locator('.sg img')
        .evaluateAll((is) =>
          is.map(
            (i) =>
              `${(i as HTMLImageElement).naturalWidth}x${(i as HTMLImageElement).naturalHeight}`,
          ),
        ),
    );
  }
  expect(sizes[0]).toEqual(sizes[1]);
  expect(new Set(sizes[0])).toEqual(new Set(['512x512']));
});

/* ---------------- Logo y favicon ---------------- */

test('círculo central del logo de Beyonder en blanco (hub, inicio y favicon)', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const disc = page.locator('.sleeve-card .disc-spin > div').first();
  expect(await disc.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    'rgb(246, 246, 246)',
  );
  await page.goto('/cac');
  const gate = page.locator('.gate-spin > div').first();
  expect(await gate.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    'rgb(246, 246, 246)',
  );
  const svg = await (await request.get('/favicon.svg')).text();
  expect(svg).toContain('r="9" fill="#F6F6F6"');
  expect(svg).not.toContain('#AAE800');
  expect(svg).toContain('fill="#DF1A90"'); // punto rosa
});
