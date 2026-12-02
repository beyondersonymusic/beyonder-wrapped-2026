# Integración de la actualización de Sam — fase 08 (2 dic 2026)

Fuente: `references/html/sam-update-2026-12-02/` (siete HTML + minuta de la llamada Sam / Oscar + transcripciones de
Loom). Los HTML de Sam **no** sustituyen a nuestra app: se extraen sus objetos `D` / `GR` con
`scripts/integrate-sam-update.mjs` (idempotente) y se integran sobre los componentes React existentes. Sin iframes.

## 1. Estadísticas (los `D` de Sam prevalecen)

| Región       | Actividades (antes → ahora) | Mensajes | Tareas de Asana | Lanzamientos globales |
| ------------ | --------------------------: | -------: | --------------: | --------------------: |
| US Latin     |                   265 → 393 |    1,684 |             406 |                    60 |
| México       |                   262 → 301 |    2,516 |             497 |                    46 |
| CAC          |                   142 → 151 |      717 |             160 |                    25 |
| 5020 Records |                     60 → 68 |      257 |              91 |    — (sin bloque `gl`) |
| Chile        |                     60 → 71 |      287 |              75 |                     6 |
| Argentina    |                     33 → 47 |      149 |              53 |                    10 |
| LREG         |                       1,031 |    5,610 |           1,282 |                   147 |

Comprobación: 393 + 301 + 151 + 68 + 71 + 47 = 1,031 actividades; 1,684 + 2,516 + 717 + 257 + 287 + 149 = 5,610
mensajes; la suma de las categorías de cada región es igual a sus actividades (el script falla si no coincide).

- Actualizado: actividades totales y por mes, categorías (`Newsletter de campaña` y `NL semanal` ahora separadas,
  `Landing / concurso`, `Formulario / registro`, `Pre-save`, `Web / alta / admin`, `Copy campaign / localización (SMF)`,
  `Otro`), plataformas, artistas, calendario de calor, resúmenes finales y Regional Achievement Cards (las métricas
  `landings`, `forms`, `presaves` y `newsletters` leen las categorías nuevas; «newsletters» = campaña + semanales).
- Mensajes, plataformas, artistas y calor de las seis regiones **no cambiaron** respecto de los HTML anteriores.
- Conteos que se mantienen distintos: **actividades** (`stats.tasks`), **tareas de Asana** (`stats.asanaTotal`, se
  menciona al pie de los totales), **movimientos** (calendario = tareas + mensajes) y formularios / sesiones.
- **CAC — cifras reportadas**: 163,222 visitas, 20,671 registros y 27 landings (`D.metrics`). Se muestran en los
  totales identificadas como «reportadas» (`landings.reported`), sin recalcular desde nuestra selección. Se retiró la
  ocultación `publicHidden.landingTotals`.
- México: el pico de 794 mensajes de mayo sigue oculto (`publicHidden.peakCommentsCount`); LREG también lo oculta
  porque su pico de mayo (1,070) lo incluye.
- No se recuperaron rankings ni cantidades individuales de mensajes (`D.people` no se usa).

## 2. Lanzamientos globales

Sección propia (`GlobalLaunchesSlide`), separada de Beyond Borders y Our Greatest Hits, con el carrusel compartido.
Cada tarjeta distingue: actividades de la región activa, total del artista en todos los mercados, reparto por región y
países participantes. Solo se muestran artistas con landing (imagen), como en los HTML de Sam. 5020 no tiene `D.gl`:
la sección se oculta. LREG usa `D.glob` (147) con el reparto por región y por país.

### Validación de enlaces

Reglas (`linkFor` en el script): (1) el slug de SMF debe contener al artista (o un alias conocido, p. ej. `wbtt` =
Harry Styles); (2) si el enlace heredado es la campaña de **otra región** se busca la campaña de la región activa del
mismo artista en la lista de Sam; (3) si no existe, el enlace se conserva etiquetado «Ver versión de {región}» con la
nota «no corresponde a la campaña local»; (4) los enlaces de Wyng (IDs opacos) de un artista con varios mercados se
presentan como «experiencia compartida». Resultado:

- Sustituidos por la campaña regional de Sam: Shakira (México → «Ruta del Tour en México»; CAC → «Camina con la
  Loba»), Harry Styles (México `wbtt-london-mx`, Chile `…-cl`, Argentina `wbtt-saopaulo-ar`), Queen (México), Tyla
  (CAC `…-cr`), Michael Jackson (CAC «15 vinilos»; Argentina `michaeljackson-vinyl-giveaway-form-2026`), Rosalía y
  Doja Cat (Chile), Leon Bridges (Argentina `…-ar`).
- Conservados como versión de otro país: Rosalía (USL), LISA (México y Argentina), Zara Larsson (CAC), Foo Fighters
  (CAC → Chile), AC/DC (Argentina), Addison Rae (Chile y Argentina → México).
