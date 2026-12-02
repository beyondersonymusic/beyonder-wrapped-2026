/**
 * Lógica derivada de los prototipos originales (references/html, bloque <script>), portada sin
 * cambios de comportamiento: mismas reglas de selección, desempates y redondeos.
 */
import type { CountEntry, RegionContent } from '../types/region';

export const fmt = (n: number) => Number(n).toLocaleString('es-MX');

/** Title case en español (tc del original). */
export function titleCase(x: string) {
  const L: Record<string, 1> = {
    de: 1,
    del: 1,
    la: 1,
    las: 1,
    los: 1,
    y: 1,
    da: 1,
    van: 1,
    von: 1,
    e: 1,
  };
  return String(x)
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => {
      if (i > 0 && L[w]) return w;
      return w.replace(
        /(^|[-'’.&(])([a-záéíóúüñ])/g,
        (_m, a: string, b: string) => a + b.toUpperCase(),
      );
    })
    .join(' ');
}

export const initials = (n: string) =>
  n
    .split(' ')
    .map((x) => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const peakIndex = (arr: number[]) => arr.indexOf(Math.max(...arr));

/** Día con más movimientos. En empates gana el primero en el orden original de claves. */
export function hottestDay(heat: Record<string, number>) {
  const key = Object.keys(heat).sort((a, b) => heat[b] - heat[a])[0];
  if (!key) return null;
  const d = new Date(key + 'T12:00:00');
  return {
    key,
    count: heat[key],
    weekday: d.getDay(),
    day: d.getDate(),
    month: d.getMonth(),
  };
}

export interface HeatCell {
  level: number;
  title: string;
  delayMs: number;
  finalOpacity: number;
}

/** Calendario de calor: 11 meses × 11 grupos de ~3 días; el nivel usa el máximo del grupo. */
export function buildHeatGrid(heat: Record<string, number>, monthLabels: string[]) {
  const hd = hottestDay(heat);
  const max = hd ? hd.count : 1;
  return monthLabels.slice(0, 11).map((label, m) => {
    const dim = new Date(2026, m + 1, 0).getDate();
    const cells: HeatCell[] = [];
    for (let g = 0; g < 11; g++) {
      let n = 0;
      let k0 = '';
      for (let d = g * 3 + 1; d <= Math.min(g === 10 ? 31 : g * 3 + 3, dim); d++) {
        const key = `2026-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const v = heat[key] || 0;
        if (v > n) {
          n = v;
          k0 = key;
        }
      }
      const level = n === 0 ? 0 : Math.min(5, 1 + Math.floor((n / max) * 4.4));
      cells.push({
        level,
        title: `${k0}: ${n}`,
        delayMs: Math.round(((((m * 11 + g) * 2654435761) % 1000) / 1000) * 1900),
        finalOpacity: [0.45, 0.7, 0.85, 1, 1, 1][level],
      });
    }
    return { label, cells };
  });
}

/** Une variantes de un mismo artista (acentos/mayúsculas) y ordena por cantidad. */
export function mergeArtists(list: CountEntry[]): CountEntry[] {
  const m: Record<string, number> = {};
  const o: CountEntry[] = [];
  list.forEach((x) => {
    const k = x[0]
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim();
    if (m[k] === undefined) {
      m[k] = o.length;
      o.push([x[0], x[1]]);
    } else {
      const t = o[m[k]];
      t[1] += x[1];
      if (/[áéíóúñ]/i.test(x[0]) && !/[áéíóúñ]/i.test(t[0])) t[0] = x[0];
    }
  });
  return o.sort((a, b) => b[1] - a[1]);
}

export type SlideBg = 'bg-pink' | 'bg-green' | 'bg-purple' | 'bg-blue' | 'bg-white';

/** Evita dos fondos iguales consecutivos (excepto la portada), como el original. */
export function fixConsecutiveBackgrounds(bgs: SlideBg[], isCover: boolean[]): SlideBg[] {
  const P: SlideBg[] = ['bg-pink', 'bg-green', 'bg-purple', 'bg-blue', 'bg-white'];
  const out = bgs.slice();
  for (let i = 1; i < out.length; i++) {
    const c = out[i];
    const p = out[i - 1];
    if (c === p && !isCover[i]) {
      const n = out[i + 1] ?? '';
      out[i] = P.filter((x) => x !== p && x !== n)[i % 3];
    }
  }
  return out;
}

/** Resumen precalculado para las diapositivas. */
export function deriveWrapped(content: RegionContent, monthLabels: string[]) {
  const { stats } = content;
  return {
    peakMonth: peakIndex(stats.tasksByMonth),
    peakCommentsMonth: peakIndex(stats.comments.byMonth),
    hottest: hottestDay(content.heat),
    heatGrid: buildHeatGrid(content.heat, monthLabels),
    artists: mergeArtists(content.artists),
  };
}
