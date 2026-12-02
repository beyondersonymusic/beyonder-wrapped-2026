import { track } from '../../../lib/analytics';
/**
 * Renderer común de las Regional Achievement Cards (Canvas 2D, recursos locales, sin dependencias).
 * Formatos: post 1080×1350 y story 1080×1920. Cuatro métricas destacadas + tres logros.
 */
import { SHARED_ASSETS } from '../../../data/assets';

export type CardFormat = 'post' | 'story';
export const CARD_SIZE: Record<CardFormat, { w: number; h: number }> = {
  post: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
};

const C = {
  blue: '#080816',
  white: '#F6F6F6',
  pink: '#DF1A90',
  green: '#AAE800',
  purple: '#8A008A',
};
const FD = "Unbounded, 'Arial Black', sans-serif";
const FB = 'Poppins, system-ui, sans-serif';

export interface CardInput {
  regionName: string;
  logoSrc: string;
  logoWide: boolean;
  title: string;
  achievements: string[];
  metrics: { value: string; label: string }[];
  labels: { heading: string; closing: string };
}

const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  let p = imgCache.get(src);
  if (!p) {
    p = new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.decoding = 'async';
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('No se pudo cargar ' + src));
      i.src = src;
    });
    imgCache.set(src, p);
  }
  return p;
}

let fontsReady: Promise<unknown> | null = null;
function loadFonts() {
  fontsReady ??= document.fonts
    ? Promise.all(
        [
          '700 60px Unbounded',
          '300 60px Unbounded',
          '600 30px Poppins',
          '400 30px Poppins',
          '400 30px Bevan',
        ].map((f) => document.fonts.load(f)),
      ).catch(() => undefined)
    : Promise.resolve();
  return fontsReady;
}

