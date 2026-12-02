/**
 * Fase 08 — Integración de la actualización de Sam (2026-12-02).
 *
 * Lee los siete HTML de references/html/sam-update-2026-12-02/ (solo lectura) y:
 *  1. Actualiza en src/data/regions/<región>.ts SOLO los campos de estadísticas (actividades, mensajes,
 *     categorías, plataformas, artistas, calor) y añade `globalLaunches` y `stats.asanaTotal`.
 *     Respeta lo demás (premios del equipo, Latin Grammy, editorial, publicHidden…).
 *  2. Genera src/data/regions/lreg.ts (Oficina Regional).
 *  3. Extrae las imágenes de lanzamientos globales a public/assets/global/ (sin duplicados por hash) y
 *     una selección de campañas de Sam para LREG a public/assets/campaigns/lreg/.
 *
 * Uso: node scripts/integrate-sam-update.mjs [--dry]
 * Es idempotente. No modifica references/. No usa cifras individuales por persona.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'references/html/sam-update-2026-12-02');
const DRY = process.argv.includes('--dry');

const FILES = {
  usl: 'Wrapped USL 2026.html',
  mexico: 'Wrapped México 2026.html',
  cac: 'Wrapped CAC 2026.html',
  records5020: 'Wrapped 5020 2026.html',
  chile: 'Wrapped Chile 2026.html',
  argentina: 'Wrapped Argentina 2026.html',
  lreg: 'Wrapped LREG 2026.html',
};
/** Clave de región usada por Sam → id de región y código de país/sufijo en URLs de SMF. */
const KEY_TO_ID = {
  USL: 'usl',
  'US Latin': 'usl',
  México: 'mexico',
  CAC: 'cac',
  5020: 'records5020',
  '5020 Records': 'records5020',
  Chile: 'chile',
  Argentina: 'argentina',
};
const ID_SUFFIX = {
  usl: ['us'],
  mexico: ['mx'],
  cac: ['cr', 'gt', 'sv', 'do', 'pa', 'pr', 'hn', 'ni'],
  records5020: [],
  chile: ['cl'],
  argentina: ['ar'],
};
const SUFFIX_COUNTRY = {
  us: 'US Latin',
  mx: 'México',
  cl: 'Chile',
  ar: 'Argentina',
  cr: 'Costa Rica',
  gt: 'Guatemala',
  sv: 'El Salvador',
  do: 'República Dominicana',
  pa: 'Panamá',
  pr: 'Puerto Rico',
  hn: 'Honduras',
  ni: 'Nicaragua',
  br: 'Brasil',
  co: 'Colombia',
  pe: 'Perú',
  es: 'España',
};

/* ---------- extracción de objetos JS del HTML ---------- */
function grab(t, name) {
  const re = new RegExp('(?:^|[\\n;])\\s*var\\s+' + name + '\\s*=\\s*', 'g');
  const out = [];
  while (re.exec(t)) {
    let i = re.lastIndex;
    const st = i;
    let depth = 0,
      q = null;
    for (; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '\\') i++;
        else if (c === q) q = null;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') {
        q = c;
        continue;
      }
      if ('{[('.includes(c)) depth++;
      else if ('}])'.includes(c)) depth--;
      else if ((c === ';' || c === '\n') && depth === 0) break;
    }
    out.push(vm.runInNewContext('(' + t.slice(st, i) + ')'));
  }
  return out;
}
const sam = {};
for (const [id, file] of Object.entries(FILES)) {
  const t = fs.readFileSync(path.join(SRC, file), 'utf8');
  // El primer `var D=` es el de datos (los siguientes son internos de los stickers).
  sam[id] = { D: grab(t, 'D')[0], GR: grab(t, 'GR')[0] };
}

