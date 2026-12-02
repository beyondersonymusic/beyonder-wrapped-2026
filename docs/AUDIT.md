# Auditoría — Beyonder Wrapped 2026 (fase 01)

Fecha: 2 de diciembre de 2026. Fuentes: `references/html/*.html` (prototipos), `references/Wrapped 2026 - Textos
para cambios.xlsx` (hojas _Untitled_ = textos publicados por slide, _Imágenes fuera de Asana_, _QA_, _Cruce
campañas_) y `references/music/*.mp3`.

Criterio de la fase 01: **el contenido visible es el de los prototipos**. Nada se sustituyó por datos del Excel; las
diferencias se registran aquí para decidir en la revisión editorial.

---

## 1. Estructura de los prototipos

- Los seis HTML comparten **la misma plantilla** (395 líneas). Solo cambian la línea de datos (`D`, `GR`, `STAR`,
  logos) y, en 5020, el logo regional. CSS, animaciones y JavaScript son idénticos.
- **La paleta es la misma en las seis regiones** (azul #080816, blanco #F6F6F6, rosa #DF1A90, verde #AAE800,
  morado #8A008A, rosa claro #FF6FC0). La identidad regional en los originales es: logo (Sony Music o 5020 RCRDS),
  nombre de región, datos y canción. El hub y el reproductor añaden un color de superficie/acento por región
  construido con esa paleta (ver `src/data/regions.ts`).
- USL, México, CAC, Chile y Argentina usan el **mismo logo de Sony Music**; solo 5020 tiene logo propio.
- El GIF de "estrellas" es el mismo en USL y México; las demás regiones no tienen GIF en esa slide.
- Dependencias de Claude Artifacts detectadas: estilos base del host (`:root` con safe areas, `body` 14px) y
  meta `claude:viewport-fit-sides`. No se migraron (no aplican fuera del artifact).

## 2. Diferencias entre Excel y HTML

| #   | Región | Tema                                | HTML (lo que se muestra)                                          | Excel                                                                                         | Acción                                                                                                |
| --- | ------ | ----------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | USL    | Campañas visibles                   | Lista original menos exclusiones (14 tarjetas)                    | Lista de 16 que incluye _Cápsula del tiempo de Fonseca_ y _Shakira Summer Playlist Generator_ | Excluidas por decisión aprobada; no se sustituyen                                                     |
| 2   | 5020   | Latin Grammy CA7RIEL & Paco Amoroso | "1 premio" con **3 categorías** listadas                          | "1 premio" con 3 categorías                                                                   | **Contradictorio**: `D.grammy` del mismo prototipo dice `n: 3`. Validar el número de premios          |
| 3   | 5020   | Obra premiada                       | "Beto's Horns – Fred Remix" y "Hasta Jesús Tuvo Un Mal Día"       | Igual                                                                                         | La canción del reproductor es "Beto's Horns" (archivo entregado). Confirmar que es la versión deseada |
| 4   | CAC    | Ganador Grammy                      | "J Noa & Trooko"                                                  | "**JNJ** Noa & Trooko"                                                                        | Errata en Excel; se mantiene HTML                                                                     |
| 5   | México | Ganador Grammy                      | "Eden Muñoz" (sin tilde)                                          | "Eden Muñoz" / la asignación musical usa "Edén Muñoz"                                         | Unificar grafía en la revisión editorial                                                              |
| 6   | México | Campaña de enero                    | "Kenia Os — K de Karma"                                           | "Kenia Os — KarmaEne"                                                                         | Errata en Excel                                                                                       |
| 7   | México | Estrella 4                          | Nombre derivado de correo (`mariana.moyers@…` → "Mariana Moyers") | "Mariana Moyers"                                                                              | Coincide; el dato fuente es un correo, conviene normalizarlo                                          |
| 8   | México | Mes más conversado                  | Mayo, 794 mensajes                                                | Igual                                                                                         | Posible anomalía: el resto de meses va de 76 a 371. Validar                                           |
| 9   | 5020   | Total por artista                   | "Kany García" 14 tras unir "Kany García" (8) + "Kany Garcia" (6)  | 14                                                                                            | Coincide (la unión de variantes es lógica del prototipo)                                              |
| 10  | Chile  | Campañas                            | 0 campañas                                                        | Slide "Campañas" sin contenido                                                                | Fase 01: la slide no se muestra en Chile para no dejar un carrusel vacío                              |
| 11  | Todas  | Stickers                            | Slide "Un regalo para ti"                                         | Slide documentada                                                                             | Eliminada (decisión aprobada)                                                                         |
| 12  | LREG   | Wrapped LREG                        | No existe en HTML regionales (fase 08: integrado desde `Wrapped LREG 2026.html` de Sam, ruta `/lreg`) | 11 slides documentadas                                                                        | No se construye (decisión aprobada)                                                                   |

Coinciden con el Excel: actividades, mensajes Sony/Beyonder, mes más conversado, día más intenso, estrellas y
premios, mes pico, Latin Grammy (salvo lo anotado), totales por artista/tipo/plataforma.

## 3. Datos contradictorios o a validar

- **Suma mensual de mensajes ≠ total**: USL `comments` = 1.684 pero la suma de `comments_m` = 1.683; Chile 287 vs 285. Probablemente mensajes de diciembre o fechas fuera de rango. El total mostrado es `sony + bey` (coincide con
  `comments`).
- **Actividades vs tareas Asana**: cada región tiene `asana_tasks` mayor que `tasks` (USL 406/265, México 497/262,
  CAC 160/142, 5020 91/60, Chile 75/60, Argentina 53/33). El Wrapped muestra `tasks` ("actividades juntos"). El
  criterio de conteo debe documentarse.
- **CAC — total de landings**: "163.222 visitas y 20.671 registros en 27 landings". La suma de métricas únicas de
  las campañas del prototipo es 123.233 visitas / 14.841 registros (22 conjuntos distintos). El total parece venir
  de otra fuente; validar.
- **Excel "Cruce campañas"**: ninguna fuente (WebOps 1 vs Asana) está completa; ~158 entregables existen en Asana
  sin fila en WebOps.

## 4. Métricas duplicadas (CAC)

Varias campañas comparten exactamente las mismas métricas porque son la misma landing o se atribuyó la métrica de
la landing a varias tareas:

| Métricas       | Campañas                                                                            |
| -------------- | ----------------------------------------------------------------------------------- |
| 4.360 / 321    | Shakira — Camina Con La Loba · Shakira — Gana uno de estos vinilos de Shakira       |
| 1.582 / 233    | Jorge Drexler — Sesión de escucha · Jorge Drexler — Meet & Greet                    |
| 4.136 / 510    | Ca7riel & Paco Amoroso — Free Spirits · Landing Ca7riel & Paco Amoroso              |
| 8.383 / 1.327  | Mon Laferte — Litografía · Landing Mon Laferte (CR) · Landing Mon Laferte (CR y GT) |
| 151 / 44       | Tame Impala — Vinilo "Deadbeat" · Landing Tame Impala                               |
| 109 / 46       | Tyla — Evento de escucha A*POP · Listening Party de Tyla                            |
| 19.081 / 4.477 | Milo J — Filtr · Landing La Jangada · Landing Milo J (CR, GT y SV)                  |

En el carrusel visible aparecen duplicadas: Shakira (ene/jul) y Mon Laferte (jul/sep). No se alteró nada.

## 5. Campañas: enlaces, imágenes y estado

Resumen (detalle completo en `docs/CAMPAIGN_INVENTORY.md`):

| Región    | Campañas | Visibles | Con imagen | Sin URL pública | Excluidas               | Requieren validación |
| --------- | -------- | -------- | ---------- | --------------- | ----------------------- | -------------------- |
| US Latin  | 61       | 14       | 20         | 2               | 7 entradas (5 campañas) | 2                    |
| México    | 112      | 16       | 28         | 1               | 0                       | 6                    |
| CAC       | 41       | 16       | 16         | 0               | 0                       | 1                    |
| 5020      | 58       | 58       | 58         | 55              | 0                       | 0                    |
| Chile     | 0        | 0        | 0          | 0               | 0                       | 0                    |
| Argentina | 10       | 10       | 10         | 0               | 0                       | 0                    |

- **Excluidas (aprobado)**, todas en USL: Shakira — Summer Playlist Generator; Natanael Cano — Crea tu Olivia La
  Flaka Animation; Elvis Crespo — Tu razón pa' bailar (2 entradas) y "Comparte tus tradiciones navideñas" (misma
  landing `6abdc77c…`, tratada como PA' BAILAR: **confirmar**); Fonseca — Cápsula del tiempo; Milo J — Mapa Milo J
  Tour (mapa mundial de demanda). Ninguna aparece en otros prototipos.
- **Posiblemente no lanzadas (se conservan, `needs-validation`)**: títulos con "propuesta", "evaluación técnica" o
  "primer avance" (p. ej. Pedro Capó — Fulanito Generator (propuesta y alcance); México — Evaluación técnica del
  proyecto Rally Natanael Cano; Tombochio y Paloma Morphy — primer avance), enlaces a Asana/Canva y un campo URL que
  contiene texto ("Harry Styles | Gana un pase doble en CDMX"). Ninguna está en la selección visible.
- **Sin URL**: 55 de 58 tarjetas de 5020 (newsletters/pre-saves). Las tarjetas sin URL no muestran "Ver campaña".
- **Imágenes provisionales**: según la hoja _Imágenes fuera de Asana_, las tarjetas de 5020 usan portadas de
  lanzamiento tomadas de Spotify (Nanpa Básico, Kany García, Beéle, Noreh, Carla Morrison, Giulia Be, Beéle x Elvis
  Crespo) y la de CA7RIEL & Paco Amoroso reutiliza la imagen del Grammy. Borondo World usa la portada del álbum en
  lugar de una captura del sitio. Las portadas Grammy de Edén Muñoz y J Noa provienen de Spotify; las de Milo J,
  Carlos Vives, Fonseca y CA7RIEL tienen origen "por verificar".
- **Estado de publicación**: ninguna campaña tiene publicación confirmada; todas quedan como `unverified`.

## 6. Música

| Región    | Archivo original                         | Público          | Tamaño  | Duración | Bitrate                  | Metadatos ID3 | Portada embebida |
| --------- | ---------------------------------------- | ---------------- | ------- | -------- | ------------------------ | ------------- | ---------------- |
| USL       | Milo J - Niño.mp3                        | usl.mp3          | 5,06 MB | 3:31     | 192 kbps CBR / 44,1 kHz  | No            | No               |
| México    | Eden Muñoz - Piedras a la Luna.mp3       | mexico.mp3       | 4,61 MB | 3:12     | 192 kbps / 44,1 kHz      | No            | No               |
| CAC       | J Noa, Trooko - ANTISISTEMA.mp3          | cac.mp3          | 4,19 MB | 4:11     | ~133 kbps VBR / 48 kHz   | No            | No               |
| 5020      | Paco Amoroso, Ca7riel - Beto's Horns.mp3 | records-5020.mp3 | 3,65 MB | 3:46     | ~129 kbps VBR / 44,1 kHz | No            | No               |
| Chile     | Princesa Alba - Tus Estaciones.mp3       | chile.mp3        | 3,89 MB | 2:42     | 192 kbps / 44,1 kHz      | No            | No               |
| Argentina | Nicki Nicole - Rayo de Sol Represión.mp3 | argentina.mp3    | 2,42 MB | 2:34     | ~126 kbps VBR / 48 kHz   | No            | No               |

- Total: **23,8 MB**. Copias públicas verificadas byte a byte (SHA-256) con los originales; no se recomprimieron.
- **Ningún MP3 tiene etiquetas ID3** (título/artista/álbum vacíos): la correspondencia canción–archivo se basa solo
  en el nombre del archivo. No se pudo verificar el contenido sonoro contra metadatos. Recomendación: escucha de
  validación por región.
- Discrepancia de nombres: el archivo usa "Eden Muñoz" (sin tilde) y la asignación "Edén Muñoz". En la interfaz se
  usa "Edén Muñoz".
- **Portadas (actualizado 2 dic 2026, Audio Player Update)**: las seis regiones tienen portada local definitiva
  según las URLs entregadas por el cliente.
  - USL, 5020, Chile y Argentina: descargadas de `i.scdn.co` a `public/assets/audio/covers/<región>.webp`. Los
    archivos son **WebP** (no JPEG): se guardaron con extensión `.webp` para que el tipo MIME coincida.
    Tamaños: USL 17 KB (300 px), 5020 11 KB (300 px), Chile 13 KB (300 px), Argentina 31 KB (640 px, la URL
    entregada es de otra resolución).
  - México y CAC: se reutilizan los archivos existentes de `public/assets/artists/` (sin duplicar).
  - La portada abstracta queda solo como fallback ante errores de carga.
- **Spotify**: cada región tiene `spotifyUrl` (enlace "Escuchar en Spotify" en el reproductor, pestaña nueva). La
  URL de México venía con un espacio y se corrigió a `…/track/2Cz7K3FrJIYMkpxDbrqtu`; la de USL conserva el
  parámetro `?autoplay_ok=1` tal como se entregó. No se verificó que los enlaces abran la pista correcta en Spotify
  (las pruebas interceptan el dominio); conviene una comprobación manual.

## 7. Peso de recursos

- Recursos extraídos de los HTML: 93 archivos únicos, 3,55 MB (antes en base64 dentro de 12,6 MB de HTML).
  - GIFs: estrellas 371 KB, gato 341 KB, ping-pong 130 KB (los más pesados; candidatos a WebM/MP4 en una fase de
    optimización).
  - 11 fuentes woff2 (subconjuntos): 158 KB en total.
  - Imágenes de campañas: 8–57 KB cada una.
- Build (`dist/`): JS principal ~464 KB (150 KB gzip); datos regionales en chunks separados de 3–32 KB que solo se
  descargan al abrir cada región; CSS 63 KB (14 KB gzip). `dist/` total ≈ 27 MB, del cual 23,8 MB son MP3.

## 8. Problemas técnicos detectados y resueltos en la migración

- `overflow-x:hidden` en un contenedor rompe `position:sticky` (carrito de CAC): se usa `overflow-x:clip`.
- Nombres de keyframes genéricos (`spin`, `float`, `type`…) podían chocar con Tailwind: se prefijaron con `bw-`.
- Bucle `requestAnimationFrame` de la tornamesa corriendo siempre: ahora solo mientras es visible.
- Las tarjetas duplicadas del carrusel infinito tenían enlaces enfocables: se marcan `aria-hidden` y `tabIndex=-1`.
- El generador de stickers precalculaba 7 canvas por persona al cargar la página (coste de CPU): eliminado junto con
  la sección.

## 9. Limitaciones y riesgos

- **iOS**: `HTMLMediaElement.volume` es de solo lectura; el control de volumen y los fades no tienen efecto (mute,
  play/pausa y seek sí funcionan). La barra de volumen se muestra igual en iOS y no se implementó ningún rodeo
  (decisión del cliente: no comprometer la estabilidad). Probado solo en Chromium (Edge); falta Safari iOS real.
- **Reproductor de escritorio más alto** (volumen y Spotify siempre visibles, ~250 px): flota a la derecha y no
  tapa el cierre ni la navegación en las pruebas, pero entre 1024 y ~1200 px puede cubrir momentáneamente el borde
  derecho del contenido al desplazarse. Se puede minimizar.
- **Pruebas de audio headless**: el reloj de audio puede tardar unos segundos en avanzar bajo carga; las pruebas
  usan esperas amplias.
- **Git y MP3**: 23,8 MB de audio caben en GitHub (límite 100 MB por archivo) sin LFS; si se sustituyen por
  versiones de mayor calidad, evaluar Git LFS o almacenamiento externo. `references/` está fuera del repositorio.
- **Vercel**: el plan Hobby limita archivos estáticos a 100 MB por archivo y el tamaño de despliegue; holgado.
  Los MP3 se sirven con caché de 1 día (no tienen hash en el nombre).
- **Derechos**: los audios y portadas son material de terceros; la autorización de publicación se decide en la
  fase final (no hay despliegue público).
- **OneDrive**: el proyecto vive en una carpeta sincronizada; `node_modules` y `dist` generan mucha sincronización.
  Recomendado excluirlos de OneDrive o mover el proyecto fuera.
- **Indexación**: `noindex` activo (meta + cabecera `X-Robots-Tag` + `robots.txt`). Revisar antes de publicar.

---

## 10. Fase 03 — actualización editorial (2 dic 2026)

Fuentes: `docs/editorial/*.md` (EDITORIAL_DECISIONS y REGIONAL_CAMPAIGN_SELECTION prevalecen). Detalle por entrada
en `docs/editorial/ASSET_STATUS.md` (generado desde el registro interno `src/data/editorial/registry.ts`).

### 10.1 Regla de publicación aplicada

Una selección aprobada se muestra solo con **evidencia de publicación**: la fuente documenta
publicación/lanzamiento/envío/finalización, o su URL pública respondió con la campaña al comprobarla. «Entregada
según Wrapped/WebOps; publicación no verificada» o «Tarea …» sin URL pública **no se muestran**; quedan en el
registro interno (fuera del bundle). La regla está en `src/data/editorial/publish.ts` (`isPublishable`).

| Región       | Seleccionadas | Publicadas | Ocultas por falta de confirmación                                                                                                                                                                             |
| ------------ | ------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US Latin     | 9             | 9          | —                                                                                                                                                                                                             |
| México       | 10            | 10         | —                                                                                                                                                                                                             |
| CAC          | 12            | 11         | Filtr — Photo Dump Email Campaign                                                                                                                                                                             |
| 5020 Records | 11            | 2          | Kany García (álbum y listening party), CA7RIEL & Paco (FREE SPIRITS), Nanpa Básico, Carla Morrison, Kany García (Sálvame Otra Vez), Noreh, Beéle × Elvis Crespo (PA' BAILAR, correos), Shopify CRM, Giulia Be |
| Chile        | 11            | 6          | Pedro Capó (Divina), Harry Styles (RSVP), Rosalía (LUX Tour), Manuel Turizo (Apambichao, correo), Manuel Turizo × MartinWhite                                                                                 |
| Argentina    | 14            | 13         | Artist Sign-up Forms                                                                                                                                                                                          |
| **Total**    | **67**        | **51**     | **16**                                                                                                                                                                                                        |

- **5020 es la región más afectada**: sus journeys de email no tienen URL pública ni fecha de envío documentada.
  Con la fecha de envío (Fansifter) y una captura del correo sin datos personales cada journey puede pasar a
  `source-confirmed` cambiando una línea del registro.
- En agrupaciones solo se publican los miembros confirmados: Chilean Talent muestra MartinWhite y KattEyes (CL-012);
  Global Campaigns Chile muestra Addison Rae y Foo Fighters (CL-008/009). El resto queda pendiente.

### 10.2 Enlaces comprobados en vivo

44 URL candidatas comprobadas el 2 dic 2026 11:12 UTC: **44/44 responden 200** con el `<title>` de la campaña
(Wyng: ID inexistente → 403; SMF: requiere completar la cola Queue-it con cookies; inexistente → 404). Las
landings «publicación no verificada» con URL viva se consideran publicadas.

- CTA ocultos pese a URL viva: Milo J — La Vida Era Más Corta Tour (la landing muestra «exclusiva para residentes de
  Perú»; no se usa como CTA ni preview en USL ni en Beyond Borders).
- Corrección de dato: la URL heredada de Oscar Maydon estaba truncada (`…ee76`); la correcta es `…ee76f`.
- No se enlaza nada interno (Asana, Canva, staging) ni correos con datos personales.

### 10.3 Previews

- Reutilizadas del prototipo (capturas reales de landings): USL 3, México 1, CAC 3, 5020 1 (Nathy Peluso),
  Argentina 5 (incluida la de Global Campaigns).
- Nuevas: 23 capturas móviles de landings públicas (2 dic 2026, `scripts/capture-previews.mjs`), revisadas a mano,
  480 px WebP (~40 KB): USL 5, México 9, CAC 8, 5020 1 (borondo.world). Total ≈ 0,9 MB.
- **No reutilizadas**: `records-5020/beele.jpg` (portada de álbum de Spotify, no captura); capturas heredadas de
  Argentina para Zara Larsson, Harry Styles, Leon Bridges y Jamiroquai (muestran bloqueo geográfico); captura nueva
  de Milo J Perú (bloqueo geográfico).
- Sin preview real → tarjeta tipográfica (no simula captura): todas las de Chile, Milo J (USL y Beyond Borders),
  Nicki Nicole, Milo J La Jangada (AR), Maluma (AR) y Harry Styles (AR).

### 10.4 Cifras en disputa ocultas en la versión pública (se conservan en datos)

- **CAC**: «163.222 visitas y 20.671 registros en 27 landings» (`publicHidden.landingTotals`).
- **5020**: número de premios y categorías del Latin Grammy (1 premio vs 3 categorías vs `n:3`) — se muestra
  «Latin Grammy 2026 🏆» con la obra (`publicHidden.grammyAwardDetails`).
- **México**: «794 mensajes» del pico de mayo — se mantiene el mes sin la cifra (`publicHidden.peakCommentsCount`).
- Newsletters: el total documentado se muestra con contexto («Newsletters (semanales y de campaña)») en USL, México,
  CAC y Chile. No se fabrican divisiones.
- No se muestran métricas por campaña (cortes del DOCX de CAC, D1, Milo J Perú, Natanael Cano).

### 10.5 Reconocimiento colectivo

Se retiraron las diapositivas individuales con mensajes por persona, porcentajes («X % de todo lo que Sony nos
dijo») y premios basados en volumen de mensajes. Una sola diapositiva muestra el equipo (orden alfabético, sin
cifras). Los mensajes por persona y los ratios («gracias», emojis) salieron del bundle a `src/data/legacy/`
(interno). Las cifras colectivas (actividades, mensajes Sony/Beyonder) no cambian. Copy nuevo de la diapositiva:
«Cada idea, cada aprobación y cada «¡ahora sí!» se construyó en equipo. Gracias por hacerlo posible.» (revisable).

### 10.6 Reconciliación de métricas — pendiente

No fue posible reproducirla: `references/` solo contiene los HTML, el Excel de textos y los MP3. Faltan
`1 WebOps.xlsx`, `Weekly CRM Ops.docx`, `_Follow-up Call – Agenda & Notes _ 2026.docx` y `5020 Records Store.txt`.
Pendientes concretos:

1. Conteo de newsletters semanales vs de campaña por región (WebOps semanales: USL 27, MX 31, CAC 28, CL 31; Chile
   documenta 47 **tareas**, no envíos). Definir unidad (envío, tarea o pieza) antes de separar.
2. CAC: fecha de inicio, conteo y día de envío por línea (Sony Music CAC y Filtr CAC).
3. CAC: origen de 163.222/20.671/27 frente a 123.233/14.841 de las tarjetas únicas; cruzar por ID de campaña,
   mercado y periodo (sesiones ≠ usuarios únicos).
4. 5020: número oficial de premios Latin Grammy de CA7RIEL & Paco Amoroso.
5. México: verificar el pico de 794 mensajes de mayo.
6. CAC: 3 de 142 actividades sin clasificación explícita.

### 10.7 Verificación del Prompt 02 (reproductor)

Aplicado y verificado (ver §6 y `docs/PROGRESS.md`): 6 portadas locales, 6 enlaces de Spotify, posición inferior
(16 px escritorio; 8 px + safe area mobile) y volumen visible en escritorio / panel expandido en mobile.

### 10.8 Riesgos y decisiones a validar

- La regla estricta deja a 5020 con 2 tarjetas; si el equipo acepta «entregada en WebOps» como evidencia para
  newsletters, el cambio es de datos, no de código.
- Copy redactado por implementación (revisable): descripción del grupo «Global Campaigns, Local Connections»
  (Argentina), cuerpo de los bloques transversales de CAC, frase de la diapositiva de equipo, cuerpo de
  Beyond Borders para BORONDO («acompañado con soporte web y comunicación por correo», para no atribuir autoría).
- TORRRES: se retiró «contenido descargable» del copy (sticker pack incompleto en Asana).
- Previews tomadas de páginas públicas de terceros: autorización de difusión pendiente para la fase final.

### 10.9 Regalos digitales (fase 03.1)

Se revoca la eliminación de los stickers: vuelven como regalo secundario con el código original (7 diseños,
Web Share o ZIP). En Edge/Chrome de escritorio en Windows `navigator.canShare` con archivos es verdadero: el botón
abre la hoja de compartir del sistema en lugar de descargar el ZIP (comportamiento original). Diferencia con el
Excel: México muestra «Ana» (primer nombre, como el código original) y el Excel lista «Ana Paola».

### 10.10 Fase 04 — entrega confirmada como evidencia

Se acepta la entrega confirmada en WebOps (y las tareas entregadas en Asana) como evidencia para mostrar
newsletters, pre-saves y formularios desarrollados. El copy no afirma envío ni publicación; las tarjetas sin URL
verificada no tienen CTA. Solo queda oculta Shopify Store CRM Integration (staging, sin publicación). Textos de
implementación aprobados por el cliente (§10.8). Las cifras en disputa siguen ocultas.

### 10.11 Proyectos del día más intenso (calendario de calor)

No se publicó ningún proyecto: `1 WebOps.xlsx` y los documentos de seguimiento no están en el equipo, y el
inventario histórico no tiene actividades con fecha exacta coincidente con el día más intenso de ninguna región
(USL 7 ago, MX 12 may, CAC 22 sep, 5020 16 sep, Chile 10 mar, AR 17 sep). Los «movimientos» del calendario no son
tareas. Preparado el campo `hottestDayProjects` en `src/data/regions/<región>.ts`: al rellenarlo con coincidencias
fiables aparecen etiquetas compactas bajo el texto del día más intenso.

### 10.12 Fase 05 — premios individuales y Achievement Cards

- Criterio de premios: «La voz del equipo» → primera persona de la selección original de Sam (interlocutor principal
  de la contraparte); «Premio “tengo una idea”» → quien abrió más solicitudes entre el resto (≥3); «Siempre presente»
  → resto con ≥3 solicitudes abiertas; «Gracias por sumar» → sin evidencia suficiente. Se retiraron los premios de
  Sam sin evidencia («Constancia», «Buen rollo», «Ojo de águila»). Ninguna cifra se muestra ni viaja al bundle.
- Fabián Ramirez (CAC) se incluye porque Sam lo añadió a los stickers; nombre con tilde en «Fabián» como en el
  original y apellido tal como figura en los datos. Validar grafías.
- Achievement Cards: sin cifras originales sin auditar; ver ACHIEVEMENT_CARDS.md (implementación).

### 10.13 Fase 06 — verificaciones y pendientes

- **Spotify (oEmbed, 2 dic 2026)**: Milo J → «La Vida Era Más Corta»; Carlos Vives → «El Último Disco Vol. 1»; Fonseca →
  «Antes Que El Tiempo Se Vaya»; Edén Muñoz → «Piedras a la Luna»; J Noa & Trooko → «ANTISISTEMA»; CA7RIEL & Paco → track
  «Beto's Horns - fred remix» (la obra premiada es esa versión). «Hasta Jesús Tuvo Un Mal Día» no lleva enlace (una tarjeta,
  un CTA). El álbum de Carlos Vives se encontró por búsqueda web y los de Milo J y Fonseca vía la página de uno de sus tracks (`music:album`); validar con el equipo si prefieren el enlace de otra edición.
- **CA7RIEL & Paco Amoroso = 3 premios**: Canción Pop/Rock («Hasta Jesús Tuvo Un Mal Día», con Sting) y Video Musical de
  Formato Largo («FREE SPIRITS (The Film)») figuran en la lista de ganadores de Variety; Interpretación Electrónica
  («Beto's Horns (Fred Remix)») solo en un medio en español. **Validar con la lista oficial de la Academia.** El resto de
  resultados de búsqueda mencionaba otros premios (p. ej. Grammy 2026 de «Papota»), que no corresponden a este ciclo.
- **Traducciones al inglés**: nombres de categorías Latin Grammy en inglés redactados a partir del nombre en español
  (p. ej. «Best Electronic Performance»); validar contra los nombres oficiales. Descripciones, bloques, intros y premios
  ES→EN son propuestas de implementación (revisables).
- **Morphy's Club**: excepción autorizada sin captura, URL ni confirmación de lanzamiento; no lleva CTA.
- **Pedro Suárez-Vértiz**: incorporado sin captura ni URL; evidencia `delivered`.
- **Grafías**: «Fabián Ramírez» (con tilde) y **Guada Casigno / Francisco Casamayor** provienen de las instrucciones de la fase 06;
  validar grafías. La dedicatoria de Berny usa «su» (neutro) y en inglés «their».
- **Métricas de las tarjetas**: actividades (265/262/142/60/60/33), tipos de campaña y mensajes colectivos tal como se
  muestran en las diapositivas; siguen sin auditoría independiente.
- Limitación: los símbolos `inert` de los grupos duplicados del carrusel requieren navegadores 2023+ (Safari 15.5+).

### 10.14 Fase 08 — integración de la actualización de Sam (2 dic 2026)

Detalle completo en `docs/editorial/SAM_UPDATE_2026-12-02.md`. Resumen de discrepancias y pendientes:

- **Estadísticas**: los `D` de Sam prevalecen. Actividades 265→393 (USL), 262→301 (MX), 142→151 (CAC), 60→68 (5020),
  60→71 (CL), 33→47 (AR); LREG 1,031 / 5,610 mensajes. Mensajes, plataformas, artistas y calor no cambian. Siguen sin
  auditoría independiente (referencia de los prototipos de Sam). La tabla de §2 de este documento y los totales
  «265/262/142/60/60/33» de §10.13 quedan reemplazados por los de la fase 08.
- **Asana ≠ actividades**: tareas de Asana (406/497/160/91/75/53; LREG 1,282) son otro conteo; se menciona al pie de
  los totales sin mezclarlo.
- **CAC**: se recuperan 163,222 visitas / 20,671 registros / 27 landings como **cifras reportadas** por Sam (no
  recalculadas). Antes estaban ocultas por la reconciliación pendiente (§10.6); esa reconciliación sigue pendiente.
- **5020 / Latin Grammy**: el `GR` de Sam muestra `n: 1` para CA7RIEL & Paco Amoroso con tres categorías listadas
  (la discrepancia persiste en su HTML). Se conserva «3 premios» de la fase 06 (3 categorías confirmadas, ver §10.13);
  **validar con la lista oficial de la Academia** antes de afirmar un total distinto.
- **Lanzamientos globales**: 21 enlaces heredados apuntaban a la campaña de otra región o país; se sustituyeron por la
  campaña regional de Sam o se etiquetaron como «versión de otro país» (lista en el documento de integración).
  Beyoncé (México) usaba una URL de QA y se muestra sin CTA. **Pendiente**: que Sam confirme los enlaces que quedan como
  otro país.
- **Rep Owner (Nicki Nicole)**: la minuta solo dice «justificar el Rep Owner por la landing importante». El copy
  limita la afirmación a esa relación; **Sam debe confirmar la redacción**. No se atribuyen resultados.
- **LREG**: sin canción (no hay recurso musical autorizado). Selección de campañas de Sam: algunos títulos/artistas del
  HTML parecen mal etiquetados (p. ej. «Matisse en el Auditorio Nacional» como artista Matisse, «Rollitos de papel» como
  Evaluna); se muestran tal como los entrega Sam.
- **Stickers**: sin diferencias de dibujo respecto de Sam (0 píxeles distintos). En LREG los chips son «Jose» y «Adri».
- **Imágenes**: aportadas el 2 dic 2026 — Nicki Nicole (Jazmines para ti), Morphy's Club y Pedro Suárez-Vértiz;
  reutilizada la de Milo J Colombia. Siguen pendientes: Milo J Perú, newsletters semanales de CAC y Chile y journeys de
  5020. `public/assets/campaigns/cac/SomosFiltrCAC.jpg` no se versiona hasta confirmar su uso.
- **Open Graph**: el dominio absoluto proviene de `SITE_URL` o `VERCEL_PROJECT_PRODUCTION_URL`; sin ninguno, cae al
  nombre del proyecto (`beyonder-wrapped-2026.vercel.app`). El dominio de producción real no estaba disponible desde
  este entorno (sin credenciales de Vercel): verificar tras el despliegue.
- Limitación de pruebas: el preview local (`vite preview`) no resuelve `/usl` → `/usl/index.html`; el plugin
  `vite-plugins/og.ts` replica el rewrite de `vercel.json`. El comportamiento de Vercel se comprueba tras el
  despliegue con peticiones HTTP directas.

### 10.15 Fase 10 — Chile: campañas SMF y Harry Styles

- Base original (`1 WebOps.xlsx`): solo aparece Milo J La Jangada (variantes CR/GT/RD/AR/PY/UY del Private Movie Screening; **no** la variante `-cl`). Martinwhite, Young Cister, Alexia Naomi, Abrildefresa y Catalina (giveaway) no figuran por URL en el Excel; sí en el inventario (CL-012/013/014/018). Se usó la información del prompt y de las landings públicas (2 dic 2026).
- Capturas reales: Catalina, Martinwhite, Young Cister, Alexia Naomi y Abrildefresa (`public/assets/campaigns/chile/`). **Pendiente**: Milo J (la landing responde «no disponible en tu ubicación» fuera de Chile → tarjeta tipográfica con CTA a la URL proporcionada).
- Milo J y Catalina ya existían como tarjetas: se actualizaron (sin duplicar). CL-014 se retiró de la colección «Pre-save» al tener tarjetas propias. «Alexia Naomi» (grafía de la landing; el prompt decía «Noemi»). La landing de Catalina se titula «Pre-save» aunque su slug dice giveaway.
- Estadísticas de Chile **sin cambios** (71 actividades): las tarjetas son selección editorial y las tareas ya estaban en los totales de Sam.
- Harry Styles en Chile (2 actividades en D.gl): corresponden a CL-004 (listening party / RSVP local, tareas 29 ene y 13 feb), no a un lanzamiento global de Chile. Se retiró solo su tarjeta del carrusel de Lanzamientos globales de Chile; el total (6) y los datos de CAC/otras regiones no cambian (el script de integración lo excluye). **Validar con Sam** si el total de Chile debe bajar a 4.
