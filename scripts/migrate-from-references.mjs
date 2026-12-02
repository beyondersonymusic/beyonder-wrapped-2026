/**
 * Migración única de los prototipos HTML (Claude Artifacts) a la app React.
 *
 * - Lee references/html/*.html (no los modifica).
 * - Extrae fuentes e imágenes embebidas en base64 a public/assets/, deduplicadas por SHA-256
 *   y con nombres kebab-case sin acentos ni espacios.
 * - Genera src/data/regions/<slug>.ts con los datos regionales tipados.
 * - Escribe un manifiesto en scripts/out/migration-manifest.json para la auditoría.
 *
 * Uso: node scripts/migrate-from-references.mjs
 *
 * Tras la migración inicial, los archivos de src/data/regions/ se editan a mano: volver a ejecutar
 * este script SOBRESCRIBE esos archivos.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (!process.argv.includes('--force')) {
  console.error(
    'Migración histórica (fase 01). Desde la fase 03 los datos regionales están curados a mano y el ' +
      'inventario vive en src/data/legacy/. Ejecutar este script SOBRESCRIBE src/data/regions/*.ts con el ' +
      'formato antiguo. Usa --force solo para rehacer la migración desde cero.',
  );
  process.exit(1);
}
const REF = path.join(ROOT, 'references', 'html');
const PUB = path.join(ROOT, 'public', 'assets');
const DATA = path.join(ROOT, 'src', 'data', 'regions');
const OUT = path.join(ROOT, 'scripts', 'out');

const REGIONS = [
  { file: 'Wrapped USL 2026.html', slug: 'usl', varName: 'usl' },
  { file: 'Wrapped México 2026.html', slug: 'mexico', varName: 'mexico' },
  { file: 'Wrapped CAC 2026.html', slug: 'cac', varName: 'cac' },
  {
    file: 'Wrapped 5020 2026.html',
    slug: 'records-5020',
    varName: 'records5020',
    dataFile: 'records5020',
  },
  { file: 'Wrapped Chile 2026.html', slug: 'chile', varName: 'chile' },
  { file: 'Wrapped Argentina 2026.html', slug: 'argentina', varName: 'argentina' },
];

/** Campañas con exclusión editorial aprobada (no deben aparecer en selecciones visibles). */
const EXCLUSIONS = [
  {
    test: (c) => /summer playlist generator/i.test(c.title),
    reason: 'Shakira — Summer Playlist Generator (exclusión aprobada)',
  },
  { test: (c) => /olivia la flaka/i.test(c.title), reason: 'Olivia La Flaka (exclusión aprobada)' },
  {
    test: (c) =>
      /elvis crespo/i.test(c.artist || '') && /6abdc77c756031e83d5d155d/.test(c.url || ''),
    reason: "Elvis Crespo — PA' BAILAR (exclusión aprobada; misma landing)",
  },
  {
    test: (c) => /fonseca/i.test(c.artist || '') && /c[aá]psula del tiempo/i.test(c.title),
    reason: 'Fonseca — Cápsula del tiempo (exclusión aprobada)',
  },
  {
    test: (c) => /milo j/i.test(c.artist || '') && /mapa/i.test(c.title),
    reason: 'Milo J — Mapa mundial de demanda del tour (exclusión aprobada)',
  },
];

/** Señales de campañas que podrían no haberse lanzado (requieren validación, se conservan). */
const NEEDS_VALIDATION = [
  {
    test: (c) => /propuesta|evaluaci[oó]n t[eé]cnica|primer avance/i.test(c.title),
    reason: 'El título sugiere propuesta, evaluación o avance',
  },
  {
    test: (c) => /asana\.com|canva\.link/i.test(c.url || ''),
    reason: 'El enlace apunta a Asana/Canva, no a una pieza pública',
  },
  {
    test: (c) => c.url && !/^https?:/i.test(c.url),
    reason: 'El campo URL no contiene un enlace válido',
  },
];

const kebab = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' y ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';

const EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'font/woff2': 'woff2',
  'image/svg+xml': 'svg',
};

const written = new Map(); // sha -> public url
const usedNames = new Set();
const manifest = { assets: [], regions: {} };

