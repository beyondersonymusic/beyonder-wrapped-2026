# Prompt 03 — Regional Content & Beyond Borders Implementation

La Fase 01 está terminada según tu reporte. Tenemos aprobada la curaduría de las seis regiones y Beyond Borders. Implementa la fase editorial usando los ocho documentos Markdown adjuntos como fuente de verdad. Prioriza rapidez, estabilidad y precisión. No reinicies el proyecto.

## 1. Preparación
- Lee CLAUDE.md, docs/PROGRESS.md, docs/AUDIT.md y revisa la estructura actual. Copia estos ocho documentos a docs/editorial/ (o usa la ubicación existente), fuera de public y dist. No copiar todo el inventario privado al bundle. El inventario histórico es referencia, no lista de importación. Si hay discrepancias, EDITORIAL_DECISIONS y REGIONAL_CAMPAIGN_SELECTION prevalecen.
- Audita los recursos existentes (93 extraídos según Fase 01), los HTML de references y los datos tipados regionales; mapea previews reales sin duplicación. No borrar los originales ni extraer credenciales.
- Comprueba si se aplicó Prompt 02 del reproductor: covers, links Spotify, posición y volumen visible. No inventes URLs; si falta la instrucción original, reporta el pendiente.

## 2. Contenido regional
- Actualiza datos por región, no dupliques componentes. Respeta exactamente las 67 selecciones aprobadas (9/10/12/11/11/14), contando agrupaciones como selecciones, no como tarjetas obligatorias. No recuperar excluidas. Implementa `Our Greatest Hits` como título recomendado si encaja con el diseño; conserva identidad original y navegación. No imponer una distribución mensual.
- Usa textos de EDITORIAL_CONTENT.md, ajustando tiempos verbales al estado verificado. Mantén enlaces, periodos y fuentes en inventario interno. Agrupa Argentina global campaigns, 5020 email journeys y Chile talento local; dar prioridad a BOM, Nicki Nicole, constancia Chile y SomosFiltr. No publicar campañas sin confirmación de lanzamiento. Las elegibles pero sin URL activa pueden mostrarse como recap archivado con CTA ausente.
- Implementa esquema tipado que permita ID estable, región, tipo (landing/email/journey/web/CRM), periodo, título, descripción, asset, enlace opcional, estado de publicación, métricas opcionales y elegibilidad. No incluir estados internos sensibles o fuentes privadas en UI pública. Las entradas pendientes pueden quedar en configuración editorial interna, excluidas del render público. Usa un componente reutilizable con variantes de presentación, no 67 componentes.
- CAC: incluir SomosFiltr con Shows, Moods, Photo Dump y reportes anonimizados si hay evidencia; no presentar Merch/Community como lanzados. Reconocer las DOS líneas semanales Sony Music CAC y Filtr CAC, diferenciadas de Campaign Newsletters. Sistema geolocalizado como logro transversal. Chile: bloque destacado de colaboración semanal, sin afirmar 47 envíos. No forzar métricas por campaña.

## 3. Métricas y validación
- Revisa METRICS_INVENTORY.md. No sumar recuentos de distintas fuentes ni ajustar números a ojo. Si existen archivos fuente en references, cruza por ID/URL, fecha, tipo y región. Genera informe de reconciliación con diferencias y definición de unidad. Si no existen, deja pendientes explícitos.
- Mantén el diseño de gráficas y estadísticas pero oculta cifras disputadas en la versión pública, especialmente totales CAC y Grammy 5020. Si una cifra original no está reconciliada, no etiquetarla como auditada. Separa weekly newsletters vs campaign newsletters únicamente con conteos fiables; mientras tanto puede mostrarse total documentado con contexto y reconocimiento cualitativo de las líneas. No fabricar divisiones ni números.
- Quita porcentajes personales de colaboradores y reemplaza por reconocimiento colectivo sin alterar las cifras de colaboración verificables.

## 4. Beyond Borders
- Implementa el catálogo de BEYOND_BORDERS.md en componente compartido. Filtra por región activa e inclusión elegible. Máximos sin Paloma: 6/8/9/9/10/9 para USL/MX/CAC/5020/Chile/Argentina; pueden disminuir si hay candidatos pendientes. No activar Viste a Paloma sin publicación confirmada.
- Reutiliza assets de campañas; añade Perú y Colombia solo si hay recurso auténtico. No confundir Milo J UGC con concursos CAC. BORONDO: solo colaboración documentada, no autoría total. BOM: no revelar contraseña ni colaboración no autorizada.
- Intro animada SVG/CSS/Motion, grid desktop, layout accesible mobile; evita WebGL/map libraries. Incluye etiqueta regional, preview, copy y capacidad. CTA solo a URL pública verificada. Modal opcional y accesible. Cierre: ¿Qué crearemos juntos en 2027?

## 5. Recursos y QA editorial
- MISSING_ASSETS.md es checklist, no autorización para inventar imágenes o enlaces. Recupera primero los recursos locales; valida enlaces candidatos, evita links internos, previews de staging y correos con datos personales. Si no tienes acceso a Asana/Fansifter/Cloudflare, deja un pendiente concreto con ID, recurso y motivo. No hagas consultas a producción con credenciales desconocidas ni acciones de escritura.
- Entrega un inventario `docs/editorial/ASSET_STATUS.md` con ruta local real, estado, origen y URL comprobada (fecha y resultado). Usa placeholder neutral solo para revisión local y no lo presentes como captura. Reporta qué entradas se ocultan por publicación no confirmada. No bloquees toda la fase por un recurso faltante.
- Achievement Cards: lee ACHIEVEMENT_CARDS.md. Mantén el slot preparado; implementa solo la estructura reutilizable y deja la exportación definitiva para la siguiente fase si faltan diseño/indicadores verificados. No activar regalos incompletos.

## 6. Pruebas y entrega
- Ejecuta npm run typecheck, lint, build, test:e2e y chequeo Prettier con los scripts reales. Actualiza pruebas para 6 rutas, filtrado Beyond Borders, exclusiones, estados vacíos, recursos y enlaces opcionales, mobile, navegación teclado y audio sin regresiones. Comprueba que datos internos no estén en dist. No afirmar pruebas de Safari/Firefox/Android si no las ejecutaste.
- Actualiza docs/PROGRESS.md y AUDIT.md con resultados reales, cambios y pendientes. Entrega resumen por región con número seleccionado, número visible, motivos de ocultación, previews recuperados/faltantes, cifras verificadas y bloqueos; detalla las pruebas ejecutadas y archivos modificados.
- No hagas push, commits ni despliegues públicos. Mantén noindex. No alteres MP3, rutas ni arquitectura salvo necesidad comprobada. No introduzcas nuevas dependencias innecesarias.

Implementa directamente los cambios que estén suficientemente respaldados. Si algo no puede validarse, conserva el registro interno y reporta el pendiente en lugar de inventar información o detener todo el desarrollo.
