import { expect, test } from '@playwright/test';
import { monitor, REGIONS, scrollThrough } from './helpers';

test('hub: seis tarjetas, textos, sin música y sin LREG', async ({ page }) => {
  const m = monitor(page);
  await page.goto('/');
  await expect(page).toHaveTitle('Beyonder Wrapped 2026');
  await expect(page.getByText('BEYONDER × SONY MUSIC', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Selecciona tu región' })).toBeVisible();
  await expect(page.getByText('Un año de grandes ideas, música y experiencias.')).toBeVisible();
  await expect(page.getByText('Gracias por otro año creando juntos.')).toBeVisible();
  const cards = page.locator('main#regiones a');
  await expect(cards).toHaveCount(6);
  const hrefs = await cards.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['/usl', '/mexico', '/cac', '/5020', '/chile', '/argentina']);
  expect(await cards.evaluateAll((as) => as.filter((a) => a.getAttribute('target')).length)).toBe(
    0,
  );
  await expect(page.getByText(/LREG/)).toHaveCount(0);
  await scrollThrough(page);
  await page.waitForTimeout(500);
  expect(m.mp3, 'el hub no debe descargar música').toEqual([]);
  expect(
    await page.evaluate(() => document.querySelector('audio')?.getAttribute('src')),
  ).toBeNull();
  expect(m.errors).toEqual([]);
  expect(m.failed).toEqual([]);
});

for (const r of REGIONS) {
  test(`/${r.path}: acceso directo, recarga, título y contenido`, async ({ page }) => {
    const m = monitor(page);
    await page.goto(`/${r.path}`);
    await expect(page).toHaveTitle(`${r.title} | Beyonder Wrapped 2026`);
    await expect(page.getByRole('button', { name: 'Comenzar mi Wrapped' })).toBeVisible();
    await expect(page.getByText('Esta experiencia incluye música.')).toBeVisible();
    // Antes de interactuar: pista asignada pero sin descargar
    const pre = await page.evaluate(() => {
      const a = document.querySelector('audio')!;
      return { src: a.getAttribute('src'), preload: a.preload, paused: a.paused };
    });
    expect(pre.src).toBe(`/assets/audio/${r.audio}`);
    expect(pre.preload).toBe('none');
    expect(pre.paused).toBe(true);
    await page.waitForTimeout(300);
    expect(m.mp3, 'no se descarga audio antes del gesto').toEqual([]);

    await page.reload();
    await expect(page.getByRole('button', { name: 'Comenzar mi Wrapped' })).toBeVisible();
    expect(await page.evaluate(() => document.querySelector('audio')!.paused)).toBe(true);

    await page.getByRole('button', { name: 'Continuar sin música' }).click();
    await expect(page.locator('.bw .s.cv')).toBeVisible();
    await scrollThrough(page);
    await page.waitForTimeout(800);
    // Stickers de WhatsApp restaurados como regalo secundario (7 por persona)
    await expect(page.getByText('Un regalo para ti 🎁')).toBeVisible();
    await expect(page.locator('.bw .sg img')).toHaveCount(7);
    // Secciones clave presentes
    await expect(page.locator('.bw .heat i')).toHaveCount(121);
    await expect(page.locator('.bw .bars > div')).toHaveCount(11);
    await expect(page.getByText('La música es mejor contigo.')).toBeVisible();
    // Conteos animados terminan en el valor real
    const tasks = await page.locator('.bw [data-c]').first().getAttribute('data-c');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.bw [data-c]').first().scrollIntoViewIfNeeded();
    await expect(page.locator('.bw [data-c]').first()).toHaveText(
      Number(tasks).toLocaleString('es-MX'),
      {
        timeout: 5000,
      },
    );
    // Imágenes sin errores
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src'))
        .map((i) => i.src),
    );
    expect(broken).toEqual([]);
    expect(m.errors).toEqual([]);
    expect(m.failed).toEqual([]);
    expect(m.mp3).toEqual([]);
  });
}

test('campañas excluidas no aparecen (USL y México)', async ({ page }) => {
  await page.goto('/usl');
  await page.getByRole('button', { name: 'Continuar sin música' }).click();
  const text = (await page.locator('.bw').innerText()).toLowerCase();
  for (const t of [
    'Summer Playlist Generator',
    'Olivia La Flaka',
    "pa' bailar",
    'Cápsula del tiempo',
    'Mapa Milo J',
    'Tattuu',
    'Memorias de tu infancia',
    // USL-005: minijuego excluido (Apambichao Live sí aparece como proyecto del día más intenso)
    'juego de memoria',
    'Team Rauw',
    'Loco X Volver',
  ]) {
    expect(text).not.toContain(t.toLowerCase());
  }
  // Selección aprobada presente
  expect(text).toContain('te dedico');

  await page.goto('/mexico');
  await page.getByRole('button', { name: 'Continuar sin música' }).click();
  const mx = (await page.locator('.bw').innerText()).toLowerCase();
  for (const t of ['Yo Era Poesía', 'Quién te sostiene', 'PANAM', 'Chulalai', "Morphy's Club"]) {
    expect(mx).not.toContain(t.toLowerCase());
  }
  expect(mx).toContain("morphy's pop-up");
});

test('404: página propia y regreso al hub (LREG existe solo por URL directa, fase 08)', async ({
  page,
}) => {
  for (const p of ['/lregs', '/no-existe/abc']) {
    await page.goto(p);
    await expect(page.getByText('Este disco no está en la colección')).toBeVisible();
  }
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('main#regiones a')).toHaveCount(6);
});

test('navegación hub → región → atrás/adelante del navegador', async ({ page }) => {
  await page.goto('/');
  await page.locator('a[href="/chile"]').click();
  await expect(page).toHaveURL('/chile');
  await expect(page).toHaveTitle('Chile | Beyonder Wrapped 2026');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page).toHaveTitle('Beyonder Wrapped 2026');
  await page.goForward();
  await expect(page.getByRole('button', { name: 'Comenzar mi Wrapped' })).toBeVisible();
  await page.getByRole('link', { name: 'Volver a la selección de regiones' }).click();
  await expect(page).toHaveURL('/');
});

test('build público sin archivos de referencia', async ({ request }) => {
  for (const p of [
    '/references/html/Wrapped%20USL%202026.html',
    '/Wrapped%202026%20-%20Textos%20para%20cambios.xlsx',
  ]) {
    const res = await request.get(p);
    // el fallback SPA puede devolver index.html, pero nunca el archivo original
    const body = await res.text();
    expect(body).not.toContain('var D={');
    expect(res.headers()['content-type'] ?? '').not.toContain('spreadsheet');
  }
});
