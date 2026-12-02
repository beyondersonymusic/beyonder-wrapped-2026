import { expect, test, type Page } from '@playwright/test';
import { audioState, REGIONS, startWithMusic } from './helpers';

const playerOf = (page: Page) => page.getByRole('region', { name: 'Reproductor de música' });

// Spotify nunca se abre de verdad en las pruebas: se responde con una página local.
test.beforeEach(async ({ context }) => {
  await context.route('https://open.spotify.com/**', (r) =>
    r.fulfill({ status: 200, contentType: 'text/html', body: '<p>spotify stub</p>' }),
  );
});

for (const r of REGIONS) {
  test(`/${r.path}: portada local y enlace de Spotify`, async ({ page, context }) => {
    await page.goto(`/${r.path}`);
    await startWithMusic(page);
    const player = playerOf(page);

    const cover = player.getByRole('img', { name: `Portada de ${r.song}` });
    await expect(cover).toHaveAttribute('src', r.cover);
    await expect
      .poll(() => cover.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
      .toBe(true);
    await expect(player.locator('[data-cover-fallback]')).toHaveCount(0);

    const link = player.getByRole('link', { name: /en Spotify/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', r.spotify);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toContainText('Escuchar en Spotify');

    // Abrir Spotify no interrumpe ni reinicia la reproducción local
    const before = await audioState(page);
    const [tab] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await tab.close();
    const after = await audioState(page);
    expect(after.src).toBe(before.src);
    expect(after.paused).toBe(false);
    expect(after.currentTime).toBeGreaterThanOrEqual(before.currentTime);
  });
}

test('portada: fallback solo si la carga falla', async ({ page }) => {
  await page.route('**/assets/audio/covers/chile.webp', (r) => r.fulfill({ status: 404 }));
  await page.goto('/chile');
  await page.getByRole('button', { name: 'Continuar sin música' }).click();
  const player = playerOf(page);
  await expect(player.locator('[data-cover-fallback]')).toBeVisible();
  await expect(
    player.getByRole('img', { name: 'Portada provisional de Tus Estaciones' }),
  ).toBeVisible();
});

test('escritorio: volumen visible, indicador, mute recupera el último volumen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/argentina');
  await startWithMusic(page);
  const player = playerOf(page);
  const vol = player.getByRole('slider', { name: 'Volumen' });
  await expect(vol).toBeVisible();
  await expect(player.locator('[data-volume-control]')).toContainText('35%');

  await vol.fill('0.6');
  await expect.poll(async () => (await audioState(page)).volume).toBeCloseTo(0.6, 2);
  await expect(player.locator('[data-volume-control]')).toContainText('60%');

  await player.getByRole('button', { name: 'Silenciar' }).click();
  expect((await audioState(page)).muted).toBe(true);
  await expect(vol).toHaveValue('0');
  await expect(vol).toHaveAttribute('aria-valuetext', 'Silenciado');

  await player.getByRole('button', { name: 'Activar sonido' }).click();
  const s = await audioState(page);
  expect(s.muted).toBe(false);
  expect(s.volume).toBeCloseTo(0.6, 2);
  await expect(vol).toHaveValue('0.6');
  expect(s.count).toBe(1);

  // Persistencia
  await page.reload();
  await startWithMusic(page);
  await expect.poll(async () => (await audioState(page)).volume).toBeCloseTo(0.6, 2);
});

test('mobile: panel expandido con volumen, Spotify, reinicio y minimizar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/usl');
  await startWithMusic(page);
  const player = playerOf(page);
  await expect(player.getByRole('slider', { name: 'Volumen' })).toHaveCount(0);
  await player.getByRole('button', { name: 'Más controles' }).click();
  const vol = player.getByRole('slider', { name: 'Volumen' });
  await expect(vol).toBeVisible();
  await vol.fill('0.5');
  await expect.poll(async () => (await audioState(page)).volume).toBeCloseTo(0.5, 2);
  await expect(player.getByRole('link', { name: /en Spotify/ })).toBeVisible();
  await expect(player.getByRole('button', { name: 'Reiniciar canción' })).toBeVisible();
  const box = (await player.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  await player.getByRole('button', { name: 'Minimizar reproductor' }).click();
  await expect(page.getByRole('button', { name: /Mostrar reproductor/ })).toBeVisible();
  expect((await audioState(page)).paused).toBe(false);
});

const VIEWPORTS = [
  { w: 390, h: 844, gap: 8 },
  { w: 768, h: 1024, gap: 8 },
  { w: 1440, h: 900, gap: 16 },
];

for (const v of VIEWPORTS) {
  test(`posición inferior ${v.w}px: normal, expandido y minimizado`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.goto('/cac');
    await startWithMusic(page);
    const player = playerOf(page);
    const back = (await page
      .getByRole('link', { name: 'Volver a la selección de regiones' })
      .boundingBox())!;

    const check = async (box: { x: number; y: number; width: number; height: number }) => {
      expect(Math.round(v.h - (box.y + box.height))).toBe(v.gap);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(v.w);
      expect(box.y).toBeGreaterThan(back.y + back.height);
    };
    await page.waitForTimeout(500);
    await check((await player.boundingBox())!);

    if (v.w < 1024) {
      await player.getByRole('button', { name: 'Más controles' }).click();
      await page.waitForTimeout(200);
      await check((await player.boundingBox())!);
    }
    await player.getByRole('button', { name: 'Minimizar reproductor' }).click();
    const mini = page.getByRole('button', { name: /Mostrar reproductor/ });
    await expect(mini).toBeVisible();
    await page.waitForTimeout(500);
    await check((await mini.boundingBox())!);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      v.w,
    );
    await mini.click();
  });
}
