# Progreso — Beyonder Wrapped 2026

## Fases

| Fase                                                 | Estado                     | Contenido                    |
| ---------------------------------------------------- | -------------------------- | ---------------------------- |
| 01 — Inicialización, arquitectura, hub y reproductor | ✅ Completada (2 dic 2026) | Este documento               |
| 01.1 — Audio Player Update                           | ✅ Completada (2 dic 2026) | Ver sección propia           |
| 02 — Revisión editorial con el Excel                 | Sustituida por la fase 03  | Ver `docs/AUDIT.md` §10      |
| 03 — Contenido regional y Beyond Borders             | ✅ Completada (2 dic 2026) | Ver sección propia           |
| 04 — Nueva sección de cierre (regalo digital)        | Pendiente                  | Slot `ClosingGiftSlot` listo |
| 05 — Autorización y despliegue en Vercel             | Pendiente                  | `vercel.json` listo          |

## Fase 06 — Correcciones prioritarias (2 dic 2026)

- **Latin Grammy**: carrusel infinito compartido (`InfiniteCarousel`) con anterior / siguiente / pausa, arrastre y
  swipe, pausa durante la interacción y CTA «Escuchar en Spotify» por obra. Enlaces verificados por título con oEmbed
  (6 de 6). CA7RIEL & Paco Amoroso: **3 premios** (Pop/Rock y Formato Largo en Variety; Electrónica en prensa en español).
- **Our Greatest Hits**: mismo carrusel infinito, sin paginación, tarjetas de 300–340 px (desktop) y 270–310 px
  (mobile) con alturas iguales y descripciones completas.
- **Beyond Borders** → «Proyectos destacados de otras regiones»: sin Natanael Cano; con BOM — Bailar o Morir, Pedro
  Suárez-Vértiz y Morphy's Club (excepción autorizada, «En desarrollo»). Contraste con colores propios. Visibles por
  región 6/8/9/9/10/9.
- **Achievement Cards**: 3 logros + grid de 4 métricas públicas, ambos formatos, ES/EN; círculo del logo blanco
  (también favicon, hub y pantalla de inicio).
- **Premios**: CAC (Fabián Ramírez, Adrián Herrera…), USL (Berny, «Impulsando grandes proyectos»), Argentina (Guada
  Casigno y Francisco Casamayor); tarjetas centradas con número impar.
- **i18n ES/EN**: selector en el hub y en los seis Wrapped, persistencia, sin recarga ni corte de audio.
- Pruebas: `tests/e2e/phase6.spec.ts` (carruseles, Spotify, Beyond Borders y contraste, tarjetas, premios, i18n,
  favicon) y ajustes en `editorial.spec.ts`.

## Fase 05 — Achievement Cards y The People Behind the Music (2 dic 2026)

- Regional Achievement Cards: renderer Canvas común, configuración por región (`src/data/achievements.ts`),
  preview responsive y descarga PNG 1080×1350 / 1080×1920. Solo logros verificables (sin cifras originales sin
  auditar). Regalo principal, antes de los stickers.
- The People Behind the Music: integrantes originales de Sam (+ Fabián en CAC, presente en sus stickers) con premios
  simbólicos de Sam («La voz del equipo», «Premio “tengo una idea”», «Siempre presente») asignados solo con evidencia
  del legado (interlocutor principal; solicitudes abiertas) y «Gracias por sumar» como reconocimiento neutral. Sin
  cifras, rankings ni comparaciones en la UI ni en el bundle (`teamAwards` precalculado).
- Retirados el slot provisional (`ClosingGiftSlot`, `closing.ts`) y la especificación interna con cifras sin
  verificar.
- Pruebas: premios y tarjetas en las 6 regiones (preview, PNG de ambos formatos con dimensiones exactas).

## Fase 04 — Ajustes editoriales (2 dic 2026)

Nueva evidencia `delivered` (entrega confirmada en WebOps/tarea entregada): se publica como trabajo desarrollado,
sin afirmar envío ni publicación. Recuperadas 15 selecciones: 5020 (8), Chile (5 + miembros de las agrupaciones),
Argentina (Artist Sign-up Forms) y CAC (Photo Dump Email, destacada como desarrollo de correos). Shopify CRM sigue
condicionado; Beyond Borders sin cambios; métricas controvertidas ocultas. Textos aprobados: Global Campaigns, Local
Connections, bloques de CAC y reconocimiento colectivo. Stickers ya restaurados (fase 03.1).

