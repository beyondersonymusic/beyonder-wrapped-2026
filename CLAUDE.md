# CLAUDE.md — Beyonder Wrapped 2026

Instrucciones permanentes para trabajar en este proyecto. Léelas antes de cualquier cambio.

## Contexto

Aplicación web estilo "Wrapped" de fin de año que Beyonder Agency entrega a los equipos regionales de Sony Music.
Un hub da acceso a seis experiencias regionales, cada una con su canción, y existe un séptimo Wrapped —la
**Oficina Regional (LREG)**— accesible solo por URL directa (`/lreg`, fase 08). Nació de seis prototipos hechos con
Claude Artifacts (`references/html/`), migrados a React en la fase 01; las estadísticas y secciones de la última
versión de Sam (`references/html/sam-update-2026-12-02/`) se integraron en la fase 08. Idioma de la documentación: **español**. La interfaz es bilingüe **ES / EN**
(español por defecto, selector en el hub y en los seis Wrapped).

## Objetivos

1. Conservar la experiencia de los prototipos (diseño, animaciones, datos) sobre una base React mantenible.
2. Acompañar cada Wrapped con música mediante un reproductor propio.
3. Publicar todo como **un único proyecto en Vercel** (sin despliegue hasta la fase final autorizada).

## Stack

React 19 · Vite 8 · TypeScript 6 · React Router 8 (`BrowserRouter`, nunca HashRouter) · Tailwind CSS 4
(`@tailwindcss/vite`) · Motion 14 (`motion/react`) · Lucide React · ESLint 10 · Prettier 3 · Playwright (e2e,
canal `msedge`). Gestor: **npm**. Node ≥ 22.18. Sin backend, base de datos, autenticación, APIs ni CMS.

## Arquitectura

```text
references/            Originales intactos (gitignored, fuera del build): html/, music/, Excel
public/assets/         audio/ branding/ campaigns/<región>/ artists/ fonts/ images/ (kebab-case)
scripts/               generate-asset-status.mjs, capture-previews.mjs, generate-campaign-inventory.mjs,
                       integrate-sam-update.mjs (fase 08: estadísticas, lanzamientos globales y LREG desde los HTML
                       de Sam), generate-og-images.mjs (8 imágenes OG), migrate-from-references.mjs (histórico,
                       OBSOLETO: sobrescribiría la fase 08; no ejecutar)
vite-plugins/editorial.ts  Publica el editorial filtrado como virtual:wrapped-editorial/<región|beyond-borders|lreg>
vite-plugins/og.ts         Tras el build genera dist/<ruta>/index.html con title/description/og:*/twitter:* (datos en
                           src/data/seo.ts; dominio: SITE_URL o VERCEL_PROJECT_PRODUCTION_URL)
src/types/             region.ts, editorial.ts, campaign.ts, audio.ts, achievement.ts
src/data/regions.ts    Config ligera de las 6 regiones (nombre, tema, logo, canción, load(), loadEditorial())
src/data/regions/*.ts  Estadísticas públicas por región (lazy): stats, calendario, Grammy, equipo, publicHidden,
                       globalLaunches (+ lreg.ts: Oficina Regional). Generados por integrate-sam-update.mjs (fase 08)
src/data/seo.ts        Metadatos por ruta (title, description, OG) usados por vite-plugins/og.ts y las pruebas
src/data/editorial/registry.ts  INTERNO: 67 selecciones + Beyond Borders con refs, estados de fuente y notas
src/data/editorial/publish.ts   Regla de publicación (solo evidencia) y proyección pública
src/data/achievements.ts  Achievement Cards: narrativa, 3 logros y 4 métricas por región (ES/EN; las cifras se leen de los datos)
src/i18n/                  dictionary.ts (ES/EN), phase08.ts (cadenas de la fase 08), I18nProvider, useI18n;
                           src/data/editorial/en.ts (traducciones editoriales)
src/components/ui/InfiniteCarousel.tsx  Carrusel infinito compartido (Latin Grammy, Our Greatest Hits, Beyond Borders,
                           Lanzamientos globales y campañas de LREG)
src/components/campaigns/GlobalLaunchesSlide.tsx  «Lanzamientos globales» (sección propia)
src/components/wrapped/slides/LregSlides.tsx      Secciones exclusivas de LREG (regiones, snapshot, campañas, colaboración)
src/data/legacy/*.ts   INTERNO: inventario histórico de campañas y métricas por persona (fase 01)
src/utils/wrapped.ts   Lógica derivada portada del original (calor, picos, artistas, fondos)
src/utils/editorial.ts Etiquetas, periodos y filtro regional de Beyond Borders
src/hooks/useWrappedMotion.ts  Capa de movimiento del original (reveal, conteos, barras ligadas al scroll)
src/context/AudioContext.tsx   Reproductor global: un único HTMLAudioElement
src/components/            audio/ hub/ layout/ wrapped/ (slides/) campaigns/ charts/ ui/
src/pages/                 Hub.tsx, Wrapped.tsx, NotFound.tsx
src/styles/wrapped.css     CSS original aislado bajo .bw (keyframes con prefijo bw-)
src/styles/editorial.css   Greatest Hits, bloques transversales, equipo y Beyond Borders (bajo .bw)
tests/e2e/                 Playwright: rutas, audio, reproductor, editorial, responsive
```

