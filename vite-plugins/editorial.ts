import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';

/**
 * Publica el contenido editorial como módulos virtuales:
 *   virtual:wrapped-editorial/<regionId>      → PublicRegionEditorial
 *   virtual:wrapped-editorial/beyond-borders  → PublicBeyondBordersProject[]
 *   virtual:wrapped-editorial/lreg            → las mejores campañas de la curaduría de las seis regiones
 *                                               (destacadas primero, con captura real, máx. 2 por región)
 *
 * El registro interno (src/data/editorial/registry.ts) se lee aquí, en Node, y solo se serializan
 * los campos públicos de las entradas elegibles: referencias, estados de fuente, notas y entradas
 * ocultas nunca llegan al bundle. Se reimporta en cada carga para reflejar cambios en desarrollo.
 */
const PREFIX = 'virtual:wrapped-editorial/';
/** No se difunden fuera de su región: BOM Landing secreta (sin autorización) y Natanael Cano (solo México). */
const LREG_EXCLUDED = new Set(['ar-bom-landing-secreta', 'mx-natanael-cano-preventa']);
const RESOLVED = '\0' + PREFIX;

export function wrappedEditorial(root: string): Plugin {
  const registryFile = path.resolve(root, 'src/data/editorial/registry.ts');
  const publishFile = path.resolve(root, 'src/data/editorial/publish.ts');
  const fresh = async () => {
    const v = `?t=${Date.now()}`;
    const registry = await import(pathToFileURL(registryFile).href + v);
    const publish = await import(pathToFileURL(publishFile).href + v);
    return { registry, publish };
  };

  return {
    name: 'wrapped-editorial',
    resolveId(id) {
      return id.startsWith(PREFIX) ? RESOLVED + id.slice(PREFIX.length) : undefined;
    },
    async load(id) {
      if (!id.startsWith(RESOLVED)) return undefined;
      this.addWatchFile(registryFile);
      this.addWatchFile(publishFile);
      const key = id.slice(RESOLVED.length);
      const { registry, publish } = await fresh();
      if (key === 'beyond-borders') {
        return `export default ${JSON.stringify(publish.toPublicBeyondBorders(registry.BEYOND_BORDERS))};`;
      }
      if (key === 'lreg') {
        const highlights: unknown[] = [];
        for (const [regionId, reg] of Object.entries(registry.REGION_EDITORIAL)) {
          const pub = publish.toPublicRegion(reg as never);
          // Solo entradas con captura real y enlace verificado; las destacadas ya vienen primero.
          const picks = pub.highlights.filter(
            (h: { id: string; image?: string; link?: string }) =>
              h.image && h.link && !LREG_EXCLUDED.has(h.id),
          );
          highlights.push(...picks.slice(0, 2).map((h: object) => ({ ...h, region: regionId })));
        }
        const intro = {
          kicker: 'Our Greatest Hits',
          headline: 'Lo mejor de las seis regiones',
          subhead:
            'Una selección de nuestra curaduría, junto a las campañas de la oficina regional.',
        };
        return `export default ${JSON.stringify({
          intro,
          introEn: {
            headline: 'The best of the six regions',
            subhead: 'A selection from our curation, alongside the regional office campaigns.',
          },
          highlights,
          blocks: [],
        })};`;
      }
      const region = registry.REGION_EDITORIAL[key];
      if (!region) this.error(`Región editorial desconocida: ${key}`);
      return `export default ${JSON.stringify(publish.toPublicRegion(region))};`;
    },
    handleHotUpdate({ file, server }) {
      if (path.resolve(file) === registryFile || path.resolve(file) === publishFile) {
        for (const mod of server.moduleGraph.getModulesByFile(file) ?? []) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.moduleGraph.idToModuleMap.forEach((mod, mid) => {
          if (mid.startsWith(RESOLVED)) server.moduleGraph.invalidateModule(mod);
        });
        server.ws.send({ type: 'full-reload' });
        return [];
      }
      return undefined;
    },
  };
}
