import { track } from '../../../lib/analytics';
/**
 * Stickers para WhatsApp — portado sin cambios de diseño del <script> original de los prototipos
 * (references/html, bloque «sticker pack»). 7 stickers 512×512 por persona dibujados en canvas,
 * exportados a WebP (o PNG si el navegador no codifica WebP), compartidos con Web Share o
 * descargados en un ZIP (sin compresión, generado en el navegador).
 */
type Ctx = CanvasRenderingContext2D;

const K = { b: '#080816', p: '#DF1A90', g: '#AAE800', w: '#F6F6F6' };

const mk = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  return c;
};

function fit(x: Ctx, s: string, fam: string, w: number | string, max: number, sz: number) {
  x.font = w + ' ' + sz + 'px ' + fam;
  while (x.measureText(s).width > max && sz > 10) {
    sz -= 2;
    x.font = w + ' ' + sz + 'px ' + fam;
  }
  return sz;
}
function heart(x: Ctx, cx: number, cy: number, s: number, col: string) {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.beginPath();
  x.moveTo(0, 0.35);
  x.bezierCurveTo(-1.1, -0.35, -0.55, -1, 0, -0.45);
  x.bezierCurveTo(0.55, -1, 1.1, -0.35, 0, 0.35);
  x.fillStyle = col;
  x.fill();
  x.restore();
}
function outl(x: Ctx, fill: string, lw?: number) {
  x.lineJoin = 'round';
  x.lineWidth = lw || 26;
  x.strokeStyle = K.w;
  x.stroke();
  x.fillStyle = fill;
  x.fill();
}
function dotText(x: Ctx, s: string, cx: number, cy: number, max: number, sz: number, col?: string) {
  const f = fit(x, s, 'Outfit,Poppins,sans-serif', 600, max, sz);
  const w = x.measureText(s).width;
  const d = f * 0.16;
  x.fillStyle = col || K.b;
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  const sx = cx - (w + d * 1.6) / 2;
  x.fillText(s, sx, cy + f * 0.34);
  x.beginPath();
  x.arc(sx + w + d * 0.9, cy + f * 0.34 - d * 0.5, d * 0.5, 0, 7);
  x.fillStyle = K.p;
  x.fill();
}
function txt(
  x: Ctx,
  s: string,
  cx: number,
  cy: number,
  max: number,
  sz: number,
  col: string,
  fam?: string,
) {
  const f = fit(x, s, fam || "Unbounded,'Arial Black',sans-serif", 700, max, sz);
  x.fillStyle = col;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(s, cx, cy);
  return f;
}
function rr(x: Ctx, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}
function vin(x: Ctx, cx: number, cy: number, R: number, lab: string, hole?: string) {
  x.beginPath();
  x.arc(cx, cy, R, 0, 7);
  x.fillStyle = '#0b0b1c';
  x.fill();
  for (let r = R - 8; r > R * 0.42; r -= 7) {
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.strokeStyle = 'rgba(255,255,255,.07)';
    x.lineWidth = 2;
    x.stroke();
  }
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(255,255,255,.35)';
  x.lineWidth = Math.max(4, R * 0.035);
  x.beginPath();
  x.arc(cx, cy, R * 0.93, -0.9, -0.2);
  x.stroke();
  x.beginPath();
  x.arc(cx, cy, R * 0.93, 2.2, 2.9);
  x.stroke();
  x.beginPath();
  x.arc(cx, cy, R * 0.38, 0, 7);
  x.fillStyle = lab;
  x.fill();
  x.beginPath();
  x.arc(cx, cy, R * 0.05, 0, 7);
  x.fillStyle = hole || K.w;
  x.fill();
}

