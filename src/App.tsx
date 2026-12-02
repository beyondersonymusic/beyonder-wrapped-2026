import { BrowserRouter, Route, Routes } from 'react-router';
import { AudioProvider } from './context/AudioContext';
import { I18nProvider } from './i18n/I18nProvider';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { AnalyticsBridge } from './components/layout/AnalyticsBridge';
import Hub from './pages/Hub';
import WrappedPage from './pages/Wrapped';
import NotFound from './pages/NotFound';

/**
 * Rutas públicas: / (hub) y /:regionPath para las seis regiones (usl, mexico, cac, 5020, chile,
 * argentina). Cualquier otra ruta → 404. No hay ruta LREG.
 */
export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <AudioProvider>
          <ScrollToTop />
          <AnalyticsBridge />
          <Routes>
            <Route path="/" element={<Hub />} />
            <Route path="/:regionPath" element={<WrappedPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AudioProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