Visibles: USL 9 · MX 10 · CAC 12 · 5020 10 · Chile 11 · Argentina 14 (10 tarjetas) = 66 de 67.

## Fase 03.1 — Regalos digitales (2 dic 2026)

Decisión del cliente (prevalece): dos regalos por Wrapped. Regional Achievement Card (principal, fase posterior;
el slot se muestra antes de los stickers cuando se active) y stickers de WhatsApp (secundario). Recuperados del
HTML original los 7 diseños en canvas, la vista previa con «mantén presionado», los chips por persona (CAC añade
a Fabián) y la descarga (Web Share con archivos o ZIP). Se añadió un botón «Descargar stickers de …» que usa la
función de descarga original (en el prototipo existía pero no tenía botón). Nombres tomados del equipo colectivo
(primer nombre, orden alfabético). Archivos: `StickersSlide.tsx`, `stickers/stickerArt.ts`, estilos en
`editorial.css`. Pruebas: chips, 7 stickers, cambio de persona y ZIP válido.

## Fase 03 — Contenido regional y Beyond Borders (2 dic 2026)

Fuente: `docs/editorial/` (8 documentos + PROMPT_03). Detalle por entrada en `docs/editorial/ASSET_STATUS.md`;
hallazgos y pendientes en `docs/AUDIT.md` §10.

**Implementado**

- Registro editorial interno tipado (`src/data/editorial/registry.ts`) con las 67 selecciones aprobadas
  (USL 9, MX 10, CAC 12, 5020 11, Chile 11, Argentina 14) y el catálogo de Beyond Borders (10 + Viste a Paloma
  condicional). ID estable, región, tipo, periodo, copy, preview, URL comprobada, evidencia y notas internas.
- Regla de publicación por evidencia (`publish.ts`) y plugin de Vite (`vite-plugins/editorial.ts`) que publica solo
  los campos públicos de las entradas elegibles como módulos virtuales. Nada interno ni oculto llega a `dist/`.
- Sección **Our Greatest Hits** por región (titular y subtítulo de EDITORIAL_CONTENT): destacados en tarjeta amplia
  - carrusel accesible (teclado, botones, contador anunciado). Un único componente con variantes: captura,
    tipográfica (sin preview), agrupación (miembros confirmados) y destacado. Sin distribución mensual forzada.
- Prioridades: BOM y Nicki Nicole destacados (AR); newsletter semanal destacada con pista Ene–Nov (Chile);
  SomosFiltr como caso de plataforma (CAC); BORONDO destacado (5020); Shakira FC y Milo J (USL); Mes Kenini y
  Natanael Cano (MX).
- CAC: bloque «Dos newsletters. Una misma pasión por la música.» (Sony Music CAC y Filtr CAC por separado, más los
  correos de campaña como tercera categoría) y bloque «Una landing, múltiples mercados.». Sin cifras.
- **Beyond Borders**: intro con globo SVG/CSS animado (decorativo), grid en escritorio y tarjetas apiladas en
  mobile, etiqueta de origen, capacidad, preview real, CTA solo con URL verificada; filtrado por región activa
  (nunca la propia). Cierre «¿Qué crearemos juntos en 2027?». Visibles: USL 4 · MX 6 · CAC 7 · 5020 7 · Chile 8 ·
  AR 8.
- Reconocimiento colectivo: una diapositiva de equipo sin cifras (antes, una por persona con mensajes y %).
  Métricas personales fuera del bundle (`src/data/legacy/`).
- Cifras en disputa ocultas: totales CAC, Grammy 5020, pico de 794 mensajes de México. Newsletters con contexto
  («semanales y de campaña») en USL, MX, CAC y Chile.
- Cierre compartido: «Gracias por seguir creando con nosotros. Nos vemos en 2027.»
- 44/44 enlaces candidatos comprobados en vivo (200 + título). Corregida la URL truncada de Oscar Maydon.
- 23 previews nuevas (capturas móviles de landings públicas, revisadas, WebP ~40 KB) + 14 reutilizadas del
  prototipo. Descartadas: portada Spotify de BORONDO y capturas con bloqueo geográfico.
