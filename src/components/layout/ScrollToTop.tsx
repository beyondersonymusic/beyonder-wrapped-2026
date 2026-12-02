import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

/** BrowserRouter declarativo no restaura scroll: cada ruta empieza arriba. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
