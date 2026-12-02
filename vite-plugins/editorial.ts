import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';

/**
 * Publica el contenido editorial como módulos virtuales:
 *   virtual:wrapped-editorial/<regionId>      → PublicRegionEditorial
 *   virtual:wrapped-editorial/beyond-borders  → PublicBeyondBordersProject[]
 *
 * El registro interno (src/data/editorial/registry.ts) se lee aquí, en Node, y solo se serializan
 * los campos públicos de las entradas elegibles: referencias, estados de fuente, notas y entradas
 * ocultas nunca llegan al bundle. Se reimporta en cada carga para reflejar cambios en desarrollo.
 */
const PREFIX = 'virtual:wrapped-editorial/';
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