const DRAW: Record<string, (x: Ctx, n: string) => void> = {
  disc(x, n) {
    x.beginPath();
    x.arc(256, 256, 226, 0, 7);
    outl(x, '#0b0b1c', 22);
    for (let r = 218; r > 150; r -= 7) {
      x.beginPath();
      x.arc(256, 256, r, 0, 7);
      x.strokeStyle = 'rgba(255,255,255,.07)';
      x.lineWidth = 2;
      x.stroke();
    }
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(255,255,255,.35)';
    x.lineWidth = 8;
    x.beginPath();
    x.arc(256, 256, 226, -0.9, -0.2);
    x.stroke();
    x.beginPath();
    x.arc(256, 256, 226, 2.2, 2.9);
    x.stroke();
    x.beginPath();
    x.arc(256, 256, 150, 0, 7);
    x.fillStyle = K.w;
    x.fill();
    dotText(x, n.toLowerCase(), 256, 256, 262, 150);
  },
  gracias(x) {
    x.beginPath();
    x.arc(256, 256, 226, 0, 7);
    outl(x, K.p, 26);
    txt(x, 'Gracias', 256, 236, 330, 76, '#fff');
    heart(x, 256, 340, 64, K.g);
  },
  vinilo(x) {
    x.beginPath();
    x.arc(326, 256, 166, 0, 7);
    x.lineWidth = 26;
    x.lineJoin = 'round';
    x.strokeStyle = K.w;
    x.stroke();
    vin(x, 326, 256, 166, K.g, K.b);
    rr(x, 20, 76, 358, 360, 24);
    outl(x, K.p, 26);
    x.beginPath();
    x.arc(199, 256, 130, 0, 7);
    x.strokeStyle = 'rgba(255,255,255,.55)';
    x.lineWidth = 5;
    x.stroke();
    x.fillStyle = K.w;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    const f = fit(x, 'b', 'Outfit,Poppins,sans-serif', 600, 130, 215);
    x.fillText('b', 190, 256 + f * 0.3);
    x.beginPath();
    x.arc(190 + x.measureText('b').width / 2 + 18, 256 + f * 0.3 - 11, 16, 0, 7);
    x.fillStyle = K.g;
    x.fill();
    x.fillStyle = K.b;
    x.font = '700 24px Poppins,sans-serif';
    x.textAlign = 'left';
    x.fillText('LP · 33 RPM', 50, 414);
  },
  cd(x) {
    x.save();
    x.translate(256, 256);
    x.scale(0.84, 0.84);
    x.translate(-256, -256);
    x.beginPath();
    x.arc(256, 256, 226, 0, 7);
    outl(x, '#dfe3ee', 26);
    const g = x.createRadialGradient(256, 256, 40, 256, 256, 226);
    g.addColorStop(0, '#f5f6fb');
    g.addColorStop(0.5, '#cfd5e6');
    g.addColorStop(1, '#eef0f8');
    x.beginPath();
    x.arc(256, 256, 226, 0, 7);
    x.fillStyle = g;
    x.fill();
    const cols = ['rgba(223,26,144,.45)', 'rgba(170,232,0,.45)', 'rgba(138,0,138,.35)'];
    for (let i = 0; i < 6; i++) {
      x.beginPath();
      x.moveTo(256, 256);
      x.arc(256, 256, 226, i * 1.047, i * 1.047 + 0.5);
      x.closePath();
      x.fillStyle = cols[i % 3];
      x.fill();
    }
    x.beginPath();
    x.arc(256, 256, 92, 0, 7);
    x.fillStyle = '#f6f6f6';
    x.fill();
    x.beginPath();
    x.arc(256, 256, 92, 0, 7);
    x.strokeStyle = 'rgba(8,8,22,.25)';
    x.lineWidth = 4;
    x.stroke();
    x.save();
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.arc(256, 256, 34, 0, 7);
    x.fill();
    x.restore();
    x.beginPath();
    x.arc(256, 256, 34, 0, 7);
    x.strokeStyle = K.w;
    x.lineWidth = 10;
    x.stroke();
    x.beginPath();
    x.arc(256, 256, 226, -2.6, -1.9);
    x.strokeStyle = 'rgba(255,255,255,.9)';
    x.lineWidth = 10;
    x.lineCap = 'round';
    x.stroke();
    x.restore();
  },
  tornamesa(x) {
    rr(x, 30, 70, 452, 372, 38);
    outl(x, K.p, 26);
    rr(x, 48, 88, 416, 336, 26);
    x.fillStyle = 'rgba(8,8,22,.12)';
    x.fill();
    vin(x, 240, 270, 150, K.g, K.b);
    x.beginPath();
    x.arc(420, 128, 32, 0, 7);
    x.fillStyle = K.b;
    x.fill();
    x.beginPath();
    x.arc(420, 128, 12, 0, 7);
    x.fillStyle = '#cfcfe6';
    x.fill();
    x.strokeStyle = K.w;
    x.lineWidth = 14;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(420, 128);
    x.lineTo(420, 300);
    x.lineTo(352, 366);
    x.stroke();
    x.strokeStyle = K.b;
    x.lineWidth = 4;
    x.stroke();
    x.save();
    x.translate(352, 366);
    x.rotate(-0.78);
    rr(x, -16, -10, 46, 24, 6);
    x.fillStyle = K.b;
    x.fill();
    x.restore();
    x.beginPath();
    x.arc(84, 392, 10, 0, 7);
    x.fillStyle = K.g;
    x.fill();
    x.beginPath();
    x.arc(444, 392, 16, 0, 7);
    x.fillStyle = K.w;
    x.fill();
  },
  cassette(x) {
    const T = 106;
    const H = 300;
    rr(x, 21, T, 470, H, 22);
    outl(x, K.p, 26);
    rr(x, 48, 126, 416, 176, 12);
    x.fillStyle = K.w;
    x.fill();
    x.fillStyle = K.b;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const f = fit(x, 'mix 2026', 'Outfit,Poppins,sans-serif', 600, 250, 58);
    x.fillText('mix 2026', 256, 160);
    x.fillStyle = K.p;
    x.beginPath();
    x.arc(256 + x.measureText('mix 2026').width / 2 + 11, 160 + f * 0.2, f * 0.07, 0, 7);
    x.fill();
    x.fillStyle = 'rgba(8,8,22,.55)';
    x.font = '600 17px Poppins,sans-serif';
    x.fillText('@beyonderagency', 256, 200);
    x.fillStyle = K.p;
    x.beginPath();
    x.arc(76, 150, 15, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.font = '700 17px Poppins,sans-serif';
    x.fillText('A', 76, 151);
    rr(x, 128, 216, 256, 68, 34);
    x.fillStyle = '#0b0b1c';
    x.fill();
    x.save();
    rr(x, 128, 216, 256, 68, 34);
    x.clip();
    x.fillStyle = '#3a261c';
    x.beginPath();
    x.arc(190, 250, 33, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(322, 250, 27, 0, 7);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.12)';
    x.beginPath();
    x.arc(190, 250, 33, 3.6, 4.6);
    x.lineWidth = 0;
    x.fill();
    x.restore();
    [190, 322].forEach((cx) => {
      x.beginPath();
      x.arc(cx, 250, 21, 0, 7);
      x.fillStyle = K.w;
      x.fill();
      x.beginPath();
      x.arc(cx, 250, 14, 0, 7);
      x.fillStyle = '#0b0b1c';
      x.fill();
      x.fillStyle = K.w;
      for (let k = 0; k < 6; k++) {
        x.save();
        x.translate(cx, 250);
        x.rotate((k * Math.PI) / 3);
        x.fillRect(-2.5, -15, 5, 8);
        x.restore();
      }
    });
    x.strokeStyle = '#3a261c';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(190, 283);
    x.lineTo(322, 283);
    x.stroke();
    x.beginPath();
    x.moveTo(98, T + H);
    x.lineTo(138, 324);
    x.lineTo(374, 324);
    x.lineTo(414, T + H);
    x.closePath();
    x.fillStyle = K.b;
    x.fill();
    rr(x, 222, 366, 68, 28, 6);
    x.fillStyle = K.p;
    x.fill();
    x.fillStyle = K.w;
    [
      [176, 386],
      [336, 386],
    ].forEach((a) => {
      x.beginPath();
      x.arc(a[0], a[1], 9, 0, 7);
      x.fill();
    });
    [
      [196, 350],
      [316, 350],
    ].forEach((a) => {
      rr(x, a[0] - 14, a[1] - 9, 28, 18, 4);
      x.fillStyle = K.w;
      x.fill();
    });
    x.fillStyle = K.b;
    [
      [40, 124],
      [472, 124],
      [40, 388],
      [472, 388],
    ].forEach((a) => {
      x.beginPath();
      x.arc(a[0], a[1], 7, 0, 7);
      x.fill();
      x.strokeStyle = K.w;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(a[0] - 4, a[1] - 4);
      x.lineTo(a[0] + 4, a[1] + 4);
      x.stroke();
    });
  },
  audifonos(x) {
    x.lineCap = 'round';
    x.strokeStyle = K.w;
    x.lineWidth = 60;
    x.beginPath();
    x.arc(256, 278, 176, Math.PI, 2 * Math.PI);
    x.stroke();
    rr(x, 26, 270, 124, 196, 52);
    x.lineWidth = 26;
    x.stroke();
    rr(x, 362, 270, 124, 196, 52);
    x.stroke();
    x.strokeStyle = K.b;
    x.lineWidth = 34;
    x.beginPath();
    x.arc(256, 278, 176, Math.PI, 2 * Math.PI);
    x.stroke();
    rr(x, 26, 270, 124, 196, 52);
    x.fillStyle = K.p;
    x.fill();
    rr(x, 362, 270, 124, 196, 52);
    x.fill();
    rr(x, 92, 292, 68, 152, 34);
    x.fillStyle = K.g;
    x.fill();
    rr(x, 352, 292, 68, 152, 34);
    x.fill();
    x.beginPath();
    x.arc(66, 368, 14, 0, 7);
    x.arc(446, 368, 14, 0, 7);
    x.fillStyle = K.b;
    x.fill();
  },
};

const ORD = ['disc', 'gracias', 'tornamesa', 'cassette', 'cd', 'vinilo', 'audifonos'];

export interface StickerFile {
  name: string;
  blob: Blob;
}

function toBlob(c: HTMLCanvasElement): Promise<{ b: Blob; e: string }> {
  return new Promise((resolve) =>
    c.toBlob(
      (b) => {
        if (b && b.type === 'image/webp') resolve({ b, e: 'webp' });
        else c.toBlob((p) => resolve({ b: p!, e: 'png' }), 'image/png');
      },
      'image/webp',
      0.92,
    ),
  );
}

const cache = new Map<string, Promise<StickerFile[]>>();

/** Genera (y cachea) los 7 stickers de una persona. */
export function buildStickers(name: string): Promise<StickerFile[]> {
  const hit = cache.get(name);
  if (hit) return hit;
  const load = document.fonts?.load
    ? Promise.all([
        document.fonts.load('700 40px Unbounded'),
        document.fonts.load('600 40px Outfit'),
        document.fonts.load('700 30px Poppins'),
      ]).catch(() => undefined)
    : Promise.resolve();
  const p = load
    .then(() =>
      Promise.all(
        ORD.map((k) => {
          const c = mk();
          DRAW[k](c.getContext('2d')!, name);
          return toBlob(c);
        }),
      ),
    )
    .then((R) =>
      R.map((r, j) => ({ name: `sticker-${name.toLowerCase()}-${j + 1}.${r.e}`, blob: r.b })),
    );
  cache.set(name, p);
  return p;
}

/* ---------- ZIP sin compresión (STORE), como el original ---------- */
let crcTable: number[] | null = null;
function crc(u: Uint8Array) {
  if (!crcTable) {
    crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < u.length; i++) c = crcTable[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zip(files: { n: string; d: Uint8Array }[]) {
  const P: BlobPart[] = [];
  const C: BlobPart[] = [];
  let o = 0;
  let cs = 0;
  const enc = new TextEncoder();
  files.forEach((f) => {
    const nm = enc.encode(f.n);
    const d = f.d;
    const cr = crc(d);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true);
    h.setUint16(8, 0, true);
    h.setUint32(14, cr, true);
    h.setUint32(18, d.length, true);
    h.setUint32(22, d.length, true);
    h.setUint16(26, nm.length, true);
    P.push(h.buffer, nm, d as Uint8Array<ArrayBuffer>);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint32(16, cr, true);
    c.setUint32(20, d.length, true);
    c.setUint32(24, d.length, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, o, true);
    C.push(c.buffer, nm);
    cs += 46 + nm.length;
    o += 30 + nm.length + d.length;
  });
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true);
  e.setUint32(16, o, true);
  return new Blob([...P, ...C, e.buffer], { type: 'application/zip' });
}

function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Comparte los stickers (Web Share con archivos) o, si no es posible, descarga un ZIP. */
export async function deliverStickers(name: string) {
  const R = await buildStickers(name);
  const files = R.map((r) => new File([r.blob], r.name, { type: r.blob.type }));
  try {
    if (navigator.canShare && navigator.canShare({ files })) {
      track('share_click', { share_platform: 'web_share', download_type: 'sticker_pack' });
      await navigator.share({ files, title: 'Stickers de ' + name }).catch(() => undefined);
      return 'shared' as const;
    }
  } catch {
    /* sin Web Share: se descarga el ZIP */
  }
  const A = await Promise.all(R.map((r) => r.blob.arrayBuffer()));
  download(
    zip(R.map((r, j) => ({ n: r.name, d: new Uint8Array(A[j]) }))),
    'stickers-' + name.toLowerCase() + '.zip',
  );
  return 'zip' as const;
}