- `<WrappedExperience region content editorial beyondBorders />` compone las diapositivas. Orden (fase 03): portada
  → actividades → peloteo → calendario → equipo (colectivo) → mes por mes → Latin Grammy → Our Greatest Hits →
  bloques transversales → totales → (CAC: carrito Somos FILTR) → Beyond Borders → cierre.
- **Nunca importes `src/data/editorial/registry.ts` ni `src/data/legacy/` desde la app**:
  contienen datos internos. La app recibe solo la proyección pública vía `virtual:wrapped-editorial/*`.
- LREG (`content.lreg`) usa el orden de Sam: portada → actividades → regiones → snapshot → totales → mes por mes →
  campañas → lanzamientos globales → Latin Grammy → colaboración → peloteo → calor → regalos → cierre. Sin canción,
  sin equipo (`teamAwards` vacío) y sin Beyond Borders. En las seis regiones, los lanzamientos globales van antes de
  los totales (se ocultan si la región no tiene `globalLaunches`, p. ej. 5020).
- Las diapositivas se renderizan una vez; `useWrappedMotion` añade la clase `in` vía DOM (igual que el original).
  No hagas que las slides se re-rendericen por estado frecuente (p. ej. tiempo de audio).
- El estado del audio está dividido en dos contextos: `useAudioState` (cambia ~4 veces/s, solo el reproductor) y
  `useAudioControls` (estable).

## Rutas

`/` hub · `/usl` · `/mexico` · `/cac` · `/5020` · `/chile` · `/argentina` · `/lreg` (solo URL directa) · cualquier otra
→ 404. Todas públicas, sin restricciones. **LREG no aparece en el hub, en el selector de regiones ni en la navegación
pública**; el hub muestra exclusivamente las seis regiones (`REGIONS`; `LREG_REGION` está aparte). Cada ruta tiene su
propio `dist/<ruta>/index.html` con metadatos OG en el HTML inicial; `vercel.json` tiene un rewrite explícito por
ruta (`/usl` → `/usl/index.html`…), `trailingSlash: false` y después reescribe lo demás a `index.html` excepto
`/assets/`, `/static/`, `favicon.svg` y `robots.txt`.

## Asignación musical (no cambiar sin aprobación)

| Región       | Canción                               | Archivo                          |
| ------------ | ------------------------------------- | -------------------------------- |
| US Latin     | Milo J — Niño                         | `/assets/audio/usl.mp3`          |
| México       | Edén Muñoz — Piedras a la Luna        | `/assets/audio/mexico.mp3`       |
| CAC          | J Noa & Trooko — ANTISISTEMA          | `/assets/audio/cac.mp3`          |
| 5020 Records | CA7RIEL & Paco Amoroso — Beto's Horns | `/assets/audio/records-5020.mp3` |
| Chile        | Princesa Alba — Tus Estaciones        | `/assets/audio/chile.mp3`        |
| Argentina    | Nicki Nicole — Rayo de Sol Represión  | `/assets/audio/argentina.mp3`    |

Reglas del reproductor: volumen inicial 35 %, loop, nada de música en el hub, `preload="none"` (no se descarga
nada antes del gesto), `audio.play()` síncrono en el click de "Comenzar mi Wrapped", "Continuar sin música" deja la
pista pausada, fade-out y liberación al salir del Wrapped, nunca dos pistas. Se guardan volumen y silencio en
localStorage; **nunca** una orden de autoplay. No usar librerías pesadas de audio ni importar MP3 en el bundle.

Portadas locales: `public/assets/audio/covers/<región>.webp` (USL, 5020, Chile, Argentina); México y CAC reutilizan
`public/assets/artists/*-latin-grammy.jpg`. Cada región tiene `spotifyUrl` (enlace "Escuchar en Spotify" en pestaña
nueva; nunca iframes ni Spotify SDK). Posición del reproductor: 16 px del borde en escritorio, 8 px + safe area en
mobile. Volumen visible en escritorio; en mobile dentro del panel expandido.

## Decisiones editoriales aprobadas

