import type { DestinationDetail } from '../types/wander';

type DestinationModule = { default: DestinationDetail };

// Vite automatically code-splits every file in ./locations/*.ts into its own async chunk.
// Adding 100s of destinations only adds lazy-loaded chunks without increasing initial bundle size.
const locationModules = import.meta.glob<DestinationModule>('./locations/*.ts');

const detailCache = new Map<string, DestinationDetail>();

export async function loadDestinationDetail(slug: string): Promise<DestinationDetail | null> {
  if (detailCache.has(slug)) {
    return detailCache.get(slug)!;
  }

  const key = `./locations/${slug}.ts`;
  const loader = locationModules[key];
  if (!loader) {
    return null;
  }

  const mod = await loader();
  detailCache.set(slug, mod.default);
  return mod.default;
}
