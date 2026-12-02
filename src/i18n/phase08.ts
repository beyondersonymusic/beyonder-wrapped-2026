/**
 * Cadenas nuevas de la fase 08 (integración de Sam: lanzamientos globales, LREG, categorías de
 * actividad y carruseles). Se mezclan en dictionary.ts. Toda cadena nueva de UI va en ES y EN.
 */
export const ES08 = {
  // LREG como región enrutada
  'region.lreg.name': 'Oficina Regional',
  'region.lreg.label': 'Oficina Regional (LREG)',
  'region.lreg.title': 'Oficina Regional (LREG)',

  // Categorías de actividad (D.types de Sam)
  'act.Newsletter de campaña': 'Newsletter de campaña',
  'act.NL semanal': 'Newsletter semanal',
  'act.Landing / concurso': 'Landing / concurso',
  'act.Formulario / registro': 'Formulario / registro',
  'act.Web / alta / admin': 'Web / alta / admin',
  'act.Copy campaign / localización (SMF)': 'Copy campaign / localización (SMF)',

  // Totales
  'totals.titleRegion': 'Actividades de {label} en 2026',
  'totals.lead': '{n} actividades entregadas, por artista, por tipo y por plataforma 🚀',
  'totals.reported':
    'Cifras reportadas por el equipo regional (no recalculadas a partir de esta selección).',
  'totals.asana': 'Detrás hay {n} tareas de Asana: son un conteo distinto al de actividades.',

  // Lanzamientos globales
  'sec.global': 'Lanzamientos globales',
  'gl.kick': 'Lanzamientos globales',
  'gl.title': 'Del mundo a {region} 🌍',
  'gl.titleAll': 'Del mundo a cada región 🌍',
  'gl.lead': '{n} actividades de lanzamientos globales · {a} artistas con landing',
  'gl.explain':
    'Un lanzamiento global es una campaña internacional de un artista que cada región adapta a su mercado. Cada tarjeta muestra el total de actividades del artista y los países participantes.',
  'gl.explainAll':
    'Un lanzamiento global es una campaña internacional de un artista que cada región adapta a su mercado. Cada tarjeta muestra el total de actividades del artista y los países participantes.',
  'gl.hereOne': '{n} actividad en {region}',
  'gl.hereMany': '{n} actividades en {region}',
  'gl.total': 'Total del artista en todos los mercados: {n}',
  'gl.totalAll': '{n} actividades en total',
  'gl.regionsLabel': 'Por región',
  'gl.countriesLabel': 'Países',
  'gl.badge': '🌍 Global',
  'gl.cta.local': 'Ver campaña ↗',
  'gl.cta.shared': 'Ver experiencia compartida ↗',
  'gl.cta.other': 'Ver versión de {where} ↗',
  'gl.otherNote': 'Este enlace corresponde a la versión de {where}, no a la campaña local.',
  'gl.shot': 'Landing de {artist}',
  'gl.carousel': 'Artistas de lanzamientos globales',
  'gl.byRegion': 'Actividades de lanzamientos globales por región',
  'gl.byCountry': 'Por país o región',
  'gl.countriesAria': 'Países y mercados participantes',

  // Oficina Regional (LREG)
  'lreg.tasksLead':
    'Esto es lo que hicieron las seis regiones y Beyonder en 2026. Lo vemos de lo general a lo particular: primero cada región, luego los lanzamientos globales y al final lo que armamos juntos.',
  'lreg.regionsKick': 'Seis regiones, un solo ritmo',
  'lreg.regionsTitle': 'El año de cada región 🌎',
  'lreg.regionTasks': 'actividades',
  'lreg.regionCta': 'Ver',
  'lreg.regionsAria': 'Wrapped de cada región',
  'lreg.snapKick': 'Snapshot por región',
  'lreg.snapTitle': 'Lo que se entregó en cada región 📊',
  'lreg.snapGlobals': '🌍 {n} de lanzamientos globales',
  'lreg.totalsKick': 'Las seis regiones, sumadas',
  'lreg.totalsTitle': 'Las actividades, de cerca 🔎',
  'lreg.campKick': 'Lo mejor del año',
  'lreg.campTitle': 'Lo que sacamos al mundo 📱',
  'lreg.campLead':
    'Una selección de landings, formularios y pre-saves de las seis regiones, con su link.',
  'lreg.campCarousel': 'Campañas de las seis regiones',
  'lreg.campView': 'Ver campaña ↗',
  'lreg.collabKick': 'Estrategia · Oficina regional · Beyonder',
  'lreg.collabTitle': 'Lo que armamos juntos ✨',
  'lreg.collabAria': 'Proyectos de colaboración regional',
  'lreg.collabClose': 'Un año de ideas, juntos 💛',
  'lreg.c1.t': 'MVP de WhatsApp',
  'lreg.c1.d': 'Conversaciones directas con los fans',
  'lreg.c1.w': 'Ene – Mar',
  'lreg.c2.t': 'Bandsintown',
  'lreg.c2.d': 'Fechas de tour y widget en los sitios de los artistas',
  'lreg.c2.w': 'Ene – Abr',
  'lreg.c3.t': 'Regional Achievements',
  'lreg.c3.d': 'Dos ediciones para celebrar a toda la región',
  'lreg.c3.w': 'Abr y Jun',
  'lreg.c4.t': 'Digital Brands y Made in Latino',
  'lreg.c4.d': 'Propuesta de fan engagement para las marcas digitales',
  'lreg.c4.w': 'Abr – Jun',
  'lreg.c5.t': 'Resultados de la encuesta',
  'lreg.c5.d': 'Lo que dijeron los mercados, convertido en siguientes pasos',
  'lreg.c5.w': 'Ago – Oct',
  'lreg.c6.t': 'MVP en Airtable',
  'lreg.c6.d': 'Marketing digital ordenado en un solo lugar',
  'lreg.c6.w': 'Nov',
  'lreg.closeBody':
    'Seis regiones y {n} actividades después, lo siguiente es convertir lo aprendido en playbooks y objetivos compartidos. Vayamos más allá en 2027.',
  'lreg.partner': 'Equipos de las regiones',

  // Carruseles
  'bb.carousel': 'Proyectos de otras regiones',
  'xr.eyebrow': 'Beyond Borders',
  'xr.title': 'DESCUBRE OTROS WRAPPED',
  'xr.desc':
    'La música nos conecta más allá de las fronteras. Descubre lo que construimos en otras regiones durante 2026.',
  'xr.carousel': 'Otros Wrapped regionales',
  'carousel.hint': 'Desliza o usa los botones',
} as const;