- Achievement Cards: tipos (`src/types/achievement.ts`) y especificación interna por región
  (`src/data/editorial/achievements.ts`) con indicadores marcados como no verificados. Slot desactivado.
- Retirado el carrusel heredado «Lo que sacamos al mundo»; inventario histórico conservado en `src/data/legacy/`.
- Scripts: `docs:assets` (ASSET_STATUS), `capture-previews.mjs`; `migrate:references` protegido con `--force`.
- Prompt 02 verificado: 6 portadas locales, 6 enlaces de Spotify, posición inferior y volumen.

**Estado por región**

| Región       | Seleccionadas | Publicadas | Tarjetas | Con preview real | Con CTA | Ocultas (motivo)                                          |
| ------------ | ------------- | ---------- | -------- | ---------------- | ------- | --------------------------------------------------------- |
| US Latin     | 9             | 9          | 9        | 8                | 8       | — (Milo J sin preview ni CTA: landing restringida a Perú) |
| México       | 10            | 10         | 10       | 10               | 10      | —                                                         |
| CAC          | 12            | 11         | 11       | 11               | 11      | Photo Dump Email (sin confirmación de envío)              |
| 5020 Records | 11            | 2          | 2        | 2                | 2       | 9 journeys/pre-saves/CRM sin confirmación ni URL          |
| Chile        | 11            | 6          | 6        | 0                | 0       | 5 entradas solo con tarea en Asana                        |
| Argentina    | 14            | 13         | 9        | 5                | 5       | Artist Sign-up Forms (entregadas, sin publicación)        |

## Fase 01.1 — Audio Player Update (2 dic 2026)

Fase 01 aprobada por el cliente. Actualización puntual del reproductor, sin reconstruirlo:

- `spotifyUrl` añadido a `RegionAudio` y configurado en las seis regiones (`src/data/regions.ts`).
- Portadas locales definitivas: USL, 5020, Chile y Argentina en `public/assets/audio/covers/*.webp` (descargadas
  de las URLs entregadas; son WebP); México y CAC reutilizan sus archivos existentes. Fallback abstracto solo si
  falla la carga (`AlbumCover`).
- Enlace "Escuchar en Spotify" (pestaña nueva, `noopener noreferrer`, aria-label descriptivo, hover y foco). En
  escritorio siempre visible; en mobile dentro del panel expandido; oculto en la versión minimizada.
- Posición inferior: escritorio 16 px (antes 24 px) y 16 px a la derecha; mobile 8 px + safe area. Versión
  minimizada: 8 px + safe area en mobile y 16 px en escritorio (antes 16 px + safe area en ambos).
- Volumen: `VolumeControl` (icono, slider 0–100 %, indicador de porcentaje o "Mute"). Escritorio: visible sin menús
  y con botón de silencio; mobile: en el panel expandido (el silencio sigue en la fila principal). Volumen inicial
  35 %, persistencia y un único `<audio>` se mantienen; al reactivar el sonido se recupera el último volumen.
- Sin cambios en MP3, rutas, hub, secciones editoriales, estadísticas, campañas ni en el inicio de la experiencia.
- Pruebas nuevas: `tests/e2e/player.spec.ts` (12). Ajustados `audio.spec.ts` y `responsive.spec.ts` al nuevo
  layout de escritorio.

## Fase 01 — tareas completadas

- Inspección de los 6 HTML (plantilla única, solo cambian datos y logo), del Excel (4 hojas) y de los 6 MP3.
- Originales movidos a `references/` (html, music, Excel) tras verificar SHA-256; nada se borró sin verificar.
- Proyecto React 19 + Vite 8 + TS 6 + React Router 8 + Tailwind 4 + Motion + Lucide + ESLint + Prettier (npm).
- Extracción de 93 recursos base64 únicos (3,55 MB) a `public/assets/` con nombres kebab-case y deduplicación
  por hash; script reproducible `scripts/migrate-from-references.mjs`.
- Datos regionales tipados en `src/data/regions/*.ts`, cargados bajo demanda (un chunk por región).
- Migración de las 10 secciones originales a componentes React reales (sin iframes ni HTML inyectado), CSS
  original aislado bajo `.bw`, lógica derivada en `src/utils/wrapped.ts`, movimiento en `useWrappedMotion`.
