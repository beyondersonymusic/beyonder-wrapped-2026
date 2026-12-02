import { defineConfig } from '@playwright/test';

/**
 * Pruebas e2e contra el build de producción servido con `vite preview` (fallback SPA activo).
 * Usa Microsoft Edge instalado (channel: msedge) para no descargar navegadores.
 * Cambia `channel` a 'chrome' o elimina la línea y ejecuta `npx playwright install chromium` si hace falta.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  fullyParallel: false,
  workers: 1, // en serie: varios navegadores reproduciendo audio en paralelo saturan la CPU y vuelven inestables los tiempos
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'msedge',
    launchOptions: { args: ['--autoplay-policy=user-gesture-required'] },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