function saveDataUri(uri, dir, baseName, meta = {}) {
  if (!uri || !uri.startsWith('data:')) return undefined;
  const m = uri.match(/^data:([^;]+);base64,(.*)$/s);
  if (!m) throw new Error('data URI no soportada: ' + uri.slice(0, 40));
  const buf = Buffer.from(m[2], 'base64');
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (written.has(sha)) return written.get(sha);
  const ext = EXT[m[1]] || 'bin';
  let name = `${baseName}.${ext}`;
  for (let i = 2; usedNames.has(`${dir}/${name}`); i++) name = `${baseName}-${i}.${ext}`;
  usedNames.add(`${dir}/${name}`);
  fs.mkdirSync(path.join(PUB, dir), { recursive: true });
  fs.writeFileSync(path.join(PUB, dir, name), buf);
  const url = `/assets/${dir}/${name}`;
  written.set(sha, url);
  manifest.assets.push({ url, bytes: buf.length, mime: m[1], sha256: sha.slice(0, 16), ...meta });
  return url;
}

function evalVars(code) {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code.replace(/\bvar (\w+)=/g, 'this.$1='), ctx);
  return ctx;
}

function extractFonts(html, regionSlug) {
  const re =
    /@font-face\{font-family:'([^']+)';font-style:normal;font-weight:(\d+);font-display:swap;src:url\((data:font\/woff2;base64,[^)]+)\)/g;
  const fonts = [];
  for (const m of html.matchAll(re)) {
    const url = saveDataUri(m[3], 'fonts', `${kebab(m[1])}-${m[2]}`, {
      region: regionSlug,
      kind: 'font',
    });
    fonts.push({ family: m[1], weight: Number(m[2]), url });
  }
  return fonts;
}

const tsString = (v) => JSON.stringify(v, null, 2);

fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

let fontFaces = null;

