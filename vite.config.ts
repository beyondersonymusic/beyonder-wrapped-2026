import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { wrappedEditorial } from './vite-plugins/editorial';
import { ogPages } from './vite-plugins/og';
import { graciasPage } from './vite-plugins/gracias';

const root = fileURLToPath(new URL('.', import.meta.url));

// La carpeta references/ (HTML y Excel originales) y docs/ quedan fuera del build:
// Vite solo copia public/ y lo que se importa desde src/. El registro editorial interno
// se publica filtrado mediante el plugin wrappedEditorial (módulos virtuales).
export default defineConfig({
  plugins: [react(), tailwindcss(), wrappedEditorial(root), ogPages(), graciasPage()],
  build: {
    target: 'es2022',
    // Bundles con hash en /static; /assets queda reservado a los medios de public/assets.
    assetsDir: 'static',
    // Los MP3 y las imágenes viven en public/assets y nunca se incrustan en JS.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 600,
    // Presentación independiente /gracias-2026-beyonder: segundo documento HTML procesado por Vite.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        gracias: fileURLToPath(new URL('./gracias-2026-beyonder/index.html', import.meta.url)),
      },
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
