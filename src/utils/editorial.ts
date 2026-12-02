import type { PublicBeyondBordersProject, PublicHighlight } from '../types/editorial';
import type { RegionId } from '../types/region';

const MONTH_ABBR = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov'];

/** «Ene–Nov» → [0, 10]; null si el periodo no es un rango de meses reconocible. */
export function periodRange(period: string): [number, number] | null {
  const m = period.toLowerCase().match(/^([a-z]{3})\w*\s*[–-]\s*([a-z]{3})/);
  if (!m) return null;
  const a = MONTH_ABBR.indexOf(m[1]);
  const b = MONTH_ABBR.indexOf(m[2]);
  return a >= 0 && b >= a ? [a, b] : null;
}

/** Proyectos de Beyond Borders visibles en una región: nunca los de la propia región. */
export const beyondBordersFor = (projects: PublicBeyondBordersProject[], region: RegionId) =>
  projects.filter((p) => !p.excludeIn.includes(region));

/** Nombres de los chips: primer nombre del equipo (como el original); CAC añade a Fabián. */
export function stickerNames(team: string[], shortCode: string) {
  const names = team.map((n) => {
    const f = n.trim().split(/\s+/)[0];
    return /^(bernarda|bernie)$/i.test(f) ? 'Berny' : f;
  });
  if (shortCode === 'CAC' && !names.includes('Fabián')) names.push('Fabián');
  return names;
}

/** Texto localizado de una tarjeta (los nombres propios no se traducen). */
export function localized(h: PublicHighlight, lang: 'es' | 'en') {
  const en = lang === 'en' ? h.en : undefined;
  return {
    title: en?.title ?? h.title,
    description: en?.description ?? h.description,
    tags: en?.tags ?? h.tags,
  };
}