export const EN08: Record<keyof typeof ES08, string> = {
  'region.lreg.name': 'Regional Office',
  'region.lreg.label': 'Regional Office (LREG)',
  'region.lreg.title': 'Regional Office (LREG)',

  'act.Newsletter de campaña': 'Campaign newsletter',
  'act.NL semanal': 'Weekly newsletter',
  'act.Landing / concurso': 'Landing / contest',
  'act.Formulario / registro': 'Form / sign-up',
  'act.Web / alta / admin': 'Web / set-up / admin',
  'act.Copy campaign / localización (SMF)': 'Copy campaign / localization (SMF)',

  'totals.titleRegion': '{label} activities in 2026',
  'totals.lead': '{n} activities delivered, by artist, by type and by platform 🚀',
  'totals.reported':
    'Figures reported by the regional team (not recalculated from this selection).',
  'totals.asana': 'Behind them are {n} Asana tasks: a different count from activities.',

  'sec.global': 'Global launches',
  'gl.kick': 'Global launches',
  'gl.title': 'From the world to {region} 🌍',
  'gl.titleAll': 'From the world to every region 🌍',
  'gl.lead': '{n} global-launch activities · {a} artists with a landing',
  'gl.explain':
    'A global release is an international artist campaign that each region adapts to its market. Each card shows the artist’s total activities and the participating countries.',
  'gl.explainAll':
    'A global release is an international artist campaign that each region adapts to its market. Each card shows the artist’s total activities and the participating countries.',
  'gl.hereOne': '{n} activity in {region}',
  'gl.hereMany': '{n} activities in {region}',
  'gl.total': 'Artist total across all markets: {n}',
  'gl.totalAll': '{n} activities in total',
  'gl.regionsLabel': 'By region',
  'gl.countriesLabel': 'Countries',
  'gl.badge': '🌍 Global',
  'gl.cta.local': 'View campaign ↗',
  'gl.cta.shared': 'View shared experience ↗',
  'gl.cta.other': 'View the {where} version ↗',
  'gl.otherNote': 'This link is the {where} version, not the local campaign.',
  'gl.shot': 'Landing for {artist}',
  'gl.carousel': 'Global launch artists',
  'gl.byRegion': 'Global-launch activities by region',
  'gl.byCountry': 'By country or region',
  'gl.countriesAria': 'Participating countries and markets',

  'lreg.tasksLead':
    'This is what the six regions and Beyonder did in 2026. We go from the general to the particular: first each region, then the global launches and finally what we built together.',
  'lreg.regionsKick': 'Six regions, one rhythm',
  'lreg.regionsTitle': 'Each region’s year 🌎',
  'lreg.regionTasks': 'activities',
  'lreg.regionCta': 'View',
  'lreg.regionsAria': 'Each region’s Wrapped',
  'lreg.snapKick': 'Snapshot by region',
  'lreg.snapTitle': 'What was delivered in each region 📊',
  'lreg.snapGlobals': '🌍 {n} global launches',
  'lreg.totalsKick': 'The six regions, added up',
  'lreg.totalsTitle': 'The activities, up close 🔎',
  'lreg.campKick': 'Best of the year',
  'lreg.campTitle': 'What we put out into the world 📱',
  'lreg.campLead':
    'A selection of landings, forms and pre-saves from the six regions, with their link.',
  'lreg.campCarousel': 'Campaigns from the six regions',
  'lreg.campView': 'View campaign ↗',
  'lreg.collabKick': 'Strategy · Regional office · Beyonder',
  'lreg.collabTitle': 'What we built together ✨',
  'lreg.collabAria': 'Regional collaboration projects',
  'lreg.collabClose': 'A year of ideas, together 💛',
  'lreg.c1.t': 'WhatsApp MVP',
  'lreg.c1.d': 'Direct conversations with fans',
  'lreg.c1.w': 'Jan – Mar',
  'lreg.c2.t': 'Bandsintown',
  'lreg.c2.d': 'Tour dates and a widget on the artists’ sites',
  'lreg.c2.w': 'Jan – Apr',
  'lreg.c3.t': 'Regional Achievements',
  'lreg.c3.d': 'Two editions to celebrate the whole region',
  'lreg.c3.w': 'Apr & Jun',
  'lreg.c4.t': 'Digital Brands and Made in Latino',
  'lreg.c4.d': 'A fan engagement proposal for the digital brands',
  'lreg.c4.w': 'Apr – Jun',
  'lreg.c5.t': 'Survey results',
  'lreg.c5.d': 'What the markets said, turned into next steps',
  'lreg.c5.w': 'Aug – Oct',
  'lreg.c6.t': 'Airtable MVP',
  'lreg.c6.d': 'Digital marketing organized in one place',
  'lreg.c6.w': 'Nov',
  'lreg.closeBody':
    'Six regions and {n} activities later, the next step is turning what we learned into shared playbooks and goals. Let’s go further in 2027.',
  'lreg.partner': 'Regional teams',

  'bb.carousel': 'Projects from other regions',
  'xr.eyebrow': 'Beyond Borders',
  'xr.title': 'DISCOVER OTHER WRAPPED EXPERIENCES',
  'xr.desc':
    'Music connects us beyond borders. Discover what we created across other regions in 2026.',
  'xr.carousel': 'Other regional Wrapped experiences',
  'carousel.hint': 'Swipe or use the buttons',
};

/** Países y mercados de los lanzamientos globales (los nombres desconocidos se muestran tal cual). */
export const COUNTRY_EN: Record<string, string> = {
  México: 'Mexico',
  'Centroamérica y Caribe': 'Central America & Caribbean',
  Brasil: 'Brazil',
  Perú: 'Peru',
  Panamá: 'Panama',
  'República Dominicana': 'Dominican Republic',
};