- **Regalos digitales**: Regional Achievement Card (principal; `AchievementSlide` + renderer Canvas, PNG 1080×1350 y
  1080×1920, 3 logros + grid de 4 métricas de las estadísticas públicas, ES/EN; sin cifras controvertidas, sin métricas
  individuales y sin Beyond Borders como logro cuantitativo) antes de los **stickers de WhatsApp** (secundario;
  diseños y descarga originales de Sam, `StickersSlide`, no se traducen las imágenes).
- **The People Behind the Music**: integrantes de cada equipo (Sam + Fabián Ramírez en CAC + Guada Casigno y
  Francisco Casamayor en Argentina) con premios simbólicos y dedicatorias ES/EN (`teamAwards`, el orden del dato es el
  orden de pantalla). Nunca cifras, rankings, cargos ni comparaciones; tarjetas iguales y centradas.
- **Fase 03 — fuente de verdad editorial**: `docs/editorial/` (EDITORIAL_DECISIONS y REGIONAL_CAMPAIGN_SELECTION
  prevalecen). 67 selecciones (USL 9, MX 10, CAC 12, 5020 11, Chile 11, Argentina 14); no añadir ni recuperar
  campañas. Exclusiones: ver EDITORIAL_DECISIONS.md.
- **Regla de publicación** (fase 04): se muestra lo que tiene evidencia (`source-confirmed`, `live-url` comprobada) o
  entrega confirmada en WebOps/Asana (`delivered`, sin afirmar envío ni publicación). Shopify CRM sigue condicionado
  (`unconfirmed`). CTA solo con URL verificada. Excepción autorizada: Morphy's Club (`authorizedException`).
- Previews reales (capturas de landings públicas o del prototipo); sin preview → tarjeta tipográfica, nunca una
  imagen presentada como captura.
- Cifras en disputa ocultas (`publicHidden`): totales CAC y pico 794 de México. Grammy 5020: CA7RIEL & Paco Amoroso =
  3 premios (3 categorías confirmadas, fase 06). Sin métricas por persona.
- CAC: dos newsletters semanales (Sony Music CAC y Filtr CAC) separadas de las de campaña. Chile: constancia semanal
  sin afirmar número de envíos.
- No alterar estadísticas agregadas por excluir campañas.
- **Fase 08 — integración de Sam (2 dic 2026)**: las estadísticas de los `D` de los siete HTML nuevos **prevalecen** sobre
  las anteriores (actividades 393/301/151/68/71/47, LREG 1,031; mensajes 1,684/2,516/717/257/287/149, LREG 5,610).
  Se mantienen separados: actividades (`stats.tasks`), tareas de Asana (`stats.asanaTotal`), movimientos
  (calendario = tareas + mensajes), formularios y sesiones. Categorías de Sam: «Newsletter de campaña» y «NL semanal»
  separadas. CAC conserva las cifras agregadas de landings (163,222 visitas / 20,671 registros / 27) como **cifras
  reportadas** (`landings.reported`), sin recalcular. Sin rankings ni mensajes individuales. Los datos se regeneran con
  `node scripts/integrate-sam-update.mjs` (idempotente) y se editan a mano a partir de ahí.
- **Lanzamientos globales** (D.gl; D.glob en LREG: 60/46/25/6/10, LREG 147; 5020 sin sección): cada tarjeta separa
  actividades de la región activa, total del artista en todos los mercados y países participantes. El enlace se
  valida contra el artista y la región: si el heredado es de otro país, se sustituye por la campaña regional de Sam
  o se etiqueta «Ver versión de …» (nunca como campaña local). Solo se muestran artistas con landing (imagen).
- **LREG (Oficina Regional)**: `/lreg`, sin canción (no se inventa ninguna: arranca sin música y sin reproductor),
  stickers de Sam (Jose, Adri), su Achievement Card y campañas = mejores de nuestra curaduría (≤2 por región,
  captura real y enlace verificado) + selección de Sam sin duplicados (≤5 por región). Los enlaces a los otros
  Wrapped usan nuestras rutas internas, nunca Claude Artifacts.
- **Open Graph**: imágenes 1200×630 en `public/assets/og/` (hub, usl, mexico, cac, 5020, chile, argentina, lreg),
  generadas con `node scripts/generate-og-images.mjs`. Los metadatos se escriben en el HTML estático (los crawlers
  no ejecutan JS). Dominio absoluto: `SITE_URL` o `VERCEL_PROJECT_PRODUCTION_URL`. `noindex, nofollow` se mantiene.
- **Argentina**: bloques propios «Jazmines para ti» (Nicki Nicole; relación con Rep Owner sin atribuir resultados) y
  «Bandsintown dentro de BOM — Bailar o Morir» (integración tecnológica). Reconocimientos: Guada Casigno y Francisco
  Casamayor (no los nombres heredados de los HTML). Calor: `D.heat` (17 sep = 9 movimientos) sin añadir proyectos.
