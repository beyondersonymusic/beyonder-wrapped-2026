import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { wrappedEditorial } from './vite-plugins/editorial';
import { ogPages } from './vite-plugins/og';

const root = fileURLToPath(new URL('.', import.meta.url));

// La carpeta references/ (HTML y Excel originales) y docs/ quedan fuera del build:
// Vite solo copia public/ y lo que se importa desde src/. El registro editorial interno
// se publica filtrado mediante el plugin wrappedEditorial (módulos virtuales).
export default defineConfig({
  plugins: [react(), tailwindcss(), wrappedEditorial(root), ogPages()],
  build: {
    target: 'es2022',
    // Bundles con hash en /static; /assets queda reservado a los medios de public/assets.
    assetsDir: 'static',
    // Los MP3 y las imágenes viven en public/assets y nunca se incrustan en JS.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 600,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