- Hub nuevo (fundas de vinilo por región), página 404, botón de regreso al hub, scroll al inicio por ruta.
- Reproductor global (un único `<audio>`): gate "Comenzar mi Wrapped"/"Continuar sin música", play/pausa,
  mute, volumen, seek, mm:ss, reinicio, loop, minimizar/restaurar, visualizador CSS, fades, persistencia de
  volumen/silencio, liberación al salir, portada o portada abstracta.
- Stickers de WhatsApp eliminados en la fase 01 (restaurados en la fase 03.1 como regalo secundario). Campañas excluidas marcadas y ocultas.
- Beyond Borders y regalo de cierre preparados (ocultos sin contenido).
- Metadatos: títulos por región, descripción, Open Graph básico, favicon, `lang="es"`, theme-color, noindex.
- `vercel.json` (rewrites SPA que no interceptan `/assets` ni `/static`, cabeceras noindex y caché).
- Git inicializado (sin commits ni remoto). `references/` excluido.
- Documentación: `CLAUDE.md`, `README.md`, `docs/PROJECT_BRIEF.md`, `docs/CAMPAIGN_INVENTORY.md` (generado),
  `docs/AUDIT.md`, este archivo.

## Decisiones aprobadas (por el cliente)

Ver `CLAUDE.md` → "Decisiones editoriales aprobadas" y "Asignación musical".

## Decisiones técnicas tomadas en la fase 01 (revisables)

1. **Capa de movimiento por DOM**: las animaciones de scroll se portaron tal cual sobre el DOM renderizado por
   React para conservar tiempos y umbrales exactos; las diapositivas no se re-renderizan tras montarse.
2. **Chile sin carrusel de campañas**: el prototipo no tiene campañas; se oculta la slide en lugar de mostrar un
   carrusel vacío.
3. **Elvis Crespo — "Comparte tus tradiciones navideñas"** se excluye junto con PA' BAILAR porque usa la misma
   landing. Confirmar.
4. **Exclusiones sin sustitución**: se aplica la selección original (máx. 2 por mes) y después se retiran las
   excluidas; USL muestra 14 tarjetas en lugar de 16.
5. **Identidad regional en hub y reproductor**: los prototipos comparten paleta; se asignó a cada región una
   combinación de la misma paleta (superficie + acento).
6. **"Comenzar mi Wrapped" reactiva el sonido** aunque el usuario hubiera silenciado antes (consentimiento
   explícito); el volumen guardado se respeta.
7. **Pantalla de inicio propia** (los prototipos no tenían CTA): fondo azul con vinilo; al empezar se revela la
   portada original rosa con su animación en cascada.
8. **Reproductor**: barra inferior en < 1024 px; tarjeta flotante de 320 px a la derecha en ≥ 1024 px.
9. **Bundles en `/static/`** (caché inmutable) para no mezclarlos con los medios de `/assets/`.
10. **Pruebas en serie** (Playwright, Edge): con varios navegadores reproduciendo audio en paralelo la CPU se satura
    y los tiempos se vuelven inestables.

## Resultados de pruebas (2 dic 2026, ejecutadas realmente)

| Verificación             | Resultado                                          |
| ------------------------ | -------------------------------------------------- |
| `npm install`            | ✅ 0 vulnerabilidades                              |
| `npm run typecheck`      | ✅ sin errores                                     |
| `npm run lint`           | ✅ sin errores ni avisos                           |
| `npx prettier --check .` | ✅                                                 |
| `npm run build`          | ✅ (≈2 s)                                          |
| `npm run dev`            | ✅ `/`, las 6 rutas y un MP3 responden 200         |
| `npm run test:e2e`       | ✅ **27/27** en Microsoft Edge (Chromium), 5,7 min |

Cobertura e2e (`tests/e2e/`):

- **Rutas**: hub con 6 tarjetas y textos; acceso directo y recarga de las 6 rutas con título correcto; 404 en
  `/lreg` y rutas desconocidas con regreso al hub; atrás/adelante del navegador; sin errores de consola ni
  respuestas ≥ 400; sin imágenes rotas; stickers ausentes; campañas excluidas ausentes; calendario (121 celdas),
  barras (11) y cierre presentes; conteos terminan en el valor real; el build no expone los originales.
