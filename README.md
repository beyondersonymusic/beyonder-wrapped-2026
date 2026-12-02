# Beyonder Wrapped 2026

Experiencia "Wrapped" de fin de año de Beyonder para los equipos regionales de Sony Music: un hub y seis
Wrapped regionales con música (US Latin, México, Centroamérica y Caribe, 5020 Records, Chile y Argentina).

React + Vite + TypeScript + React Router + Tailwind CSS + Motion. Aplicación 100 % estática.

## Requisitos

- Node.js ≥ 22.18 y npm.
- Para las pruebas e2e: Microsoft Edge instalado (o cambiar `channel` en `playwright.config.ts`).

## Uso

```bash
npm install          # instalar dependencias
npm run dev          # desarrollo → http://localhost:5173
npm run build        # compilar para producción → dist/
npm run preview      # previsualizar el build → http://localhost:4173
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run format       # Prettier
npm run test:e2e     # pruebas Playwright (compila y levanta el preview automáticamente)
```

Rutas: `/`, `/usl`, `/mexico`, `/cac`, `/5020`, `/chile`, `/argentina`. Cualquier otra muestra la página 404.

## Administrar datos regionales

- **Configuración ligera** (nombre, colores, logo, canción): `src/data/regions.ts`.
- **Estadísticas** (actividades, mensajes, calendario, Latin Grammy, equipo, cifras ocultas):
  `src/data/regions/<región>.ts`. Los tipos están en `src/types/`. Cada archivo se carga solo al abrir su región.
- **Our Greatest Hits y Beyond Borders**: registro interno `src/data/editorial/registry.ts`. Cada entrada tiene
  `evidence` (`source-confirmed`, `live-url`, `unconfirmed`, `conditional`); solo las dos primeras se publican y los
  CTA solo aparecen con URL comprobada (`linkCheck`). El plugin `vite-plugins/editorial.ts` entrega a la app solo los
  campos públicos. Tras editar, ejecutar `npm run docs:assets` para regenerar `docs/editorial/ASSET_STATUS.md`.
- **Previews**: capturas reales en `public/assets/campaigns/<región>/`. Para capturar una landing pública:
  `node scripts/capture-previews.mjs <carpeta>` (revisar cada imagen antes de usarla).
- **Idiomas ES / EN**: diccionarios en `src/i18n/dictionary.ts` (interfaz) y `src/data/editorial/en.ts` (contenido
  editorial); campos `*En` en `src/data/regions/<región>.ts`. Toda cadena nueva debe existir en ambos idiomas.
  Los nombres propios no se traducen.
- **Spotify de las obras premiadas**: `latinGrammy.winners[].spotifyUrl`; verificar el título con
  `https://open.spotify.com/oembed?url=<enlace>` antes de cambiarlo.
- **Inventario histórico** (fase 01): `src/data/legacy/` (interno) → `npm run docs:campaigns`.
- **Achievement Cards**: `src/data/achievements.ts` (narrativa y logros). Renderer en
  `src/components/wrapped/achievement/renderAchievementCard.ts`.
- **Premios del equipo**: `teamAwards` en `src/data/regions/<región>.ts` (sin cifras).

No inventes cifras ni enlaces: documenta cualquier cambio en `docs/AUDIT.md`.

## Actualizar canciones

1. Copiar el MP3 a `public/assets/audio/` con nombre en kebab-case sin espacios ni acentos (p. ej. `chile.mp3`).
2. Actualizar `audio` de la región en `src/data/regions.ts` (`artist`, `title`, `src`, `cover` opcional).
3. Si hay portada verificada, guardarla en `public/assets/artists/` y apuntar `cover` a ella. Sin portada, el
   reproductor muestra una portada abstracta con los colores de la región.
4. Los MP3 se cachean 1 día en Vercel: si se reemplaza un archivo conviene cambiar su nombre.

## Añadir recursos visuales

- Imágenes de campañas: `public/assets/campaigns/<región>/`; artistas: `public/assets/artists/`; logos:
  `public/assets/branding/`; otros: `public/assets/images/`. Nombres en kebab-case, sin espacios ni acentos
  (Vercel/Linux distingue mayúsculas).
- Referenciar con rutas absolutas (`/assets/...`) desde los datos. No convertir a base64 ni importar en JS.

## Originales y migración

- `references/` guarda los HTML originales, el Excel y los MP3 con sus nombres originales. Está excluido de Git y
  del build.
- `npm run migrate:references` vuelve a extraer recursos y datos desde los HTML. **Sobrescribe**
  `src/data/regions/*.ts`; usar solo para rehacer la migración.

## Despliegue en Vercel (fase final, aún no realizado)

Un único proyecto. `vercel.json` ya define:

- Framework Vite, `npm install`, `npm run build`, salida `dist`.
- Rewrites SPA a `index.html` excepto `/assets/*`, `/static/*`, `favicon.svg` y `robots.txt` (un MP3 inexistente
  devuelve 404, no la app).
- Cabecera `X-Robots-Tag: noindex, nofollow` (revisar antes de publicar), caché inmutable para `/static/*`
  (bundles con hash) y de 1 día para `/assets/*`.

Pasos cuando se autorice: importar el repositorio en Vercel (detecta la configuración) o `npx vercel` →
`npx vercel --prod`. Antes: decidir indexación, confirmar derechos de audio/portadas y revisar `docs/AUDIT.md`.

## Documentación

- `CLAUDE.md` — instrucciones permanentes del proyecto.
- `docs/PROJECT_BRIEF.md` — objetivos, público y alcance.
- `docs/CAMPAIGN_INVENTORY.md` — inventario de campañas (generado).
- `docs/AUDIT.md` — discrepancias, recursos pendientes, riesgos.
- `docs/PROGRESS.md` — avance, decisiones y resultados de pruebas.
