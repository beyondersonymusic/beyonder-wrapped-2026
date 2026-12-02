import type { RegionAudio } from './audio';
import type { PublicRegionEditorial } from './editorial';

export type RegionId = 'usl' | 'mexico' | 'cac' | 'records5020' | 'chile' | 'argentina';

/** Los seis Wrapped regionales más la Oficina Regional (LREG), que solo existe por URL directa. */
export type WrappedId = RegionId | 'lreg';

/** [etiqueta, cantidad] tal como venía en los prototipos. */
export type CountEntry = [label: string, count: number];

export interface TeamAward {
  name: string;
  emoji: string;
  title: string;
  titleEn: string;
  dedication: string;
  dedicationEn: string;
}

export interface Person {
  name: string;
  /** Mensajes en Asana. */
  comments: number;
  isBeyonder: boolean;
  tasksCreated: number;
  ratios: { thanks: number; emoji: number; exclamation: number };
}

export interface LatinGrammyWinner {
  artist: string;
  awards: number;
  work: string;
  categories: string;
  image?: string;
  /** Álbum/sencillo premiado en Spotify (verificado por título con oEmbed). */
  spotifyUrl?: string;
  workEn?: string;
  categoriesEn?: string;
}

export interface LatinGrammyPresence {
  artist: string;
  event?: string;
  eventEn?: string;
}

/** Alcance del enlace de un lanzamiento global respecto de la región activa. */
export type GlobalLinkScope = 'local' | 'shared' | 'other';

export interface GlobalLaunchArtist {
  artist: string;
  /** Actividades del artista en la región activa (0 en LREG, que muestra el total). */
  regionCount: number;
  /** Actividades totales del artista en todos los mercados. */
  total: number;
  /** Actividades por región [id de Sam: USL, México, CAC, 5020, Chile, Argentina, cantidad]. */
  byRegion: CountEntry[];
  /** Países / mercados participantes [nombre, actividades]. */
  countries: CountEntry[];
  image?: string;
  /** Solo si el enlace se validó contra el artista; `scope` indica si es la campaña local. */
  link?: { url: string; scope: GlobalLinkScope; country?: string };
}

export interface GlobalLaunches {
  /** Actividades de lanzamientos globales (región activa; en LREG, el total de la oficina). */
  total: number;
  artists: GlobalLaunchArtist[];
}

/** Datos exclusivos del Wrapped de la Oficina Regional (LREG). */
export interface LregExtras {
  regions: { id: RegionId; tasks: number }[];
  snapshot: { id: RegionId; tasks: number; types: CountEntry[]; globals: number }[];
  globalByRegion: { id: RegionId; n: number }[];
  globalCountries: CountEntry[];
  /** Campañas regionales de Sam (enlace válido, imagen incluida) que complementan la curaduría. */
  campaigns: {
    region: RegionId;
    month: number;
    artist?: string;
    title: string;
    url: string;
    platform?: string;
    image?: string;
  }[];
}

/** Contenido pesado de cada región: se carga bajo demanda solo al abrir su Wrapped. */
export interface RegionContent {
  stats: {
    /** Actividades enero–noviembre. */
    tasks: number;
    tasksByMonth: number[];
    comments: { total: number; partner: number; beyonder: number; byMonth: number[] };
    /**
     * Tareas de Asana vinculadas al trabajo (distintas de las actividades entregadas, `tasks`).
     * Actividades, tareas de Asana, movimientos (calendario), formularios y sesiones son conteos distintos.
     */
    asanaTotal?: number;
    /** `reported: true` = cifras agregadas reportadas por Sam; no se recalculan desde nuestra selección. */
    landings?: { visits: number; registrations: number; count: number; reported?: boolean };
  };
  monthLabels: string[];
  /**
   * Equipo de la contraparte para el reconocimiento colectivo (orden alfabético, sin cifras).
   * Los mensajes por persona se retiraron del repositorio (fase 07).
   */
  team: string[];
  /**
   * The People Behind the Music: integrantes originales y premios simbólicos (fase 05). Sin cifras: los
   * premios se asignaron a partir de evidencia del legado (interlocutor principal, solicitudes abiertas).
   */
  teamAwards: TeamAward[];
  activityTypes: CountEntry[];
  platforms: CountEntry[];
  artists: CountEntry[];
  /** Movimientos por día (YYYY-MM-DD). El orden de las claves se conserva (desempates). */
  heat: Record<string, number>;
  /**
   * Proyectos trabajados el día más intenso, cruzados por fecha exacta con WebOps/seguimiento. Solo con
   * coincidencias fiables; si falta, el bloque no se muestra.
   */
  hottestDayProjects?: string[];
  latinGrammy: { winners: LatinGrammyWinner[]; presence: LatinGrammyPresence[] };
  starGif?: string;
  /** Exclusivo CAC: carrito "Y lo mejor está por venir" de Somos FILTR. */
  filtrCart?: { logo?: string; covers: (string | undefined)[] };
  /** Cifras originales en disputa que no se muestran en la versión pública (se conservan en datos). */
  publicHidden?: {
    /** CAC: total de visitas/registros/landings sin reconciliar. */
    landingTotals?: boolean;
    /** México: pico de 794 mensajes en mayo pendiente de revisión. */
    peakCommentsCount?: boolean;
    /** 5020: número de premios y categorías del Latin Grammy en contradicción. */
    grammyAwardDetails?: boolean;
  };
  /** Etiquetas con contexto para tipos de actividad (p. ej. newsletters semanales + campaña). */
  activityLabels?: Record<string, string>;
  /** Lanzamientos globales (D.gl de Sam; D.glob en LREG). Sin bloque → la sección se oculta. */
  globalLaunches?: GlobalLaunches;
  /** Solo LREG. */
  lreg?: LregExtras;
}

export interface RegionTheme {
  /** Color de fondo de la identidad en hub/reproductor. */
  surface: string;
  /** Texto sobre surface. */
  ink: string;
  /** Acento (progreso, visualizador, botón principal). */
  accent: string;
  /** Texto sobre accent. */
  accentInk: string;
  /** Color de la barra de navegador (meta theme-color). */
  themeColor: string;
}

export interface RegionConfig {
  id: WrappedId;
  /** Segmento de URL (sin barra): usl, mexico, cac, 5020, chile, argentina. */
  path: string;
  /** Código corto usado por la plantilla original (USL, CAC, 5020…). */
  shortCode: string;
  /** Nombre en el hub y en el título del documento. */
  name: string;
  /** Nombre para el título del documento: "<titleName> | Beyonder Wrapped 2026". */
  titleName: string;
  /** Nombre completo (portada del Wrapped). */
  fullName: string;
  /** Unidad de negocio para el hub. */
  label: string;
  /** Interlocutor en los textos ("Sony" o "5020"). */
  partnerLabel: string;
  /** Etiqueta para "Total …". */
  totalLabel: string;
  logo: { src: string; alt: string; wide: boolean; showRegionName: boolean };
  theme: RegionTheme;
  /** Sin `audio` el Wrapped se inicia sin música (LREG: no hay recurso musical autorizado). */
  audio?: RegionAudio;
  load: () => Promise<{ default: RegionContent }>;
  /** Contenido editorial público (Our Greatest Hits y bloques transversales). */
  loadEditorial: () => Promise<{ default: PublicRegionEditorial }>;
}

/** Región listada en el hub (las seis regionales; LREG no es una de ellas). */
export type HubRegionConfig = RegionConfig & { id: RegionId };