- **Audio**: cada región reproduce su archivo tras el gesto y muestra título/artista; solo se descarga el MP3 de
  la región; nada se descarga antes del gesto ni en el hub; un único `<audio>`; volumen inicial 35 %; pausa
  conserva la posición; mute; volumen (persistido); seek y mm:ss; loop al llegar al final; reinicio;
  minimizar/restaurar sin cortar la música; la canción sigue al recorrer el Wrapped; volver al hub la detiene,
  libera y oculta el reproductor; cambiar de región carga solo la nueva pista y espera nueva interacción;
  "Continuar sin música" deja la pista pausada y activable; un MP3 con 404 muestra error sin bloquear el Wrapped.
- **Responsive** (360, 390, 768, 1024, 1440, 1920 px; USL, CAC y 5020): sin scroll horizontal; reproductor dentro
  del viewport (280–340 px de ancho en escritorio); botón de regreso no tapado; controles ≥ 44 px; el cierre no
  queda bajo el reproductor. Revisión visual de capturas del hub, gate, portadas y cierres.

**No verificado** (requiere dispositivos reales): Safari/iOS (volumen y fades no aplican en iOS; safe areas
reales), Firefox, Android, lectores de pantalla, despliegue en Vercel.

## Próximos pasos

1. Validar con el cliente los puntos abiertos de `docs/AUDIT.md` (Grammy 5020, total CAC, pico de México, PA'
   BAILAR navideño, portadas pendientes, escucha de los MP3 sin metadatos).
2. Fase editorial con el Excel y curaduría de campañas (estado de publicación de cada una).
3. Contenido de Beyond Borders y diseño del regalo de cierre.
4. Pruebas en iPhone/Safari y Android reales.
5. Optimización opcional: GIFs a vídeo, división del bundle principal (motion), portadas definitivas.
6. Autorización de contenidos/audio, decisión de indexación y despliegue en un único proyecto Vercel.

## Fase 09 — Recursos (2 dic 2026)

- SomosFiltr: nueva captura `public/assets/campaigns/cac/somosfiltr-cac.jpg` (sustituye al webp) en Our Greatest Hits y Beyond Borders.
- Argentina: canción = Emmanuel Horvilleur — Supersuave (`argentina.mp3`, portada local `covers/argentina.jpg`, Spotify actualizado). Se retiró el MP3 y la portada de Nicki Nicole; la campaña «Jazmines para ti» se conserva.
- Solo typecheck y build; sin e2e (los tests de audio usan los datos nuevos, no se re-ejecutaron).

## Analítica (2 dic 2026)

- Vercel Web Analytics (`<Analytics />` único en `AnalyticsBridge`) y GA4 con gtag.js directo (`src/lib/analytics.ts`, `VITE_GA_MEASUREMENT_ID` solo en Production; sin la variable o en localhost/Preview no se inicializa). `page_view` manual por ruta: **desactivar «Cambios de página según eventos del historial del navegador» en la medición mejorada** (y opcionalmente «Scrolls», redundante con `scroll_depth`).
- Eventos: wrapped_start, scroll_depth (25/50/75/100), section_view, wrapped_complete (última sección), campaign_click, carousel_interaction (solo manual), region_click, cross_sell_click, sticker_download, achievement_download, share_click, music_play/pause (solo reproductor), language_change.
- Sin banner de consentimiento: se respetan Global Privacy Control y Do Not Track y se desactivan señales de Google/personalización; **revisión legal pendiente** para visitantes de regiones que exigen consentimiento previo.

### Hotfix analítica
- La etiqueta de Google de la propiedad envía un `page_view` automático en la carga inicial aunque se use `send_page_view:false` (verificado con sondas, incluso sin `gtag('config')`): el `page_view` manual solo se envía desde la segunda ruta (SPA, atrás/adelante).
- `campaign_name` está reservado por GA4 (se envía como `cn`, atribución de tráfico): el parámetro pasa a **`campaign_title`** (registrar como dimensión personalizada).
- Los eventos viajan por lotes: solo el primero va en la URL de `/g/collect`; el resto va en el cuerpo del POST (y puede tardar unos segundos o salir en la siguiente solicitud).
