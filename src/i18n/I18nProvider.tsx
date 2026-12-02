import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DICTIONARY, type Key, type Lang } from './dictionary';
import { I18nContext } from './i18nContexts';

const STORAGE_KEY = 'bw26:lang';

function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

/**
 * Idioma de la interfaz (español por defecto). Se persiste en localStorage y se aplica sin recargar:
 * el audio vive en otro contexto y no se interrumpe al cambiar de idioma.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  const value = useMemo(() => {
    const dict = DICTIONARY[lang];
    const t = (key: Key, vars?: Record<string, string | number>) => {
      const s = dict[key];
      return vars ? s.replace(/\{(\w+)\}/g, (_m, k: string) => String(vars[k] ?? '')) : s;
    };
    return { lang, setLang, t };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
