import { createContext } from 'react';
import type { Key, Lang } from './dictionary';

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
}

export const I18nContext = createContext<I18n | null>(null);
