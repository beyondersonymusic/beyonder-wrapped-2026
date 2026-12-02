import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { useI18n } from '../../i18n/useI18n';
import { initAnalytics, regionFromPath, setLanguage, trackPageView } from '../../lib/analytics';

/**
 * Una sola instancia en la raíz: Vercel Web Analytics (solo producción; sigue la navegación SPA) y GA4
 * (init único + page_view manual por ruta; idioma sincronizado para todos los eventos).
 */
export function AnalyticsBridge() {
  const { pathname } = useLocation();
  const { lang } = useI18n();
  useEffect(() => {
    initAnalytics();
  }, []);
  useEffect(() => {
    setLanguage(lang);
  }, [lang]);
  useEffect(() => {
    // El idioma no reenvía page_view: solo cambia la ruta.
    trackPageView(regionFromPath(pathname), pathname);
  }, [pathname]);
  return <Analytics mode="auto" />;
}
