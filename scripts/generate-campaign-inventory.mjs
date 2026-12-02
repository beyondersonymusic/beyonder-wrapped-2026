/**
 * Genera docs/CAMPAIGN_INVENTORY.md a partir de src/data/legacy/*.ts (inventario histórico de la fase 01).
 * La selección pública vigente (fase 03) está en src/data/editorial/registry.ts → docs/editorial/ASSET_STATUS.md.
 * Requiere Node ≥ 22.18 (type stripping nativo para importar .ts).
 * Uso: npm run docs:campaigns
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REGIONS = [
  ['usl', 'US Latin', 'USL'],
  ['mexico', 'México', 'México'],
  ['cac', 'Centroamérica y Caribe', 'CAC'],
  ['records5020', '5020 Records', '5020'],
  ['chile', 'Chile', 'Chile'],
  ['argentina', 'Argentina', 'Argentina'],
];
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'];
const STATUS = {
  published: 'Publicada (confirmada)',
  unverified: 'Sin confirmar',
  'needs-validation': '⚠️ Requiere validación',
  'not-launched': '⛔ No lanzada',
  excluded: '⛔ Excluida (aprobado)',
};
const ND = '_n/d_';
const cell = (v) =>
  v == null || v === '' ? ND : String(v).replace(/\|/g, '\\|').replace(/\n/g, ' ');

// Réplica de selectVisibleCampaigns (src/utils/wrapped.ts) para marcar la selección visible.
function visibleIds(campaigns, shortCode) {
  let cs = campaigns
    .slice()
    .sort(
      (a, b) =>
        a.month - b.month ||
        (b.image ? 1 : 0) - (a.image ? 1 : 0) ||
        (b.metrics ? 1 : 0) - (a.metrics ? 1 : 0),
    );
  if (cs.length > 14 && shortCode !== '5020') {
    let keep = [];
    for (let m = 0; m < 11; m++) keep = keep.concat(cs.filter((c) => c.month === m).slice(0, 2));
    cs = keep.slice(0, 16);
  }
  return new Set(
    cs.filter((c) => c.status !== 'excluded' && c.status !== 'not-launched').map((c) => c.id),
  );
}

let out = `# Inventario de campañas — Beyonder Wrapped 2026

> ⚠️ **Histórico (fase 01).** Desde la fase 03 la selección pública es la curaduría aprobada
> (\`docs/editorial/REGIONAL_CAMPAIGN_SELECTION.md\`), implementada en \`src/data/editorial/registry.ts\` y
> documentada en \`docs/editorial/ASSET_STATUS.md\`. El carrusel "Lo que sacamos al mundo" se retiró: la
> columna **Visible** de este documento describe la regla de la fase 01 y ya no se aplica.
>
> Documento generado con \`npm run docs:campaigns\` a partir de \`src/data/legacy/*.ts\` (interno). Fuente
> original: prototipos HTML (\`references/html/\`) y hoja Excel \`references/Wrapped 2026 - Textos para cambios.xlsx\`.

**Leyenda**

- **Visible**: ✅ aparece en el carrusel "Lo que sacamos al mundo" con la regla original (máx. 2 por mes y 16 en
  total para USL/México/CAC; todas en 5020 y Argentina) tras retirar exclusiones. — = no aparece.
- **Estado**: ${Object.values(STATUS).join(' · ')}. Ninguna campaña tiene todavía publicación confirmada:
  el estado por defecto es "Sin confirmar".
- **Imagen**: ruta en \`public/\`. En 5020 casi todas son portadas de lanzamiento tomadas de Spotify como
  marcador provisional (ver hoja "Imágenes fuera de Asana" del Excel), no capturas reales de la pieza.
- **Plataforma / Descripción**: el prototipo no incluye descripción; se muestra el tipo registrado. ${ND} = no disponible.
- **URL**: enlaces internos (Asana, Canva) se ocultan en la interfaz.

`;

const summary = [];
for (const [file, name, short] of REGIONS) {
  const { campaigns: cs } = await import(
    pathToFileURL(path.join(ROOT, 'src/data/legacy', `${file}.ts`)).href
  );
  const vis = visibleIds(cs, short);
  summary.push(
    `| ${name} | ${cs.length} | ${vis.size} | ${cs.filter((c) => c.image).length} | ${cs.filter((c) => !c.url || !/^https?:/.test(c.url)).length} | ${cs.filter((c) => c.metrics).length} | ${cs.filter((c) => c.status === 'excluded').length} | ${cs.filter((c) => c.status === 'needs-validation').length} |`,
  );
  out += `\n## ${name}\n\n`;
  if (!cs.length) {
    out += `El prototipo de ${name} no incluye campañas. El carrusel no se muestra en la fase 01 (ver AUDIT.md).\n`;
    continue;
  }
  out +=
    '| ID | Mes | Artista | Campaña | Plataforma | Tipo | Imagen | URL | Métricas (visitas / registros) | Estado | Visible | Observaciones |\n' +
    '|---|---|---|---|---|---|---|---|---|---|---|---|\n';
  for (const c of cs) {
    const m = c.metrics
      ? `${c.metrics.visits.toLocaleString('es-MX')} / ${c.metrics.registrations.toLocaleString('es-MX')}`
      : ND;
    out += `| ${c.id} | ${MONTHS[c.month]} 2026 | ${cell(c.artist)} | ${cell(c.title)} | ${cell(c.platform)} | ${cell(c.type)} | ${c.image ? '`' + c.image.replace('/assets/campaigns/', '') + '`' : '❌ falta'} | ${c.url ? cell(c.url) : '❌ falta'} | ${m} | ${STATUS[c.status]} | ${vis.has(c.id) ? '✅' : '—'} | ${cell(c.statusNote ?? '')} |\n`;
  }
}

out += `\n## Resumen\n\n| Región | Campañas | Visibles | Con imagen | Sin URL pública | Con métricas | Excluidas | Requieren validación |\n|---|---|---|---|---|---|---|---|\n${summary.join('\n')}\n`;
out += `\n## Recursos faltantes (todas las regiones)\n\n- Confirmación del estado de publicación de cada campaña (ninguna está confirmada).\n- Capturas reales para las tarjetas de 5020 (hoy usan portadas de lanzamiento de Spotify como marcador).\n- URLs públicas de 55 de 58 piezas de 5020 (newsletters y pre-saves sin enlace en los datos).\n- Descripciones de campaña (los prototipos solo incluyen título).\n- Campañas de Chile (el prototipo no tiene ninguna; el Excel "Cruce campañas" registra 10 pre-saves, 2 formularios y 43 NL semanales).\n`;

fs.writeFileSync(path.join(ROOT, 'docs', 'CAMPAIGN_INVENTORY.md'), out);
console.log('✔ docs/CAMPAIGN_INVENTORY.md');
