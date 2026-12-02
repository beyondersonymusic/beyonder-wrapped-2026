import type { Key } from '../i18n/dictionary';
import type { RegionContent, RegionId } from '../types/region';

/**
 * Regional Achievement Cards — configuración pública (fase 06).
 *
 * 3 logros cualitativos documentados + 4 métricas destacadas. Las métricas se resuelven en tiempo de
 * ejecución desde las estadísticas regionales ya públicas (las mismas de las diapositivas «Hicimos…»
 * y «Los números del año»), nunca se escriben aquí. No se usan cifras controvertidas (totales de
 * landings de CAC, premios Grammy en disputa, pico de mensajes de México), métricas individuales ni
 * Beyond Borders como logro cuantitativo. Ver docs/editorial/ACHIEVEMENT_CARDS.md.
 */
export type MetricId = 'tasks' | 'messages' | 'landings' | 'forms' | 'presaves' | 'newsletters';

const TYPE_OF: Partial<Record<MetricId, string>> = {
  landings: 'Concurso / Landing',
  forms: 'Formulario',
  presaves: 'Pre-save',
  newsletters: 'Newsletter',
};

export function metricValue(id: MetricId, content: RegionContent): number {
  if (id === 'tasks') return content.stats.tasks;
  if (id === 'messages') return content.stats.comments.partner + content.stats.comments.beyonder;
  return content.activityTypes.find(([label]) => label === TYPE_OF[id])?.[1] ?? 0;
}

export const METRIC_LABEL: Record<MetricId, Key> = {
  tasks: 'ach.metric.tasks',
  messages: 'ach.metric.messages',
  landings: 'ach.metric.landings',
  forms: 'ach.metric.forms',
  presaves: 'ach.metric.presaves',
  newsletters: 'ach.metric.newsletters',
};

interface Bi {
  es: string;
  en: string;
}

export interface AchievementCardConfig {
  /** Narrativa regional (titular aprobado). */
  title: Bi;
  /** Exactamente 3 logros. */
  achievements: [Bi, Bi, Bi];
  /** Exactamente 4 métricas. */
  metrics: [MetricId, MetricId, MetricId, MetricId];
}

export const ACHIEVEMENTS: Record<RegionId, AchievementCardConfig> = {
  usl: {
    title: { es: 'Más allá de una landing.', en: 'More than a landing.' },
    achievements: [
      {
        es: 'Shakira FC: trivia, line-up y Soccer Cards en una experiencia bilingüe',
        en: 'Shakira FC: trivia, line-up and Soccer Cards in a bilingual experience',
      },
      {
        es: 'Milo J: videos de fans adaptados de Perú a Colombia',
        en: 'Milo J: fan videos adapted from Peru to Colombia',
      },
      {
        es: 'Editores creativos: Fulanito, postales de verano y tarjetas navideñas',
        en: 'Creative editors: Fulanito, summer postcards and Christmas cards',
      },
    ],
    metrics: ['tasks', 'landings', 'forms', 'messages'],
  },
  mexico: {
    title: { es: 'Grandes ideas, grandes comunidades.', en: 'Big ideas, big communities.' },
    achievements: [
      {
        es: 'Natanael Cano: preventa con códigos únicos para tres ciudades',
        en: 'Natanael Cano: presale with unique codes for three cities',
      },
      {
        es: 'Mes Kenini: cuatro eras y una comunidad que representó a su equipo',
        en: 'Mes Kenini: four eras and a community that represented its team',
      },
      {
        es: 'The Next Star Drop: diseños de fans y votación pública',
        en: 'The Next Star Drop: fan designs and public voting',
      },
    ],
    metrics: ['tasks', 'landings', 'forms', 'presaves'],
  },
  cac: {
    title: { es: 'Una región. Grandes experiencias.', en: 'One region. Great experiences.' },
    achievements: [
      {
        es: 'SomosFiltr: Shows, Moods y Photo Dump en una plataforma en evolución',
        en: 'SomosFiltr: Shows, Moods and Photo Dump in an evolving platform',
      },
      {
        es: 'Dos newsletters semanales: Sony Music CAC y Filtr CAC',
        en: 'Two weekly newsletters: Sony Music CAC and Filtr CAC',
      },
      {
        es: 'Una landing, múltiples mercados: experiencias geolocalizadas',
        en: 'One landing, multiple markets: geolocated experiences',
      },
    ],
    metrics: ['tasks', 'landings', 'presaves', 'messages'],
  },
  records5020: {
    title: {
      es: 'Cada lanzamiento, una nueva conexión.',
      en: 'Every release, a new connection.',
    },
    achievements: [
      {
        es: 'BORONDO World: colaboración web y comunicación por correo',
        en: 'BORONDO World: web collaboration and email communication',
      },
      {
        es: 'Journeys de email para Kany García, Nanpa Básico, Noreh y CA7RIEL & Paco Amoroso',
        en: 'Email journeys for Kany García, Nanpa Básico, Noreh and CA7RIEL & Paco Amoroso',
      },
      {
        es: 'Latin Grammy 2026: CA7RIEL & Paco Amoroso',
        en: 'Latin Grammy 2026: CA7RIEL & Paco Amoroso',
      },
    ],
    metrics: ['tasks', 'newsletters', 'presaves', 'messages'],
  },
  chile: {
    title: { es: 'Viernes tras viernes.', en: 'Friday after Friday.' },
    achievements: [
      {
        es: 'Newsletter semanal de enero a noviembre',
        en: 'A weekly newsletter from January to November',
      },
      {
        es: 'Una colección de pre-saves para el talento chileno',
        en: 'A pre-save collection for Chilean talent',
      },
      {
        es: 'Campañas globales adaptadas para el público local',
        en: 'Global campaigns adapted for the local audience',
      },
    ],
    metrics: ['tasks', 'presaves', 'messages', 'forms'],
  },
  argentina: {
    title: { es: 'Nuevas formas de vivir la música.', en: 'New ways to experience music.' },
    achievements: [
      {
        es: 'BOM — Bailar o Morir, con fechas de conciertos vía Bandsintown',
        en: 'BOM — Bailar o Morir, with concert dates via Bandsintown',
      },
      { es: 'Nicki Nicole — Jazmines para ti', en: 'Nicki Nicole — Jazmines para ti' },
      {
        es: 'Global Campaigns, Local Connections: cinco adaptaciones internacionales',
        en: 'Global Campaigns, Local Connections: five international adaptations',
      },
    ],
    metrics: ['tasks', 'forms', 'landings', 'presaves'],
  },
};