for (const r of REGIONS) {
  const html = fs.readFileSync(path.join(REF, r.file), 'utf8');
  const lines = html.split('\n');
  const fonts = extractFonts(html, r.slug);
  if (!fontFaces) fontFaces = fonts;

  const v = evalVars(lines[225]);
  const slogoMatch = lines[233].match(/var SLOGO='(data:[^']+)'/);
  const D = v.D;

  // Recursos compartidos (deduplicados por hash entre regiones)
  const shared = {
    catGif: saveDataUri(v.CAT, 'images', 'cat-typing', { kind: 'gif' }),
    pongGif: saveDataUri(v.PONG, 'images', 'ping-pong', { kind: 'gif' }),
    beyonderMark: saveDataUri(v.LOGO, 'branding', 'beyonder-b', { kind: 'logo' }),
    beyonderLogo: saveDataUri(v.LOGOF, 'branding', 'beyonder-logo', { kind: 'logo' }),
  };
  const regionLogo = saveDataUri(
    slogoMatch[1],
    'branding',
    r.slug === 'records-5020' ? 'logo-5020-records' : 'logo-sony-music',
    { region: r.slug, kind: 'logo' },
  );
  const starGif = v.STAR
    ? saveDataUri(v.STAR, 'images', 'stars-team', { region: r.slug, kind: 'gif' })
    : undefined;

  // Latin Grammy
  const winners = (v.GR.w || []).map((w) => ({
    artist: w.a,
    awards: w.n,
    work: w.t,
    categories: w.p,
    image: saveDataUri(w.img, 'artists', `${kebab(w.a)}-latin-grammy`, {
      region: r.slug,
      kind: 'artist',
    }),
  }));
  const presence = (v.GR.p || []).map((p) =>
    typeof p === 'string' ? { artist: p } : { artist: p.a, event: p.e },
  );

  // Campañas
  const campaigns = D.camps.map((c, i) => {
    const excl = EXCLUSIONS.find((e) => e.test(c));
    const val = !excl && NEEDS_VALIDATION.find((e) => e.test(c));
    const image = saveDataUri(c.img, `campaigns/${r.slug}`, kebab(c.artist || c.title), {
      region: r.slug,
      kind: 'campaign',
    });
    const out = {
      id: `${r.slug}-${String(i + 1).padStart(3, '0')}`,
      month: c.m,
      artist: c.artist || '',
      title: c.title,
      ...(c.url ? { url: c.url } : {}),
      ...(c.platform ? { platform: c.platform } : {}),
      ...(c.type ? { type: c.type } : {}),
      ...(c.metrics ? { metrics: { visits: c.metrics.s, registrations: c.metrics.f } } : {}),
      ...(image ? { image } : {}),
      status: excl ? 'excluded' : val ? 'needs-validation' : 'unverified',
      ...(excl ? { statusNote: excl.reason } : val ? { statusNote: val.reason } : {}),
    };
    return out;
  });

  // Recursos específicos de CAC (carrito Somos FILTR)
  let filtrCart;
  if (r.slug === 'cac') {
    const cv = lines[289]
      .match(/var CV=\[([^\]]+)\]/)[1]
      .match(/'(data:[^']+)'/g)
      .map((s) => s.slice(1, -1));
    const logo = lines[290].match(
      /<img src="(data:image\/png;base64,[^"]+)" alt="Somos FILTR">/,
    )[1];
    filtrCart = {
      logo: saveDataUri(logo, 'branding', 'somos-filtr-white', { region: r.slug, kind: 'logo' }),
      covers: cv.map((u, i) =>
        saveDataUri(u, 'images', `filtr-cart-cover-${i + 1}`, { region: r.slug, kind: 'cover' }),
      ),
    };
  }

  const content = {
    stats: {
      tasks: D.tasks,
      tasksByMonth: D.tasks_m,
      asanaTasks: D.asana_tasks,
      comments: { total: D.comments, partner: D.sony, beyonder: D.bey, byMonth: D.comments_m },
      ...(D.metrics
        ? { landings: { visits: D.metrics.s, registrations: D.metrics.f, count: D.metrics.n } }
        : {}),
    },
    monthLabels: D.mes,
    people: D.people.map((p) => ({
      name: p.name,
      comments: p.comments,
      isBeyonder: p.bey,
      tasksCreated: p.created,
      ratios: { thanks: p.gracias, emoji: p.emoji, exclamation: p.excl },
    })),
    activityTypes: D.types,
    platforms: D.plats,
    artists: D.artists,
    grammyArtistActivity: Object.fromEntries(
      Object.entries(D.grammy).map(([k, g]) => [k, { awards: g.n, tasks: g.tasks }]),
    ),
    heat: D.heat,
    latinGrammy: { winners, presence },
    ...(starGif ? { starGif } : {}),
    campaigns,
    ...(filtrCart ? { filtrCart } : {}),
  };

  const file = `/**
 * Datos de ${v.FULL} — Beyonder Wrapped 2026.
 *
 * Generado inicialmente por scripts/migrate-from-references.mjs a partir de
 * references/html/${r.file}. A partir de la fase 01 este archivo es la fuente de verdad:
 * edítalo a mano y documenta los cambios en docs/AUDIT.md.
 *
 * Estado de campañas: 'unverified' = presente en el prototipo, estado de publicación sin confirmar;
 * 'needs-validation' = señales de que podría no haberse lanzado; 'excluded' = exclusión editorial
 * aprobada (no se muestra); 'published' = publicación confirmada.
 */
import type { RegionContent } from '../../types/region';

const content: RegionContent = ${tsString(content)};

export default content;
`;
  fs.writeFileSync(path.join(DATA, `${r.dataFile || r.slug}.ts`), file);

  manifest.regions[r.slug] = {
    full: v.FULL,
    short: v.SHORT,
    regionLabel: D.region,
    regionLogo,
    shared,
    campaigns: campaigns.length,
    campaignsWithImage: campaigns.filter((c) => c.image).length,
    excluded: campaigns
      .filter((c) => c.status === 'excluded')
      .map((c) => `${c.id} ${c.artist} — ${c.title}`),
    needsValidation: campaigns
      .filter((c) => c.status === 'needs-validation')
      .map((c) => `${c.id} ${c.artist} — ${c.title} (${c.statusNote})`),
  };
  console.log(`✔ ${r.slug}: ${campaigns.length} campañas, ${winners.length} ganadores Grammy`);
}

manifest.fontFaces = fontFaces;
fs.writeFileSync(path.join(OUT, 'migration-manifest.json'), JSON.stringify(manifest, null, 2));
const total = manifest.assets.reduce((a, b) => a + b.bytes, 0);
console.log(
  `✔ ${manifest.assets.length} recursos únicos extraídos (${(total / 1024 / 1024).toFixed(2)} MB)`,
);
