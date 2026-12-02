# Métricas — fuente, alcance y restricciones

## Estadísticas originales (enero–noviembre, fuente: reporte de Claude secciones 4–9 y 13)

| Región | Actividades | Mensajes | Newsletters (sin separar) | Landings/concursos | Forms | Pre-saves | Otros |
|---|---:|---:|---:|---:|---:|---:|---:|
| USL | 265 | 1684 | 132 | 53 | 39 | 18 | 23 |
| México | 262 | 2516 | 99 | 91 | 30 | 10 | 32 |
| CAC | 142 | 717 | 84 | 40 | — | 15 | — |
| 5020 | 60 | 257 | 44 | 2 | 3 | 7 | 4 |
| Chile | 60 | 287 | 47 | — | 2 | 10 | 1 |
| Argentina | 33 | 149 | 2 | 12 | 15 | 4 | — |
| Total regional | 782 | 5610 | 408 | — | — | — | — |

Son cifras reproducidas de los prototipos, no auditoría nueva. CAC desglosa 139 de 142: 3 sin clasificación explícita en reporte. No rellenar por intuición. Chile y CAC necesitan reclasificación de newsletters. Verificar conteos y denominadores antes de lanzamiento. El pico de 794 mensajes de México en mayo requiere revisión, no modificación arbitraria. No añadir LREG al total.

## WebOps — conteos de revisión anterior, pendientes de reproducir

551 actividades Done (2026), 545 con enlace. USL 171, MX 180, CAC 86, 5020 32, CL 46, AR 15, Regional 21. Semanales identificados: USL 27, MX 31, CAC 28, CL 31 (total 117). No sumar a cifras originales ni restar de newsletters sin comprobar universos. El reporte Claude documenta 47 tareas semanales de Chile, no 47 envíos. Tres tareas SML ambiguas, una fechada lunes 29 junio. CAC tiene DOS líneas semanales independientes: Sony Music CAC y Filtr CAC; identificar fechas de inicio, conteo y día de envío por línea. Las cifras originales de newsletters suman 408, no adoptar otra clasificación sin cruce reproducible.

## CAC: cortes recuperados directamente del DOCX de seguimiento

Fuente: `_Follow-up Call – Agenda & Notes _ 2026.docx`, párrafos numerados desde cero en python-docx. Son sesiones de visitante y envíos de formulario, no necesariamente usuarios o contactos únicos. Todos los valores son cortes documentados, no métricas finales auditadas. Ratio = envíos/sesiones; no denominar conversión de usuarios únicos. No sumar campañas superpuestas.

| Campaña | Sesiones | Envíos | Ratio aprox. | Localizador / observación |
|---|---:|---:|---:|---|
| Milo J — Entradas | 19081 | 4477 | 23.5% | párr. 113–116; 27 oct–13 nov, cerrada |
| Milo J — Vinilo | 13712 | 3319 | 24.2% | párr. 644–646; identificada como Milo J cerrada; vincular ID exacto |
| Romeo Santos | 5356 | 1590 | 29.7% | párr. 772–774; cierre previsto 11 ago |
| Kany García — Puerta Abierta Tour | 2060 | 1560 | 75.7% | párr. 1116–1118 |
| Rawayana CR | ≈4990 | ≈1550 | ≈31.1% | párr. 984–987; fuente usa k |
| Mon Laferte — Entradas | 8383 | 1327 | 15.8% | párr. 44–47; 16–29 nov |
| Alejandro Sanz | 10767 | 1116 | 10.4% | párr. 283–285; corte sin errata |
| Alejandro Sanz (otro corte) | 10884* | 1127 | 10.4% | párr. 238–240; *fuente escribe 1,0884; interpretación coincide con HTML, validar |
| Soda Stereo | 5319 | 998 | 18.8% | párr. 241–243 |
| Shakira — campaña de julio | ≈4360 | 321 | ≈7.4% | párr. 938–939, 4.36k; validar ID; no asignar a enero |
| Blind Boxes | 6357 | 117 | 1.8% | párr. 40–43; campaña activa hasta 10 dic, no resultado final |

## Discrepancias y política
- CAC original: 163222 visitas / 20671 registros / 27 landings. 22 pares únicos de tarjetas: 123233 / 14841 (según informe Claude). Diferencia no prueba error del total: puede incluir otras campañas. No publicar cifras agregadas hasta reconciliar. Repeticiones por artista: Milo J, Mon Laferte, Shakira, Jorge Drexler, Ca7riel & Paco, Tyla, Tame Impala. No deduplicar solo por valores: cruzar campaign ID, mercado, periodo, definición.
- Email CAC: en revisión anterior se recuperaron cortes de envíos y aperturas (Carlos Vives, Fin del Mes Kenini, Filtr). Recuperar fuente exacta y distinguir envíos de entregas, aperturas únicas de totales. Daramola / La pelea por el #1 requieren revisión. No importar automáticamente.
- Milo J Perú: 3440 videos mencionados durante recuperación, no usuarios únicos ni resultado final validado. No mostrar sin verificar el pasaje de Weekly CRM Ops y alcance.
- Natanael Cano: tres ciudades y tres versiones de correo documentadas; cantidades generados/distribuidos/redimidos desconocidas. No usar inventario de boletos como resultados. Plataforma de distribución por confirmar (reporte Fansifter, seguimiento menciona AMPscript).
- D1: Fulanito, Víctor Manuelle, Tombochio: conteos opcionales; solo agregados, no extraer datos personales al repo.
- Grammy 5020: original 1 premio vs 3 categorías y n:3; no corregir sin fuente oficial, ni inventar premiaciones. Corregir erratas de texto solo con fuente.
- Regla de publicación: guardar cifras provisionales fuera de UI pública o con estado interno explícito; ocultar métricas no verificadas. Mantener estadísticas originales como referencia interna, no afirmar que fueron reconciliadas. No mostrar métricas de personas de Sony como productividad; conservar reconocimiento colectivo.
