import { expect, type Page } from '@playwright/test';

export const REGIONS = [
  {
    path: 'usl',
    title: 'US Latin',
    audio: 'usl.mp3',
    song: 'Niño',
    artist: 'Milo J',
    cover: '/assets/audio/covers/usl.webp',
    spotify: 'https://open.spotify.com/intl-es/track/4aDbrgm1ZaebS1Bb2dOXac?autoplay_ok=1',
  },
  {
    path: 'mexico',
    title: 'México',
    audio: 'mexico.mp3',
    song: 'Piedras a la Luna',
    artist: 'Edén Muñoz',
    cover: '/assets/artists/eden-munoz-latin-grammy.jpg',
    spotify: 'https://open.spotify.com/intl-es/track/2Cz7K3FrJIYMkpxDbrqtu',
  },
  {
    path: 'cac',
    title: 'CAC',
    audio: 'cac.mp3',
    song: 'ANTISISTEMA',
    artist: 'J Noa & Trooko',
    cover: '/assets/artists/j-noa-y-trooko-latin-grammy.jpg',
    spotify: 'https://open.spotify.com/intl-es/track/3cKnb09OERSpDLC5dqaP1y',
  },
  {
    path: '5020',
    title: '5020 Records',
    audio: 'records-5020.mp3',
    song: "Beto's Horns",
    artist: 'CA7RIEL & Paco Amoroso',
    cover: '/assets/audio/covers/records-5020.webp',
    spotify: 'https://open.spotify.com/intl-es/track/53rDh4kB1LJyLgnxm8K6Np',
  },
  {
    path: 'chile',
    title: 'Chile',
    audio: 'chile.mp3',
    song: 'Tus Estaciones',
    artist: 'Princesa Alba',
    cover: '/assets/audio/covers/chile.webp',
    spotify: 'https://open.spotify.com/intl-es/track/1HdbdsE2jVzOlratM6fh9R',
  },
  {
    path: 'argentina',
    title: 'Argentina',
    audio: 'argentina.mp3',
    song: 'Rayo de Sol Represión',
    artist: 'Nicki Nicole',
    cover: '/assets/audio/covers/argentina.webp',
    spotify: 'https://open.spotify.com/intl-es/track/1jrN22ZAZld1LN19cnRHDW',
  },
] as const;

/** Registra errores de consola, errores de página, respuestas ≥400 y peticiones de MP3. */
export function monitor(page: Page) {
  const errors: string[] = [];
  const failed: string[] = [];
  const mp3: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) mp3.push(new URL(r.url()).pathname);
  });
  return { errors, failed, mp3 };
}

export const audioState = (page: Page) =>
  page.evaluate(() => {
    const a = document.querySelector('audio')!;
    return {
      src: a.getAttribute('src'),
      paused: a.paused,
      muted: a.muted,
      loop: a.loop,
      volume: a.volume,
      currentTime: a.currentTime,
      duration: a.duration,
      count: document.querySelectorAll('audio').length,
    };
  });

export async function startWithMusic(page: Page) {
  await page.getByRole('button', { name: 'Comenzar mi Wrapped' }).click();
  await expect.poll(async () => (await audioState(page)).paused, { timeout: 30_000 }).toBe(false);
  await expect
    .poll(async () => (await audioState(page)).currentTime, { timeout: 30_000 })
    .toBeGreaterThan(0.2);
}

/** Desplaza toda la página por tramos para disparar reveals y animaciones. */
export async function scrollThrough(page: Page, step = 600) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
}