- **Stickers**: los diseños de Sam de los siete HTML se verificaron píxel a píxel contra `stickerArt.ts` (0 píxeles
  distintos en los 7 stickers, USL y LREG). Si Sam cambia el dibujo, portar el `<script>` de stickers y repetir la
  comparación.
- **Carruseles**: gestos con bloqueo de dirección (el scroll vertical natural del navegador tiene prioridad; solo se
  arrastra con gesto horizontal), `touch-action: pan-y`, congelan la animación al tocar; con 1–2 tarjetas que caben en
  pantalla la fila es estática (sin bucle ni duplicados).
- (Histórico fase 06) **Proyectos destacados de otras regiones** (Beyond Borders, fase 06): 10 proyectos
  visibles, filtrados por `excludeIn` (nunca la propia región; 6/8/9/9/10/9). Sin Natanael Cano (sigue en Our Greatest
  Hits de México); con BOM — Bailar o Morir, Pedro Suárez-Vértiz (sin recursos ni URL) y Morphy's Club (excepción
  autorizada, «En desarrollo», sin CTA). Bloqueado: BOM Landing secreta (autorización de difusión). Las tarjetas usan
  colores propios (#151426 / #fff / #d1d1db / lima / rosa), no heredan de la sección.
- **Carruseles** (Latin Grammy y Our Greatest Hits): `InfiniteCarousel` compartido; autodesplazamiento, anterior /
  siguiente / pausa, arrastre y swipe, pausa durante la interacción, sin indicador de paginación; arranca en pausa con
  prefers-reduced-motion. Latin Grammy lleva CTA «Escuchar en Spotify» (enlaces verificados por título con oEmbed).
- **i18n ES/EN**: `useI18n()` + `dictionary.ts`; español por defecto; se persiste en localStorage (`bw26:lang`); no
  recarga ni interrumpe el audio. Nombres propios (artistas, álbumes, campañas) no se traducen. Datos regionales con
  campos `*En`; contenido editorial en `src/data/editorial/en.ts`; toda cadena nueva de UI va en ambos diccionarios.
- **Logo Beyonder**: el círculo central del disco/favicon es blanco (b negra y punto rosa).

## Restricciones

- No modificar ni borrar `references/`. No sustituir ni recomprimir los MP3. No descargar música ni portadas.
- No inventar cifras, premios, nombres, fechas, resultados, enlaces ni portadas oficiales.
- Estadísticas originales: referencia de los prototipos (no auditadas); diferencias → `docs/AUDIT.md`.
- No usar iframes ni `dangerouslySetInnerHTML` para los Wrapped. No logos de Spotify.
- `noindex` activo (meta, `X-Robots-Tag`, robots.txt) hasta decidir lo contrario.
- **No desplegar ni hacer push** sin autorización explícita. No crear varios proyectos de Vercel.

## Estrategia de trabajo

- Cambios editoriales: editar `src/data/editorial/registry.ts` (evidencia, URL comprobada, preview), regenerar
  `npm run docs:assets` y anotar en `docs/AUDIT.md` / `docs/PROGRESS.md`. En dev, el plugin recarga al guardar.
- Antes de dar algo por terminado: `npm run typecheck && npm run lint && npm run build && npm run test:e2e`.
- No declarar verificado nada que no se haya ejecutado.
- Ambigüedades menores: decidir, documentar y seguir.

## Comandos

```bash
npm install            # dependencias
npm run dev            # desarrollo en http://localhost:5173
npm run build          # tsc -b + vite build → dist/
npm run preview        # sirve dist/ en http://localhost:4173 (fallback SPA)
npm run typecheck      # TypeScript
npm run lint           # ESLint
npm run format         # Prettier
npm run test:e2e       # Playwright (build + preview automáticos; usa Microsoft Edge)
npm run docs:assets    # regenera docs/editorial/ASSET_STATUS.md (estado editorial y de recursos)
`npm run docs:campaigns` # regenera docs/CAMPAIGN_INVENTORY.md (histórico fase 01)
node scripts/integrate-sam-update.mjs   # fase 08: reaplica estadísticas/globales/LREG de los HTML de Sam (idempotente)
node scripts/generate-og-images.mjs     # regenera las 8 imágenes OG (public/assets/og/)
node scripts/capture-previews.mjs <dir>  # capturas de landings públicas (revisar antes de usar)
npm run migrate:references -- --force  # ⚠️ OBSOLETO: SOBRESCRIBE src/data/regions/*.ts y borraría la fase 08
```
