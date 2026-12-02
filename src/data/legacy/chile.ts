/**
 * INTERNO — no importar desde la app.
 * Inventario histórico de campañas del prototipo original (fase 01), conservado como referencia para
 * docs/CAMPAIGN_INVENTORY.md. Las métricas por persona y los enlaces internos de Asana se retiraron
 * (fase 07) antes de publicar el repositorio. La selección pública vive en src/data/editorial/registry.ts.
 */
import type { Campaign } from '../../types/campaign';

export const campaigns: Campaign[] = [];

/** Datos de referencia del prototipo que no se muestran (tareas Asana, actividad por artista premiado). */
export const reference = {
  asanaTasks: 75,
  grammyArtistActivity: {
    Rosalía: {
      awards: 6,
      tasks: 1,
    },
    'Milo J': {
      awards: 4,
      tasks: 1,
    },
  },
};