- **Sin CTA**: Beyoncé (México): la URL de SMF es un enlace de QA (`…leg_signupform_qa_0826-mx`), no una campaña.
- **Pendiente de Sam**: confirmar los enlaces «versión de otro país» (si existe la campaña local, sustituirla en
  `src/data/regions/<región>.ts` → `globalLaunches.artists[].link`).

## 3. LREG (Oficina Regional)

- Ruta `/lreg`, solo por URL directa. No está en el hub, ni en el selector de regiones, ni en la navegación pública.
  Sin canción: no existe recurso musical autorizado, la experiencia arranca sin música y sin reproductor.
- Secciones de Sam conservadas: resumen por regiones (enlaces a **nuestras** rutas, sin Claude Artifacts), snapshot
  por región, totales de las seis regiones, mes por mes, campañas, lanzamientos globales (147), Latin Grammy, «Lo que
  armamos juntos» (WhatsApp, Bandsintown, Regional Achievements, Digital Brands, encuesta, Airtable), peloteo, calor,
  Achievement Card propia y stickers (Jose, Adri).
- Campañas: nuestra curaduría (hasta 2 por región, destacadas primero, solo con captura real y enlace verificado;
  se excluyen BOM Landing secreta —sin autorización de difusión— y Natanael Cano —solo México—; Chile no tiene
  entradas con captura y enlace) + 30 de la selección regional de Sam (≤ 5 por región, sin duplicados de enlace, de
  imagen ni de artista frente a la curaduría).
- Latin Grammy: los seis ganadores regionales con los datos ya verificados (imagen y Spotify). CA7RIEL & Paco Amoroso
  conserva los 3 premios de la fase 06 (el HTML de Sam muestra «1»; ver `docs/AUDIT.md`).

## 4. Otros cambios por región

- **Argentina**: bloques «Jazmines para ti» (Nicki Nicole) y «Bandsintown dentro de BOM — Bailar o Morir».
  Texto de Rep Owner limitado a lo documentado en la minuta («justificar el Rep Owner por la landing importante»):
  **Sam debe confirmar la redacción**; no se atribuyen resultados ni responsabilidades. Calor: `D.heat` (17 sep = 9
  movimientos), sin proyectos añadidos. Latin Grammy: Emmanuel Horvilleur y Usted Señálemelo como participantes.
  Reconocimientos: Guada Casigno y Francisco Casamayor (no «F.» del HTML).
- **Latin Grammy**: los `GR` / `D.grammy` de los siete HTML coinciden con lo ya integrado (México: Edén Muñoz ganador,
  Reik y Lila Downs participantes; CAC: Debi Nova y Daramola; USL: 5 participantes; Chile: sin ganadores ni
  participantes → la sección no se muestra). Solo difiere 5020 (ver arriba).
- **Beyond Borders**: carrusel responsive con el carrusel compartido (loop, autodesplazamiento, anterior / siguiente /
  pausa, swipe, arrastre, `prefers-reduced-motion`). Incluye Pedro Suárez-Vértiz, Shakira FC, Milo J (Perú y Colombia,
  ahora con captura real de la adaptación Colombia), Pedro Capó, Víctor Manuelle, BOM y Morphy's Club («En
  desarrollo», sin CTA). Natanael Cano no vuelve.
- **Stickers**: el script de Sam es idéntico al de los HTML anteriores; al compararlo píxel a píxel con nuestro
  `stickerArt.ts` (USL «Alix» y LREG «Jose») los 7 stickers dan **0 píxeles distintos**. Los nombres de cada región
  coinciden con los de Sam (en CAC, Fabián va al final como en el HTML; Argentina usa nuestros dos nombres).

## 5. Recursos gráficos

- Nuevas imágenes de Sam: 21 de lanzamientos globales (`public/assets/global/`) y 30 de campañas para LREG
  (`public/assets/campaigns/lreg/`), deduplicadas por hash.
- No se sustituyó ninguna captura real nuestra por una portada de artista. Las imágenes de Sam para 5020 son fotos
  genéricas de artista (no capturas de journeys): no mejoran las existentes.
- Reutilizada: `public/assets/campaigns/usl/milo-j-lvemc-tour-colombia.jpg` (captura real; antes sin referencia, nombre
  renombrado a kebab-case) como preview de Milo J — La Vida Era Más Corta Tour en USL y Beyond Borders.
- **Pendientes** (Sam no aportó capturas): Pedro Suárez-Vértiz, Milo J (versión Perú), Nicki Nicole — Jazmines para ti,
  Morphy's Club, newsletters semanales de CAC y Chile, journeys de 5020. Ver `docs/editorial/ASSET_STATUS.md`.
- `public/assets/campaigns/cac/SomosFiltrCAC.jpg` apareció sin seguimiento en el repositorio durante la fase; no se
  usa ni se versiona hasta que se confirme su origen.

## 6. Open Graph

Ocho imágenes 1200×630 PNG (≈ 120 KB) en `public/assets/og/` y metadatos por ruta en el HTML estático
(`vite-plugins/og.ts` + `src/data/seo.ts`). Ver `docs/PROGRESS.md` (fase 08) para la verificación.
