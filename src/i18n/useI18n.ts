import { useContext } from 'react';
import { I18nContext } from './i18nContexts';

/** Idioma activo, setter y función de traducción. */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n debe usarse dentro de <I18nProvider>');
  return ctx;
}