/* ---------- utilidades ---------- */
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' y ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const imgHashes = new Map(); // sha1 → ruta pública
function saveImage(dataUri, dir, base) {
  if (!dataUri || !dataUri.startsWith('data:image/')) return undefined;
  const buf = Buffer.from(dataUri.split(',')[1], 'base64');
  const sha = crypto.createHash('sha1').update(buf).digest('hex');
  if (imgHashes.has(sha)) return imgHashes.get(sha);
  const ext = dataUri.startsWith('data:image/png')
    ? 'png'
    : dataUri.startsWith('data:image/webp')
      ? 'webp'
      : 'jpg';
  let name = `${base}.${ext}`;
  let n = 2;
  while (
    fs.existsSync(path.join(ROOT, 'public/assets', dir, name)) &&
    !sameFile(path.join(ROOT, 'public/assets', dir, name), buf)
  )
    name = `${base}-${n++}.${ext}`;
  const rel = `/assets/${dir}/${name}`;
  if (!DRY) {
    fs.mkdirSync(path.join(ROOT, 'public/assets', dir), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'public/assets', dir, name), buf);
  }
  imgHashes.set(sha, rel);
  return rel;
}
const sameFile = (p, buf) => fs.readFileSync(p).equals(buf);

const okLink = (c) =>
  !!c.url &&
  /^https?:/.test(c.url) &&
  !/asana\.com|fansifter-emails|pwd=|youtu|dropbox|drive\.google|songwhip\.com\/draft/.test(c.url);

/* ---------- lanzamientos globales ---------- */
const report = [];
const baseUrl = (u) =>
  String(u)
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
/** URL (sin query) → región de Sam que la lista entre sus campañas. */
const URL_OWNER = new Map();
for (const [rid, { D }] of Object.entries(sam))
  if (rid !== 'lreg') for (const c of D.camps || []) if (c.url) URL_OWNER.set(baseUrl(c.url), rid);
