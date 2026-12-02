import { expect, test } from '@playwright/test';
import { scrollThrough } from './helpers';

const WIDTHS = [360, 390, 768, 1024, 1440, 1920];
const HEIGHT: Record<number, number> = {
  360: 740,
  390: 844,
  768: 1024,
  1024: 768,
  1440: 900,
  1920: 1080,
};
const SHOTS = process.env.SHOTS_DIR;

for (const w of WIDTHS) {
  test(`responsive ${w}px: sin scroll horizontal, reproductor y navegación visibles`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: w, height: HEIGHT[w] });

    await page.goto('/');
    await scrollThrough(page);
    await page.waitForTimeout(900);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/hub-${w}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

    for (const path of ['/usl', '/cac', '/5020']) {
      await page.goto(path);
      if (SHOTS && path === '/usl') await page.screenshot({ path: `${SHOTS}/gate-${w}.png` });
      await page.getByRole('button', { name: 'Comenzar mi Wrapped' }).click();
      await page.waitForTimeout(1500);
      if (SHOTS)
        await page.screenshot({ path: `${SHOTS}/cover${path.replace('/', '-')}-${w}.png` });
      await scrollThrough(page, 400);
      await page.waitForTimeout(400);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(w);

      const player = page.getByRole('region', { name: 'Reproductor de música' });
      const pb = (await player.boundingBox())!;
      expect(pb.x).toBeGreaterThanOrEqual(0);
      expect(pb.x + pb.width).toBeLessThanOrEqual(w);
      expect(pb.y + pb.height).toBeLessThanOrEqual(HEIGHT[w]);
      if (w >= 1024) expect(pb.width).toBeGreaterThanOrEqual(280);
      if (w >= 1024) expect(pb.width).toBeLessThanOrEqual(340);

      // El botón de regreso no queda tapado por el reproductor
      const back = (await page
        .getByRole('link', { name: 'Volver a la selección de regiones' })
        .boundingBox())!;
      expect(back.y + back.height).toBeLessThan(pb.y);

      // Controles táctiles ≥ 44 px
      const extra = w >= 1024 ? 'Minimizar reproductor' : 'Más controles';
      for (const name of ['Pausar música', 'Silenciar', extra]) {
        const b = (await player.getByRole('button', { name }).boundingBox())!;
        expect(b.width, name).toBeGreaterThanOrEqual(44);
        expect(b.height, name).toBeGreaterThanOrEqual(44);
      }

      // Al final del recorrido, el cierre queda por encima del reproductor
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      const pill = (await page.locator('.bw .pill.fl').boundingBox())!;
      const overlaps =
        pill.x < pb.x + pb.width &&
        pill.x + pill.width > pb.x &&
        pill.y < pb.y + pb.height &&
        pill.y + pill.height > pb.y;
      expect(overlaps, 'el reproductor tapa el cierre').toBe(false);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/end${path.replace('/', '-')}-${w}.png` });
    }
  });
}
