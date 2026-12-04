import { inject } from '@vercel/analytics';
import { startGraciasTracking } from './analytics';

/**
 * Entry de la presentación /gracias-2026-beyonder (procesado por Vite). Un único script de Vercel Web Analytics
 * (`inject` es idempotente; solo actúa en producción) y GA4 con puente propio. Falla en silencio.
 */
try {
  inject({ mode: 'auto' });
} catch {
  /* la analítica nunca interrumpe la presentación */
}
try {
  startGraciasTracking();
} catch {
  /* idem */
}
