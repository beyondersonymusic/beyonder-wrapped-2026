import type { RegionId } from './region';

/**
 * Modelo editorial de la Fase 03.
 *
 * El registro completo (`src/data/editorial/registry.ts`) es INTERNO: contiene referencias de
 * inventario, estados de fuente y notas. Nunca se importa desde la app. El plugin de Vite
 * `wrappedEditorial` publica solo los campos `Public*` de las entradas elegibles mediante los
 * módulos virtuales `virtual:wrapped-editorial/<región>` y `virtual:wrapped-editorial/beyond-borders`.
 */

/** Tipo de entregable (se muestra como etiqueta). */
export type HighlightKind =
  | 'experience' // landing interactiva / UGC
  | 'contest' // concurso o giveaway
  | 'form' // formulario de registro
  | 'presale' // preventa con formulario y correos
  | 'email-journey' // secuencia de correos de lanzamiento
  | 'weekly-newsletter'
  | 'presave'
  | 'platform' // plataforma o ecosistema (SomosFiltr)
  | 'web' // sitio web
  | 'crm' // integración CRM
  | 'collection'; // agrupación de piezas

/**
 * Evidencia de publicación.
 * - source-confirmed: la fuente documenta publicación/lanzamiento/envío/finalización.
 * - live-url: la URL pública respondió con la campaña al comprobarla (ver linkCheck).
 * - delivered: entrega confirmada (WebOps/tarea entregada). Se muestra como trabajo desarrollado, sin
 *   afirmar envío ni publicación (fase 04).
 * - unconfirmed: sin evidencia suficiente o condicionado a publicación; NO se muestra.
 * - conditional: depende de un lanzamiento futuro (p. ej. Viste a Paloma); NO se muestra.
 */
export type PublicationEvidence =
  'source-confirmed' | 'live-url' | 'delivered' | 'unconfirmed' | 'conditional';

export interface LinkCheck {
  /** Fecha ISO de la comprobación. */
  date: string;
  status: number;
  /** <title> recibido, para confirmar que es la campaña correcta. */
  pageTitle: string;
}

export type ImageSource = 'landing-capture-2026-12-02' | 'prototype-capture';

export interface GroupMember {
  refs: string[];
  artist: string;
  title: string;
  evidence: PublicationEvidence;
  link?: string;
}

export interface EditorialEntry {
  /** ID estable (no cambia aunque cambie el copy). */
  id: string;
  region: RegionId;
  /** IDs del inventario histórico (MASTER_CAMPAIGN_INVENTORY). */
  refs: string[];
  kind: HighlightKind;
  /** Periodo documental (no necesariamente fecha exacta de publicación). */
  period: string;
  artist?: string;
  title: string;
  /** Copy público (EDITORIAL_CONTENT.md, ajustado al estado verificado). */
  description: string;
  image?: string;
  imageSource?: ImageSource;
  /** URL pública verificada. Solo se publica si `linkCheck` es 200 y `showLink` no es false. */
  url?: string;
  linkCheck?: LinkCheck;
  /** false = no mostrar CTA aunque la URL responda (p. ej. bloqueo geográfico para la región). */
  showLink?: boolean;
  evidence: PublicationEvidence;
  /** Estado tal como figura en la fuente (interno). */
  sourceStatus: string;
  featured?: boolean;
  /** Chips públicas (capacidades, plataformas…). */
  tags?: string[];
  /** Selecciones aprobadas que representa la entrada (agrupación aprobada como varias selecciones). Por defecto 1. */
  selectionCount?: number;
  /** Agrupaciones: miembros; solo los confirmados se publican. */
  members?: GroupMember[];
  /** Notas internas: motivo de ocultación, pendientes, decisiones. */
  notes?: string;
}

export interface RegionIntro {
  kicker: string;
  headline: string;
  subhead: string;
}

/** Bloque transversal cualitativo (sin cifras no verificadas). */
export interface TransversalBlock {
  id: string;
  kicker: string;
  title: string;
  body: string;
  cards?: { title: string; body: string; logo?: string; logoAlt?: string }[];
  /** Captura real que ilustra el bloque (p. ej. «Jazmines para ti»). */
  image?: string;
  imageAlt?: string;
  chips?: string[];
  footnote?: string;
  /** Traducción al inglés del bloque (si existe). */
  en?: {
    kicker?: string;
    title: string;
    body: string;
    cards?: { title: string; body: string }[];
    chips?: string[];
    footnote?: string;
  };
}

export interface RegionEditorial {
  intro: RegionIntro;
  entries: EditorialEntry[];
  blocks?: TransversalBlock[];
}

export interface BeyondBordersEntry {
  id: string;
  refs: string[];
  title: string;
  artist?: string;
  /** Región de origen (etiqueta pública). */
  originLabel: string;
  /** Regiones del Wrapped donde NO se muestra (su propia región). */
  excludeIn: RegionId[];
  capability: string;
  description: string;
  image?: string;
  url?: string;
  linkCheck?: LinkCheck;
  showLink?: boolean;
  evidence: PublicationEvidence;
  /** Bloqueo editorial adicional (autorización de difusión, recurso faltante…). */
  blockedReason?: string;
  /** Excepción autorizada al criterio de publicación (se muestra sin evidencia). */
  authorizedException?: boolean;
  /** Se identifica públicamente como proyecto en desarrollo. */
  inDevelopment?: boolean;
  sourceStatus: string;
  notes?: string;
}

/* ---------- Proyecciones públicas (lo único que llega al bundle) ---------- */

export interface PublicHighlight {
  id: string;
  kind: HighlightKind;
  period: string;
  artist?: string;
  title: string;
  description: string;
  image?: string;
  link?: string;
  featured?: boolean;
  /** Solo en LREG: región de la que proviene la campaña curada. */
  region?: RegionId;
  tags?: string[];
  members?: { artist: string; title: string; titleEn?: string; link?: string }[];
  /** Traducción al inglés (descripción y títulos genéricos; los nombres propios no se traducen). */
  en?: { title?: string; description: string; tags?: string[] };
}

export interface PublicRegionEditorial {
  intro: RegionIntro;
  introEn: { headline: string; subhead: string };
  highlights: PublicHighlight[];
  blocks: TransversalBlock[];
}

export interface PublicBeyondBordersProject {
  id: string;
  title: string;
  artist?: string;
  originLabel: string;
  excludeIn: RegionId[];
  capability: string;
  description: string;
  image?: string;
  link?: string;
  inDevelopment?: boolean;
  en?: { title?: string; description: string; originLabel: string };
}
