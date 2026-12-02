# Regional Achievement Cards — especificación editorial

Regalo principal de cada Wrapped (mayor protagonismo visual); los stickers de WhatsApp se mantienen como regalo secundario, después de la tarjeta. Una tarjeta descargable por región con logos autorizados, año, nombre regional, indicadores agregados y agradecimiento. Propuesta técnica: PNG 1080×1350 (principal) y 1080×1920 (story), dimensiones sugeridas no aprobadas expresamente. Usar recursos locales y renderer común; no hacer seis implementaciones. Evitar datos personales, fuentes externas durante exportación y canvas contaminado por CORS. Asegurar legibilidad, contrastes, fallback de descarga en iOS y estados de carga/error. No usar métricas no verificadas.

| Región | Indicadores candidatos (fuente original; validar antes de publicación) | Título |
|---|---|---|
| USL | 265 actividades; 53 landings; 39 formularios; 1684 mensajes; newsletters separados pendientes | Más allá de una landing. |
| México | 262 actividades; 91 landings; 30 formularios; 2516 mensajes; newsletters separados pendientes | Grandes ideas, grandes comunidades. |
| CAC | 142 actividades; 40 landings; 717 mensajes; sesiones/registros pendientes; Sony CAC weekly y Filtr weekly por separado | Una región. Grandes experiencias. |
| 5020 | 60 actividades; 44 newsletters; 7 pre-saves; 257 mensajes | Cada lanzamiento, una nueva conexión. |
| Chile | 60 actividades; 10 pre-saves; 287 mensajes; 47 semanas documentadas (validar alcance) | Viernes tras viernes. |
| Argentina | 33 actividades; 15 formularios; 12 landings; 4 pre-saves; 2 newsletters; 149 mensajes | Nuevas formas de vivir la música. |

Texto de cierre común: Gracias por seguir creando con nosotros. Nos vemos en 2027.

Preferir 4–6 indicadores verificables. Si no hay suficientes, usar hitos cualitativos sin números (p. ej. dos líneas editoriales CAC, talento local Chile). No usar ceros como placeholders ni claims de resultados no validados. No publicar hasta que los assets y datos estén aprobados. Implementar en una fase posterior si todavía no hay datos suficientes.

## Implementación (fase 05, 2 dic 2026)

- Renderer común en Canvas (`src/components/wrapped/achievement/renderAchievementCard.ts`) con fuentes y logos locales; logos recoloreados en blanco por composición (compatible con Safari). PNG 1080×1350 («Descargar reconocimiento») y 1080×1920 («Descargar para Stories»). En móviles táctiles con Web Share de archivos se ofrece compartir; si no, descarga directa.
- Configuración por región en `src/data/achievements.ts`: narrativa aprobada + 5 logros. **Ninguna cifra original sin auditar** (actividades, mensajes, landings…): se sustituyeron por logros cualitativos documentados y por el número de proyectos publicados en Our Greatest Hits y los seleccionados para Beyond Borders (verificables en el registro editorial).
- Se muestra antes de los stickers de WhatsApp (regalo secundario), con preview y mayor protagonismo visual.

## Actualización fase 06

- Cada tarjeta muestra **3 logros** cualitativos y un **grid de 4 métricas destacadas** (número grande + etiqueta breve), en 1080×1350 y 1080×1920, en español e inglés.
- Las métricas salen de las estadísticas públicas ya mostradas en el Wrapped (actividades, landings y concursos, formularios, pre-saves, newsletters, mensajes). No se usan cifras controvertidas (totales de landings de CAC, pico de mensajes de México), métricas individuales ni Beyond Borders como logro cuantitativo.
- Métricas por región: USL (actividades, landings, formularios, mensajes) · México (actividades, landings, formularios, pre-saves) · CAC (actividades, landings, pre-saves, mensajes) · 5020 (actividades, newsletters, pre-saves, mensajes) · Chile (actividades, pre-saves, mensajes, formularios) · Argentina (actividades, formularios, landings, pre-saves).
- El círculo central del disco de Beyonder es blanco (b negra, punto rosa). Los elementos decorativos solo ocupan las esquinas y no se superponen al contenido.

## Actualización fase 08 (2 dic 2026)

- Las métricas leen las categorías de actividad de Sam: «landings y concursos» = `Landing / concurso`, «formularios» =
  `Formulario / registro`, «pre-saves» = `Pre-save` y «newsletters» = `Newsletter de campaña` + `NL semanal`. Con
  las estadísticas nuevas USL muestra 393 actividades · 61 landings · 49 formularios · 1,684 mensajes; las cifras salen
  de los mismos datos que las diapositivas (una sola fuente: `src/data/regions/*.ts`).
- **LREG** tiene su propia tarjeta («Seis regiones, una oficina.»): 3 logros cualitativos (trabajo conjunto con las seis
  regiones, lanzamientos globales adaptados a cada mercado, colaboración regional: WhatsApp, Bandsintown y Airtable) y
  4 métricas (actividades 1,031 · mensajes 5,610 · newsletters 576 · landings y concursos 189). Archivo:
  `beyonder-wrapped-2026-lreg-reconocimiento.png` (1080×1350) y `…-stories.png` (1080×1920).
- Los reconocimientos individuales personalizados (The People Behind the Music) no cambian; LREG no tiene.
