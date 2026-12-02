# Beyond Borders — catálogo aprobado

**La creatividad no tiene fronteras.**

Durante 2026, construimos experiencias junto a diferentes equipos de Sony Music, conectando artistas, tecnología y comunidades de fans alrededor del mundo. Descubre algunos de los proyectos que nos llevaron más allá de las fronteras y las posibilidades de lo que podemos crear juntos.

| ID regional / referencia | Proyecto | Región | Excluir en | Capacidad | Copy / oportunidad |
|---|---|---|---|---|---|
| CAC-041/045/046 | SomosFiltr | CAC | cac | Digital Ecosystem | Una plataforma musical en evolución: Shows, Photo Dump, Moods y CRM. |
| 5020-023/024 | Beéle — BORONDO World | 5020 | 5020 | Digital Ecosystem | Un universo musical más allá del álbum. Presentar colaboración web y correos, no autoría completa sin prueba. |
| MX-064 | Natanael Cano — Preventa con códigos únicos | México | mexico | CRM Excellence | Formularios y comunicación personalizada para tres ciudades. |
| OT-002 | Pedro Suárez-Vértiz — 30 años de Póntelo en la Lengua | Perú | ninguna | Music Legacy | Tres canciones favoritas de un catálogo de 14, tarjeta y story personalizadas. Mecánica aportada por contexto de desarrollo; confirmar lanzamiento y URL. |
| USL-021 | Shakira FC | US Latin | usl | Fan Experience | Tres experiencias interactivas conectadas: trivia, alineación musical y Soccer Cards. |
| USL-028 / OT-004 | Milo J — La Vida Era Más Corta Tour | USL / Perú / Colombia | usl | Multiregional UGC | Videos de fans y adaptación de una experiencia a diferentes mercados. No confundir con concurso CAC o La Jangada. |
| MX-089 | Tombochio — The Next Star Drop | México | mexico | Co-creation | Los fans diseñan mercancía y la comunidad participa en la votación. |
| USL-043 | Pedro Capó — Crea tu Fulanito | US Latin | usl | Creative Innovation | Cada fan puede personalizar un personaje y crear su propia tarjeta. |
| USL-049 | Víctor Manuelle — La Parranda Es Nuestra | US Latin | usl | Creative Innovation | Rompe el hielo, descubre música y crea una tarjeta navideña. |
| AR-008 | BOM — Landing secreta | Argentina | argentina | Immersive Experience | Acceso mediante contraseña y narrativa audiovisual efímera; confirmar autorización de difusión. |
| MX-093 (relación por confirmar) | Paloma Morphy — Viste a Paloma | México | mexico | Gamification | Personalización de personajes, prendas y accesorios. Inactivo hasta confirmar lanzamiento. |

## Reglas de renderizado
- Un catálogo compartido y datos tipados; reutilizar los assets regionales, sin duplicarlos.
- Filtrar por región y por elegibilidad de publicación. Mantener IDs de referencia, no filtrar por nombre de artista.
- Conteo máximo teórico sin Paloma, si todos los demás son elegibles: USL 6, México 8, CAC 9, 5020 9, Chile 10, Argentina 9. Con Paloma: 7, 8, 10, 10, 11, 10. Los conteos reales pueden ser menores según validaciones.
- Intro diferenciada del carrusel regional, SVG/CSS/Motion, grid desktop y carrusel accesible o tarjetas apiladas en mobile; sin dependencia de mapas/WebGL. El globo es decorativo, no una representación geográfica exacta.
- Etiquetas de región, preview real, título, descripción, capacidad y CTA solo si URL pública verificada. Modal opcional para casos complejos con foco, Escape y scroll controlado.
- Si el proyecto está en la selección pero no se confirmó su publicación, conservarlo en datos internos y no mostrarlo como experiencia publicada.
- No revelar contraseñas, información de fans, códigos reales o colaboraciones confidenciales.
- Cierre: **¿Qué crearemos juntos en 2027?**

## Actualización fase 06 (prevalece sobre el catálogo anterior)

- Título: **PROYECTOS DESTACADOS DE OTRAS REGIONES**. Descripción: «Durante 2026 colaboramos con diferentes equipos de Sony Music en el desarrollo de plataformas digitales, campañas interactivas, soluciones CRM y experiencias para fans. Conoce algunos de nuestros proyectos más destacados.» Cierre sin cambios: ¿Qué crearemos juntos en 2027?
- **Retirado**: Natanael Cano — Preventa (solo de este catálogo).
- **Incorporados**: BOM — Bailar o Morir (excluir en argentina); Pedro Suárez-Vértiz — 30 años de Póntelo en la Lengua (sin recursos ni URL por ahora); Paloma Morphy — Morphy's Club (excluir en mexico; **excepción autorizada**, «En desarrollo», sin CTA; presenta toda la experiencia, no solo Viste a Paloma).
- Máximos por región con el catálogo actual: USL 6, México 8, CAC 9, 5020 9, Chile 10, Argentina 9.
- Diseño: tarjetas con fondo #151426, títulos #ffffff, descripciones #d1d1db, categorías y enlaces en verde lima y artista en rosa, independientes de la sección contenedora.

## Actualización fase 08 (2 dic 2026)

- El grid pasó a **carrusel** (`InfiniteCarousel`, mismo que Latin Grammy y Our Greatest Hits): loop infinito,
  autodesplazamiento, anterior / siguiente / pausa, swipe y arrastre, pausa durante la interacción y
  `prefers-reduced-motion`. El filtrado por región sigue igual (6/8/9/9/10/9).
- Proyectos acordados con Sam, todos presentes: Pedro Suárez-Vértiz — 30 años de Póntelo en la Lengua, Shakira FC, Milo J —
  La Vida Era Más Corta Tour (Perú y Colombia), Pedro Capó — Crea tu Fulanito, Víctor Manuelle — La Parranda Es Nuestra,
  BOM — Bailar o Morir y Paloma Morphy — Morphy's Club («En desarrollo», sin CTA). Natanael Cano no vuelve.
- Capturas reales incorporadas: Pedro Suárez-Vértiz (`pedro-suarez-vertiz-30-anos.jpg`), Milo J (`milo-j-lvemc-tour-colombia.jpg`)
  y Morphy's Club (`morphys-club.jpg`).