/** Silueta blanca de un logo negro (composición source-in; sin ctx.filter, compatible con Safari). */
function whiteLogo(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = C.white;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

function wrap(x: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (x.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function star(x: CanvasRenderingContext2D, cx: number, cy: number, R: number, col: string) {
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.42 : R;
    x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  x.closePath();
  x.fillStyle = col;
  x.fill();
}

/** Parámetros de composición por formato. */
const LAYOUT = {
  post: {
    logoY: 84,
    logoH: 100,
    logoHWide: 80,
    region: 236,
    regionFs: 26,
    wrapped: 304,
    wrappedFs: 72,
    year: 360,
    yearFs: 54,
    title: 420,
    titleFs: 34,
    titleLH: 44,
    gridY: 500,
    cellH: 120,
    cellGap: 20,
    numFs: 64,
    labelFs: 24,
    headY: 810,
    achFs: 28,
    achLH: 36,
    achGap: 18,
    achMin: 22,
    disc: 108,
    discY: 170,
    blobY: 120,
  },
  story: {
    logoY: 150,
    logoH: 124,
    logoHWide: 98,
    region: 340,
    regionFs: 32,
    wrapped: 450,
    wrappedFs: 96,
    year: 534,
    yearFs: 72,
    title: 632,
    titleFs: 44,
    titleLH: 58,
    gridY: 770,
    cellH: 170,
    cellGap: 24,
    numFs: 88,
    labelFs: 30,
    headY: 1190,
    achFs: 34,
    achLH: 45,
    achGap: 26,
    achMin: 26,
    disc: 140,
    discY: 250,
    blobY: 200,
  },
} as const;

export async function renderAchievementCard(input: CardInput, format: CardFormat) {
  await loadFonts();
  const [logo, mark, beyonder] = await Promise.all([
    loadImage(input.logoSrc),
    loadImage(SHARED_ASSETS.beyonderMark),
    loadImage(SHARED_ASSETS.beyonderLogo),
  ]);
  const { w: W, h: H } = CARD_SIZE[format];
  const P = LAYOUT[format];
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  const M = 84;
  const FOOT = H - 190; // los elementos decorativos solo ocupan los 100 px inferiores

  // Fondo y formas de la identidad Wrapped (decoración en las esquinas, lejos del texto)
  x.fillStyle = C.blue;
  x.fillRect(0, 0, W, H);
  x.fillStyle = C.pink;
  x.beginPath();
  x.ellipse(W - 30, P.blobY, 300, 250, -0.4, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = C.purple;
  for (let i = 0; i < 6; i++) {
    if (i % 2 === 0) x.fillRect(M + i * 44, H - 44, 44, 44);
    else x.fillRect(M + i * 44, H - 88, 44, 44);
  }
  star(x, W - 40, H - 4, 84, C.green);

  // Disco con la «b.» de Beyonder; círculo central blanco, b negra y punto rosa
  const dcx = W - 190;
  const dr = P.disc;
  x.fillStyle = '#0b0b1c';
  x.beginPath();
  x.arc(dcx, P.discY, dr, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,.08)';
  x.lineWidth = 2;
  for (let r = dr - 10; r > dr * 0.45; r -= 9) {
    x.beginPath();
    x.arc(dcx, P.discY, r, 0, Math.PI * 2);
    x.stroke();
  }
  x.fillStyle = C.white;
  x.beginPath();
  x.arc(dcx, P.discY, dr * 0.4, 0, Math.PI * 2);
  x.fill();
  const ms = dr * 0.46;
  const mh = ms * (mark.naturalHeight / mark.naturalWidth);
  x.drawImage(mark, dcx - ms / 2, P.discY - mh / 2, ms, mh);

  // Logo regional (blanco)
  const lh = input.logoWide ? P.logoHWide : P.logoH;
  const lw = lh * (logo.naturalWidth / logo.naturalHeight);
  x.drawImage(whiteLogo(logo, lw, lh), M, P.logoY, lw, lh);

  // Titular
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.fillStyle = C.green;
  x.font = `400 ${P.regionFs}px Bevan, Georgia, serif`;
  x.fillText(input.regionName.toUpperCase(), M, P.region);
  x.fillStyle = C.white;
  x.font = `700 ${P.wrappedFs}px ${FD}`;
  x.fillText('WRAPPED', M, P.wrapped);
  x.font = `300 ${P.yearFs}px ${FD}`;
  x.fillText('2026', M, P.year);

  // Narrativa regional
  x.fillStyle = C.pink;
  x.font = `700 ${P.titleFs}px ${FD}`;
  let ty = P.title;
  for (const l of wrap(x, input.title, W - M * 2).slice(0, 2)) {
    x.fillText(l, M, ty);
    ty += P.titleLH;
  }

  // Grid 2×2 de métricas destacadas
  const cw = (W - M * 2 - P.cellGap) / 2;
  input.metrics.slice(0, 4).forEach((m, i) => {
    const cx = M + (i % 2) * (cw + P.cellGap);
    const cy = P.gridY + Math.floor(i / 2) * (P.cellH + P.cellGap);
    x.fillStyle = 'rgba(246,246,246,.09)';
    x.beginPath();
    x.roundRect(cx, cy, cw, P.cellH, 26);
    x.fill();
    x.strokeStyle = 'rgba(246,246,246,.2)';
    x.lineWidth = 2;
    x.stroke();
    let nf: number = P.numFs;
    x.font = `700 ${nf}px ${FD}`;
    while (x.measureText(m.value).width > cw - 56 && nf > 30) {
      nf -= 4;
      x.font = `700 ${nf}px ${FD}`;
    }
    x.fillStyle = C.green;
    x.fillText(m.value, cx + 28, cy + P.cellH * 0.6);
    let lf: number = P.labelFs;
    x.font = `600 ${lf}px ${FB}`;
    while (x.measureText(m.label).width > cw - 56 && lf > 16) {
      lf -= 1;
      x.font = `600 ${lf}px ${FB}`;
    }
    x.fillStyle = C.white;
    x.fillText(m.label, cx + 28, cy + P.cellH - 22);
  });

  // Logros (se reduce la tipografía hasta que quepan antes del pie)
  x.fillStyle = 'rgba(246,246,246,.65)';
  x.font = `600 ${Math.round(P.achFs * 0.8)}px ${FB}`;
  x.fillText(input.labels.heading, M, P.headY);
  const maxW = W - M * 2 - 76;
  let fs: number = P.achFs;
  const layout = (size: number) => {
    x.font = `600 ${size}px ${FB}`;
    const lh2 = (size / P.achFs) * P.achLH;
    return input.achievements.map((a) => ({ lines: wrap(x, a, maxW), lh2 }));
  };
  const total = (size: number) =>
    layout(size).reduce((s, b) => s + b.lines.length * b.lh2 + P.achGap, 0);
  while (P.headY + 24 + total(fs) > FOOT - 20 && fs > P.achMin) fs -= 1;
  let y = P.headY + 24;
  layout(fs).forEach((b, i) => {
    x.fillStyle = C.green;
    x.beginPath();
    x.arc(M + 24, y + b.lh2 * 0.5, 24, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = C.blue;
    x.font = `700 ${Math.round(fs * 0.78)}px ${FD}`;
    x.textAlign = 'center';
    x.fillText(String(i + 1), M + 24, y + b.lh2 * 0.5 + fs * 0.27);
    x.textAlign = 'left';
    x.fillStyle = C.white;
    x.font = `600 ${fs}px ${FB}`;
    b.lines.forEach((l, k) => x.fillText(l, M + 76, y + fs * 0.95 + k * b.lh2));
    y += b.lines.length * b.lh2 + P.achGap;
  });

  // Cierre
  const cf = format === 'story' ? 30 : 26;
  x.fillStyle = C.white;
  x.font = `400 ${cf}px ${FB}`;
  const pillH = format === 'story' ? 76 : 64;
  const bw = pillH * 0.62 * (beyonder.naturalWidth / beyonder.naturalHeight);
  const pw = bw + 56;
  wrap(x, input.labels.closing, W - M * 2 - pw - 40).forEach((l, k) =>
    x.fillText(l, M, FOOT + 36 + k * (cf * 1.4)),
  );
  const px = W - M - pw;
  const py = FOOT + 8;
  x.fillStyle = C.white;
  x.beginPath();
  x.roundRect(px, py, pw, pillH, pillH / 2);
  x.fill();
  x.drawImage(beyonder, px + 28, py + pillH * 0.19, bw, pillH * 0.62);

  return c;
}

export function canvasToPng(c: HTMLCanvasElement) {
  return new Promise<Blob>((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo generar la imagen'))), 'image/png'),
  );
}

/** Descarga (o comparte en móviles con Web Share de archivos) el PNG generado. */
export async function saveCard(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: 'image/png' });
  const touch = window.matchMedia('(hover:none),(pointer:coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      track('share_click', { share_platform: 'web_share', download_type: 'achievement' });
      await navigator.share({ files: [file], title: 'Beyonder Wrapped 2026' });
      return 'shared';
    } catch {
      /* cancelado: se intenta la descarga */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
