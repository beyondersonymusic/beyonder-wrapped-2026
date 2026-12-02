import { expect, test } from '@playwright/test';
import { audioState, monitor, REGIONS, scrollThrough, startWithMusic } from './helpers';

for (const r of REGIONS) {
  test(`/${r.path} reproduce «${r.song}» tras el gesto`, async ({ page }) => {
    const m = monitor(page);
    await page.goto(`/${r.path}`);
    await startWithMusic(page);
    const s = await audioState(page);
    expect(s.src).toBe(`/assets/audio/${r.audio}`);
    expect(s.loop).toBe(true);
    expect(s.count).toBe(1);
    const player = page.getByRole('region', { name: 'Reproductor de música' });
    await expect(player).toBeVisible();
    await expect(player).toContainText(r.song);
    await expect(player).toContainText(r.artist);
    // Solo se pidió la canción de esta región
    expect([...new Set(m.mp3)]).toEqual([`/assets/audio/${r.audio}`]);
    expect(m.errors).toEqual([]);
  });
}

test('controles: pausa, play, mute, volumen, seek, reinicio, loop y minimizar', async ({
  page,
}) => {
  await page.goto('/chile');
  await startWithMusic(page);
  const player = page.getByRole('region', { name: 'Reproductor de música' });

  // Volumen inicial 35% (sin preferencia guardada) tras el fade-in
  await expect
    .poll(async () => (await audioState(page)).volume, { timeout: 3000 })
    .toBeCloseTo(0.35, 2);

  await player.getByRole('button', { name: 'Pausar música' }).click();
  await expect.poll(async () => (await audioState(page)).paused).toBe(true);
  const tPaused = (await audioState(page)).currentTime;
  await page.waitForTimeout(500);
  expect((await audioState(page)).currentTime).toBeCloseTo(tPaused, 1);

  await player.getByRole('button', { name: 'Reproducir música' }).click();
  await expect.poll(async () => (await audioState(page)).paused).toBe(false);
  expect((await audioState(page)).currentTime).toBeGreaterThanOrEqual(tPaused); // conserva la posición

  await player.getByRole('button', { name: 'Silenciar' }).click();
  expect((await audioState(page)).muted).toBe(true);
  await player.getByRole('button', { name: 'Activar sonido' }).click();
  expect((await audioState(page)).muted).toBe(false);

  // Escritorio (viewport por defecto 1280 px): el volumen es visible sin abrir menús
  const vol = player.getByRole('slider', { name: 'Volumen' });
  await expect(vol).toBeVisible();
  await vol.fill('0.8');
  await expect.poll(async () => (await audioState(page)).volume).toBeCloseTo(0.8, 2);
  expect(await page.evaluate(() => localStorage.getItem('bw26:audio:volume'))).toBe('0.8');

  // Seek
  const seek = player.getByRole('slider', { name: 'Posición de la canción' });
  await seek.fill('90');
  await expect.poll(async () => (await audioState(page)).currentTime).toBeGreaterThan(89);
  await expect(player).toContainText(/1:[3-5]\d/);

  // Loop: saltar al final y comprobar que vuelve a empezar
  const dur = (await audioState(page)).duration;
  await seek.fill(String(Math.floor(dur - 1)));
  await expect
    .poll(async () => (await audioState(page)).currentTime, { timeout: 8000 })
    .toBeLessThan(5);
  expect((await audioState(page)).paused).toBe(false);

  // Reinicio
  await seek.fill('60');
  await player.getByRole('button', { name: 'Reiniciar canción' }).click();
  await expect.poll(async () => (await audioState(page)).currentTime).toBeLessThan(3);

  // Minimizar / restaurar (la música sigue)
  await player.getByRole('button', { name: 'Minimizar reproductor' }).click();
  await expect(player).toBeHidden();
  const mini = page.getByRole('button', { name: /Mostrar reproductor/ });
  await expect(mini).toBeVisible();
  expect((await audioState(page)).paused).toBe(false);
  await mini.click();
  await expect(page.getByRole('region', { name: 'Reproductor de música' })).toBeVisible();
});

test('la canción no se reinicia al recorrer el Wrapped y se detiene al volver al hub', async ({
  page,
}) => {
  const m = monitor(page);
  await page.goto('/usl');
  await startWithMusic(page);
  const t0 = (await audioState(page)).currentTime;
  await scrollThrough(page, 500);
  const t1 = (await audioState(page)).currentTime;
  expect(t1).toBeGreaterThan(t0);
  expect((await audioState(page)).paused).toBe(false);

  await page.getByRole('link', { name: 'Volver a la selección de regiones' }).click();
  await expect(page).toHaveURL('/');
  await expect.poll(async () => (await audioState(page)).src, { timeout: 3000 }).toBeNull();
  expect((await audioState(page)).paused).toBe(true);
  await expect(page.getByRole('region', { name: 'Reproductor de música' })).toHaveCount(0);

  // Cambio de región: la nueva pista espera una interacción nueva
  await page.locator('a[href="/mexico"]').click();
  await expect(page.getByRole('button', { name: 'Comenzar mi Wrapped' })).toBeVisible();
  const s = await audioState(page);
  expect(s.src).toBe('/assets/audio/mexico.mp3');
  expect(s.paused).toBe(true);
  expect(s.currentTime).toBe(0);
  await startWithMusic(page);
  expect((await audioState(page)).count).toBe(1);
  expect([...new Set(m.mp3)].sort()).toEqual(['/assets/audio/mexico.mp3', '/assets/audio/usl.mp3']);
  expect(m.errors).toEqual([]);
});

test('continuar sin música: experiencia abierta, música pausada y activable', async ({ page }) => {
  const m = monitor(page);
  await page.goto('/argentina');
  await page.getByRole('button', { name: 'Continuar sin música' }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
  const player = page.getByRole('region', { name: 'Reproductor de música' });
  await expect(player).toBeVisible();
  expect((await audioState(page)).paused).toBe(true);
  expect(m.mp3).toEqual([]);
  await player.getByRole('button', { name: 'Reproducir música' }).click();
  await expect.poll(async () => (await audioState(page)).paused).toBe(false);
});

test('error de reproducción no bloquea la experiencia', async ({ page }) => {
  await page.route('**/assets/audio/cac.mp3', (r) => r.fulfill({ status: 404, body: '' }));
  await page.goto('/cac');
  await page.getByRole('button', { name: 'Comenzar mi Wrapped' }).click();
  await expect(page.locator('.bw .s.cv')).toBeVisible();
  const player = page.getByRole('region', { name: 'Reproductor de música' });
  await expect(player).toContainText(/No se pudo/, { timeout: 8000 });
  await scrollThrough(page);
  await expect(page.getByText('La música es mejor contigo.')).toBeVisible();
});
