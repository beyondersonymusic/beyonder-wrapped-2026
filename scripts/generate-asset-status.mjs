/**
 * Genera docs/editorial/ASSET_STATUS.md a partir del registro editorial interno.
 * Uso: npm run docs:assets  (Node ≥ 22.18: importa .ts con type stripping)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const { REGION_EDITORIAL, BEYOND_BORDERS } = await imp('src/data/editorial/registry.ts');
const { isEntryVisible, isBeyondBordersVisible, isPublishable, toPublicRegion } = await imp(
  'src/data/editorial/publish.ts',
);
const { beyondBordersFor } = await imp('src/utils/editorial.ts');
const { toPublicBeyondBorders } = await imp('src/data/editorial/publish.ts');
const { REGIONS } = await imp('src/data/regions.ts').catch(() => ({ REGIONS: null }));

const NAMES = {
  usl: 'US Latin',
  mexico: 'México',
  cac: 'Centroamérica y Caribe',
  records5020: '5020 Records',
  chile: 'Chile',
  argentina: 'Argentina',
};
const EVID = {
  'source-confirmed': 'Confirmada por la fuente',
  'live-url': 'URL pública verificada',
  delivered: 'Entrega confirmada (WebOps)',
  unconfirmed: 'Sin confirmar',
  conditional: 'Condicional',
};
const cell = (v) =>
  v == null || v === '' ? '—' : String(v).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const exists = (p) => p && fs.existsSync(path.join(ROOT, 'public', p));
const imgCell = (e) => {
  if (!e.image) return '❌ falta';
  const ok = exists(e.image) ? '' : ' ⚠️ NO EXISTE';
  const src =
    e.imageSource === 'prototype-capture'
      ? 'captura del prototipo'
      : 'captura de la landing pública (2 dic 2026)';
  return `\`${e.image.replace('/assets/', 'public/assets/')}\`${ok} — ${src}`;
};
const linkCell = (e) => {
  if (!e.url) return '❌ sin URL';
  const chk = e.linkCheck
    ? `${e.linkCheck.status} «${e.linkCheck.pageTitle}» (${e.linkCheck.date})`
    : 'sin comprobar';
  const cta =
    e.url && e.linkCheck?.status === 200 && e.showLink !== false ? 'CTA visible' : 'CTA oculto';
  return `${e.url} — ${chk} — ${cta}`;
};

let out = `# Estado de recursos — Fase 03

> Generado con \`npm run docs:assets\` desde \`src/data/editorial/registry.ts\` (interno). No editar a mano.
> Fecha de comprobación de enlaces: 2 de diciembre de 2026 (HTTP 200 y \`<title>\` de la campaña; los
> formularios de SMF requieren completar la cola Queue-it con cookies).

**Regla de visibilidad (fase 04):** se publica lo que tiene evidencia de publicación (fuente o URL pública verificada)
o entrega confirmada en WebOps («Entrega confirmada»: se presenta como trabajo desarrollado, sin afirmar envío ni
publicación). Shopify CRM sigue condicionado a su publicación. Los CTA solo se muestran con URL verificada.

**Previews:** «captura de la landing pública» = captura móvil (390×693 → 480 px, WebP) tomada el 2 dic 2026 con
\`scripts/capture-previews.mjs\` y revisada a mano (sin datos personales, códigos ni contraseñas). «Captura del
prototipo» = imagen reutilizada de los HTML originales (93 recursos de la fase 01). Sin preview real → tarjeta
tipográfica (no simula una captura).

`;

const summary = [];
const hiddenAll = [];
for (const [id, region] of Object.entries(REGION_EDITORIAL)) {
  const entries = region.entries;
  const visible = entries.filter(isEntryVisible);
  const pub = toPublicRegion(region);
  const sel = (list) => list.reduce((n, e) => n + (e.selectionCount ?? 1), 0);
  summary.push(
    `| ${NAMES[id]} | ${sel(entries)} | ${sel(visible)} | ${pub.highlights.length} | ${visible.filter((e) => e.image).length} | ${visible.filter((e) => !e.image).length} | ${pub.highlights.filter((h) => h.link).length} |`,
  );
  out += `\n## ${NAMES[id]}\n\n| ID | Refs | Proyecto | Estado fuente | Evidencia | Público | Preview | Enlace | Pendiente / nota |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const e of entries) {
    const vis = isEntryVisible(e);
    if (!vis)
      hiddenAll.push(
        `- **${NAMES[id]}** · ${e.artist ? e.artist + ' — ' : ''}${e.title} (${e.refs.join(', ')}): ${e.notes ?? e.sourceStatus}`,
      );
    const members = e.members
      ? '<br>Miembros: ' +
        e.members
          .map(
            (m) =>
              `${m.artist} (${m.refs.join(',')}: ${isPublishable(m.evidence) ? 'publicado' : 'oculto'})`,
          )
          .join('; ')
      : '';
    out += `| ${e.id} | ${e.refs.join(', ')} | ${cell((e.artist ? e.artist + ' — ' : '') + e.title)}${members} | ${cell(e.sourceStatus)} | ${EVID[e.evidence]} | ${vis ? '✅' : '⛔ oculto'} | ${imgCell(e)} | ${linkCell(e)} | ${cell(e.notes)} |\n`;
  }
  if (region.blocks?.length) {
    out += `\nBloques transversales publicados: ${region.blocks.map((b) => `«${b.title}»`).join(', ')} (cualitativos, sin cifras).\n`;
  }
}

out += `\n## Resumen por región\n\n| Región | Seleccionadas | Publicadas | Tarjetas | Con preview real | Tipográficas | Con CTA |\n|---|---|---|---|---|---|---|\n${summary.join('\n')}\n`;
out += `\n«Seleccionadas» cuenta selecciones editoriales (una agrupación = una selección). «Tarjetas» = tarjetas renderizadas.\n`;

out += `\n## Beyond Borders\n\n| ID | Proyecto | Origen | Excluir en | Evidencia | Público | Preview | Enlace | Bloqueo / nota |\n|---|---|---|---|---|---|---|---|---|\n`;
for (const e of BEYOND_BORDERS) {
  out += `| ${e.id} | ${cell((e.artist ? e.artist + ' — ' : '') + e.title)} | ${cell(e.originLabel)} | ${e.excludeIn.join(', ') || 'ninguna'} | ${EVID[e.evidence]} | ${isBeyondBordersVisible(e) ? '✅' : '⛔ oculto'} | ${imgCell(e)} | ${linkCell(e)} | ${cell([e.blockedReason, e.notes].filter(Boolean).join(' '))} |\n`;
}
const pubBB = toPublicBeyondBorders(BEYOND_BORDERS);
out += `\nProyectos visibles por región (sin los de la propia región): ${Object.keys(NAMES)
  .map((r) => `${NAMES[r]} ${beyondBordersFor(pubBB, r).length}`)
  .join(
    ' · ',
  )}. Máximos de BEYOND_BORDERS.md: 6/8/9/9/10/9 (alcanzados: Morphy's Club entra como excepción autorizada).\n`;

out += `\n## Entradas ocultas\n\n${hiddenAll.join('\n')}\n`;

out += `\n## Reproductor (Prompt 02) — verificación\n\n`;
if (REGIONS) {
  out += `| Región | Portada local | Existe | Spotify |\n|---|---|---|---|\n`;
  for (const r of REGIONS) {
    out += `| ${r.name} | \`${cell(r.audio.cover)}\` | ${exists(r.audio.cover) ? '✅' : '❌'} | ${cell(r.audio.spotifyUrl)} |\n`;
  }
} else
  out +=
    'No se pudo cargar src/data/regions.ts desde Node (importa módulos virtuales); ver docs/PROGRESS.md.\n';

out += `\n## Recursos especiales pendientes (MISSING_ASSETS.md)\n
- CAC: capturas de las dos newsletters semanales (Sony Music CAC y Filtr CAC), de Shows/Moods/Photo Dump y del correo Photo Dump. Hoy se usan los logos existentes de Sony Music y Filtr y la captura de somosfiltr.com/cr.
- Chile: mosaico de cabeceras reales del newsletter semanal (6–8 meses) y previews de pre-saves locales.
- 5020: capturas de correos y secuencias (no portadas de Spotify), fechas de envío para desbloquear los 9 journeys ocultos y URL pública de la tienda Shopify.
- Natanael Cano: correo con código ficticio. Tombochio, Becky G, Fulanito, Víctor Manuelle, Shakira FC: capturas adicionales de la mecánica (opcional).
- Milo J — La Vida Era Más Corta Tour: captura real desde Perú y URL/captura de la adaptación Colombia.
- Argentina: capturas desde Argentina de Harry Styles, Zara Larsson, Leon Bridges y Jamiroquai (las heredadas muestran bloqueo geográfico); captura del formulario de Nicki Nicole; autorización de difusión de BOM fuera de Argentina.
- Perú: \`public/assets/campaigns/other-regions/peru/pedro-suarez-vertiz-30.webp\`, tarjeta, story, URL y confirmación de lanzamiento.
- Morphy's Club (Paloma Morphy, incl. Viste a Paloma): excepción autorizada, se muestra como «En desarrollo» sin captura ni CTA; falta lanzamiento confirmado, URL pública y captura para activar el enlace.
- Pedro Suárez-Vértiz — 30 años de Póntelo en la Lengua: incorporado sin recursos gráficos ni URL; faltan captura, tarjeta/story, URL pública y confirmación de lanzamiento.
`;

out += `
## Latin Grammy — enlaces de Spotify (verificados el 2 dic 2026 con oEmbed)

| Artista | Obra premiada | Enlace | Título devuelto por Spotify |
|---|---|---|---|
| Milo J | Álbum: La Vida Era Más Corta | https://open.spotify.com/album/0sQR1p7NyAUqMPmWdZ6UBd | La Vida Era Más Corta |
| Carlos Vives | Álbum: El Último Disco Vol. 1 | https://open.spotify.com/album/5AxmSsnsKHfxZeTU2n1vOk | El Último Disco Vol. 1 |
| Fonseca | Álbum: Antes Que El Tiempo Se Vaya | https://open.spotify.com/album/6nlTW8Ja8rG55vBZ8tWF4p | Antes Que El Tiempo Se Vaya |
| Edén Muñoz | Álbum: Piedras A La Luna | https://open.spotify.com/album/31p2i3SWxfOaoI70jPMfNI | Piedras a la Luna |
| J Noa & Trooko | Sencillo: «Antisistema» | https://open.spotify.com/album/5EZgOVl4ZDzNOc10oJwXnA | ANTISISTEMA |
| CA7RIEL & Paco Amoroso | «Beto’s Horns – Fred Remix» (+ «Hasta Jesús Tuvo Un Mal Día», sin enlace) | https://open.spotify.com/track/53rDh4kB1LJyLgnxm8K6Np | Beto’s Horns - fred remix |

CA7RIEL & Paco Amoroso: 3 premios (Interpretación Electrónica, Canción Pop/Rock y Video Musical de Formato Largo). Pop/Rock y Formato Largo figuran en la lista de ganadores de Variety; Electrónica, en un medio en español (única fuente): validar con la lista oficial de la Academia.
`;

fs.writeFileSync(path.join(ROOT, 'docs/editorial/ASSET_STATUS.md'), out);
console.log('✔ docs/editorial/ASSET_STATUS.md');