/** Abreviaturas de campaña que no contienen el nombre del artista. */
const SLUG_ALIAS = { 'harry styles': ['wbtt'] };
const slugOk = (url, artist) => {
  // Solo se puede validar el slug de SMF (los IDs de Wyng son opacos).
  if (!/forms\.sonymusicfans\.com/.test(url)) return true;
  const tok = norm(artist)
    .split(/[^a-z0-9]+/)
    .find((w) => w.length >= 3);
  const flat = norm(url).replace(/[^a-z0-9]/g, '');
  // Alias de slug conocidos (p. ej. la gira de Harry Styles se llama «wbtt» en las URLs de SMF).
  const alias = SLUG_ALIAS[norm(artist)] ?? [];
  return !tok || flat.includes(tok) || alias.some((x) => flat.includes(x));
};
const sameArtist = (campArtist, artist) => {
  const n = norm(artist);
  return (campArtist || '').split(/,|&| x |\//).some((p) => norm(p) === n);
};
function linkFor(regionId, regionName, artist, rawUrl, ownCamps, countries) {
  if (!rawUrl) return undefined;
  if (!slugOk(rawUrl, artist)) {
    report.push(
      `${regionId} · ${artist}: URL SMF sin el nombre del artista; se omite el CTA (${rawUrl})`,
    );
    return undefined;
  }
  const owner = URL_OWNER.get(baseUrl(rawUrl));
  if (owner === regionId) return { url: rawUrl, scope: 'local' };
  const own = ownCamps.find(
    (c) => okLink(c) && sameArtist(c.artist, artist) && slugOk(c.url, artist),
  );
  if (owner) {
    // El enlace heredado es la campaña de otra región: se busca la de la región activa (mismo artista).
    if (own) {
      report.push(
        `${regionId} · ${artist}: enlace heredado de ${owner} sustituido por la campaña regional «${own.title}» (${own.url})`,
      );
      return { url: own.url, scope: 'local' };
    }
    report.push(
      `${regionId} · ${artist}: enlace heredado de ${owner}; sin campaña propia verificable → scope other (${rawUrl})`,
    );
    return { url: rawUrl, scope: 'other', country: owner };
  }
  let host;
  try {
    host = new URL(rawUrl);
  } catch {
    return undefined;
  }
  if (host.hostname === 'forms.sonymusicfans.com') {
    const m = host.pathname.replace(/\/+$/, '').match(/[-_]([a-z]{2})$/);
    if (m && SUFFIX_COUNTRY[m[1]]) {
      if ((ID_SUFFIX[regionId] ?? []).includes(m[1])) return { url: rawUrl, scope: 'local' };
      if (own) {
        report.push(
          `${regionId} · ${artist}: enlace de ${SUFFIX_COUNTRY[m[1]]} sustituido por la campaña regional «${own.title}» (${own.url})`,
        );
        return { url: own.url, scope: 'local' };
      }
      report.push(
        `${regionId} · ${artist}: enlace de otro país (${SUFFIX_COUNTRY[m[1]]}) → scope other (${rawUrl})`,
      );
      return { url: rawUrl, scope: 'other', country: SUFFIX_COUNTRY[m[1]] };
    }
    return { url: rawUrl, scope: 'shared' };
  }
  // Wyng: IDs opacos. Si el artista solo tuvo mercado en la región activa se considera local; si no, compartido.
  const names = Object.keys(countries || {});
  return { url: rawUrl, scope: names.length === 1 && names[0] === regionName ? 'local' : 'shared' };
}

/**
 * Fase 10: Harry Styles en Chile (2 actividades = CL-004, listening party / RSVP local) no es un lanzamiento global
 * de Chile: se retira solo la tarjeta; el total de actividades de Chile no se modifica.
 */
const GL_EXCLUDE = { chile: ['Harry Styles'] };
function buildGlobal(regionId, D) {
  const g = D.gl;
  if (!g) return undefined;
  const ownCamps = D.camps || [];
  const artists = g.artists
    .filter((a) => !(GL_EXCLUDE[regionId] ?? []).includes(a.a))
    .map((a) => {
      const image = saveImage(a.img, 'global', slug(a.a));
      const link = linkFor(regionId, g.cur, a.a, a.url, ownCamps, a.c);
      return {
        artist: a.a,
        regionCount: a.r[g.cur] ?? 0,
        total: a.t,
        byRegion: Object.entries(a.r).sort((x, y) => y[1] - x[1]),
        countries: Object.entries(a.c).sort((x, y) => y[1] - x[1]),
        ...(image ? { image } : {}),
        ...(link ? { link } : {}),
      };
    });
  return { total: g.n, artists };
}

/* ---------- reescritura de los archivos regionales ---------- */
function loadRegionFile(id) {
  const file = path.join(ROOT, 'src/data/regions', id + '.ts');
  const t = fs.readFileSync(file, 'utf8');
  const marker = 'const content: RegionContent = ';
  const s = t.indexOf(marker);
  const e = t.lastIndexOf('};');
  return {
    file,
    head: t.slice(0, s + marker.length),
    body: vm.runInNewContext('(' + t.slice(s + marker.length, e + 1) + ')'),
    tail: t.slice(e + 1).replace(/^;+/, ''),
  };
}
const dedupeArtists = (arr) => {
  // Fusiona variantes con/sin tilde (p. ej. «Kany García»/«Kany Garcia») sumando sus conteos.
  const idx = new Map();
  const out = [];
  for (const [name, n] of arr) {
    const k = norm(name);
    if (!idx.has(k)) {
      idx.set(k, out.length);
      out.push([name, n]);
    } else {
      const t = out[idx.get(k)];
      t[1] += n;
      if (/[áéíóúñ]/i.test(name) && !/[áéíóúñ]/i.test(t[0])) t[0] = name;
    }
  }
  return out.sort((a, b) => b[1] - a[1]);
};

const summary = [];
for (const id of ['usl', 'mexico', 'cac', 'records5020', 'chile', 'argentina']) {
  const { D } = sam[id];
  const f = loadRegionFile(id);
  const c = f.body;
  const before = { tasks: c.stats.tasks };
  c.stats.tasks = D.tasks;
  c.stats.asanaTotal = D.asana_tasks;
  c.stats.tasksByMonth = D.tasks_m;
  c.stats.comments = { total: D.comments, partner: D.sony, beyonder: D.bey, byMonth: D.comments_m };
  c.monthLabels = D.mes;
  c.activityTypes = D.types;
  c.platforms = D.plats;
  c.artists = id === 'records5020' ? dedupeArtists(D.artists) : D.artists;
  c.heat = D.heat;
  delete c.activityLabels; // las categorías de Sam ya distinguen «NL semanal» y «Newsletter de campaña»
  if (id === 'cac' && D.metrics) {
    // Cifras agregadas que Sam desea conservar: se muestran como «reportadas», sin recalcular.
    c.stats.landings = {
      visits: D.metrics.s,
      registrations: D.metrics.f,
      count: D.metrics.n,
      reported: true,
    };
    if (c.publicHidden) {
      delete c.publicHidden.landingTotals;
      if (!Object.keys(c.publicHidden).length) delete c.publicHidden;
    }
  }
  const gl = buildGlobal(id, D);
  if (gl) c.globalLaunches = gl;
  else delete c.globalLaunches;
  const sum = D.types.reduce((a, b) => a + b[1], 0);
  if (sum !== D.tasks) throw new Error(`${id}: suma de categorías ${sum} ≠ actividades ${D.tasks}`);
  summary.push(
    `${id}: actividades ${before.tasks} → ${D.tasks}, mensajes ${D.comments}, asana ${D.asana_tasks}${gl ? `, globales ${gl.total} (${gl.artists.length} artistas)` : ''}`,
  );
  if (!DRY) fs.writeFileSync(f.file, f.head + JSON.stringify(c, null, 2) + ';' + f.tail);
}

/* ---------- LREG ---------- */
{
  const { D, GR } = sam.lreg;
  const names = {
    USL: 'US Latin',
    México: 'México',
    CAC: 'Centroamérica y Caribe',
    5020: '5020 Records',
    Chile: 'Chile',
    Argentina: 'Argentina',
  };
  const regionsList = D.regions.map((r) => {
    const rid = Object.entries(KEY_TO_ID).find(([k]) => k === r.n || names[k] === r.n)?.[1];
    return { id: rid, tasks: r.tasks };
  });
  if (regionsList.some((r) => !r.id))
    throw new Error('Región LREG sin id: ' + JSON.stringify(D.regions));
  const snapshot = Object.entries(D.glob.snap).map(([k, v]) => ({
    id: KEY_TO_ID[k],
    tasks: v.tasks,
    types: v.types,
    globals: v.globals,
  }));
  const globalArtists = D.glob.artists.map((a) => {
    const image = saveImage(a.img, 'global', slug(a.a));
    return {
      artist: a.a,
      regionCount: 0,
      total: a.t,
      byRegion: Object.entries(a.r).sort((x, y) => y[1] - x[1]),
      countries: Object.entries(a.c).sort((x, y) => y[1] - x[1]),
      ...(image ? { image } : {}),
      ...(a.url ? { link: { url: a.url, scope: 'shared' } } : {}),
    };
  });
  // Campañas de Sam para LREG: las que tienen enlace válido e imagen; se reparten por región y se
  // limitan para no inflar el sitio. Las imágenes se guardan en /assets/campaigns/lreg/.
  const MAXPER = 5;
  const perRegion = {};
  const camps = [];
  const seenUrl = new Set();
  const seenImg = new Set();
  if (!DRY)
    fs.rmSync(path.join(ROOT, 'public/assets/campaigns/lreg'), { recursive: true, force: true });
  for (const c of D.camps.filter(okLink)) {
    const rid = KEY_TO_ID[c.r];
    perRegion[rid] = perRegion[rid] || 0;
    if (perRegion[rid] >= MAXPER) continue;
    // Sin duplicados: mismo enlace (sin query) o misma imagen que otra campaña ya elegida.
    const u = baseUrl(c.url);
    const ih = crypto
      .createHash('sha1')
      .update(c.img || '')
      .digest('hex');
    if (seenUrl.has(u) || (c.img && seenImg.has(ih))) continue;
    seenUrl.add(u);
    if (c.img) seenImg.add(ih);
    perRegion[rid]++;
    const image = saveImage(
      c.img,
      'campaigns/lreg',
      slug(`${rid}-${c.artist || c.title}-${c.title}`).slice(0, 70),
    );
    camps.push({
      region: rid,
      month: c.m,
      artist: c.artist || undefined,
      title: c.title,
      url: c.url,
      platform: c.platform,
      ...(image ? { image } : {}),
    });
  }
  const content = {
    stats: {
      tasks: D.tasks,
      asanaTotal: D.asana_tasks,
      tasksByMonth: D.tasks_m,
      comments: { total: D.comments, partner: D.sony, beyonder: D.bey, byMonth: D.comments_m },
    },
    monthLabels: D.mes,
    team: ['Jose', 'Adri'],
    teamAwards: [],
    activityTypes: D.types,
    platforms: D.plats,
    artists: dedupeArtists(D.artists),
    heat: D.heat,
    // Ganadores: los mismos de las regiones (con imagen, Spotify y EN); el número de premios de 5020 se
    // conserva como en la fase 06 (3 categorías confirmadas) frente al «1» del HTML de Sam.
    latinGrammy: {
      winners: (GR.w || []).map((w) => {
        for (const rid of Object.keys(FILES)) {
          if (rid === 'lreg') continue;
          const hit = loadRegionFile(rid).body.latinGrammy?.winners?.find(
            (x) => norm(x.artist) === norm(w.a),
          );
          if (hit) return hit;
        }
        return { artist: w.a, awards: w.n, work: w.t, categories: w.p };
      }),
      presence: (GR.p || []).map((p) =>
        typeof p === 'string' ? { artist: p } : { artist: p.a, event: p.e },
      ),
    },
    // El pico de mensajes de mayo incluye el de México (en disputa): no se muestra.
    publicHidden: { peakCommentsCount: true },
    globalLaunches: { total: D.glob.tot, artists: globalArtists },
    lreg: {
      regions: regionsList,
      snapshot,
      globalByRegion: Object.entries(D.glob.regs).map(([k, n]) => ({ id: KEY_TO_ID[k], n })),
      globalCountries: Object.entries(D.glob.countries),
      campaigns: camps,
    },
  };
  const sumTypes = D.types.reduce((a, b) => a + b[1], 0);
  if (sumTypes !== D.tasks) throw new Error('LREG: categorías ≠ actividades');
  summary.push(
    `lreg: actividades ${D.tasks}, mensajes ${D.comments}, globales ${D.glob.tot}, campañas Sam ${camps.length}, GR winners ${GR.w?.length}, presence ${GR.p?.length}`,
  );
  const header = `/**
 * Datos de LREG (Oficina Regional) — Beyonder Wrapped 2026.
 *
 * Generado por scripts/integrate-sam-update.mjs a partir de references/html/sam-update-2026-12-02/
 * (Wrapped LREG 2026.html). Fuente de verdad a partir de la fase 08: edítalo a mano y documenta los
 * cambios en docs/AUDIT.md. Sin cifras por persona.
 */
import type { RegionContent } from '../../types/region';

const content: RegionContent = `;
  if (!DRY)
    fs.writeFileSync(
      path.join(ROOT, 'src/data/regions/lreg.ts'),
      header + JSON.stringify(content, null, 2) + ';\n\nexport default content;\n',
    );
}

console.log(summary.join('\n'));
console.log('\nEnlaces de lanzamientos globales revisados:\n' + (report.join('\n') || '(ninguno)'));
console.log(
  `\nImágenes únicas escritas: ${imgHashes.size}${DRY ? ' (dry-run: no se escribió nada)' : ''}`,
);
