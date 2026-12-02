import { useEffect } from 'react';

/** Título del documento y theme-color por página. */
export function useDocumentMeta(title: string, themeColor = '#080816') {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = themeColor;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  }, [title, themeColor]);
}
