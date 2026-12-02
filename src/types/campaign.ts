/** Índice de mes: 0 = enero … 10 = noviembre (los Wrapped cubren enero–noviembre 2026). */
export type MonthIndex = number;

/**
 * Estado editorial de una campaña.
 * - published: publicación confirmada.
 * - unverified: presente en el prototipo; estado de publicación sin confirmar (se muestra provisionalmente).
 * - needs-validation: señales de que podría no haberse lanzado (propuesta, enlace interno…).
 * - not-launched: confirmado como no lanzado (no se muestra).
 * - excluded: exclusión editorial aprobada (no se muestra).
 */
export type CampaignStatus =
  'published' | 'unverified' | 'needs-validation' | 'not-launched' | 'excluded';

export interface Campaign {
  id: string;
  month: MonthIndex;
  artist: string;
  title: string;
  url?: string;
  platform?: string;
  type?: string;
  /** Métricas de la landing (visitas y registros), cuando el prototipo las incluía. */
  metrics?: { visits: number; registrations: number };
  /** Ruta pública de la imagen (captura o portada provisional). */
  image?: string;
  status: CampaignStatus;
  statusNote?: string;
}

/** Sección compartida "Beyond Borders" (proyectos multirregionales). Preparada, aún sin contenido. */
export interface BeyondBordersProject {
  id: string;
  /** Nombre de trabajo del proyecto (aprobado). */
  name: string;
  artist?: string;
  regions: string[];
  /** Contenido pendiente: no se inventa. Mientras falte, la sección no se renderiza. */
  description?: string;
  url?: string;
  image?: string;
  metrics?: { label: string; value: string }[];
  priority: number;
  ready: boolean;
}
