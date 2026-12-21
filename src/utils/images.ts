/**
 * Wikimedia only serves a fixed set of thumbnail widths. These helpers swap the
 * width segment of a thumb URL so we can request a sensible size for each use
 * (the data files point at 330px thumbnails or 3840px originals, which are too
 * small / too heavy for most layouts).
 */
const STEPS = [330, 500, 960, 1280, 1920, 3840];

export function sized(url: string, width: number): string {
  if (!url.includes('thumb.wikimedia.org') && !url.includes('upload.wikimedia.org/wikipedia/commons/thumb/')) {
    return url;
  }
  const step = STEPS.find((s) => s >= width) ?? STEPS[STEPS.length - 1];
  return url.replace(/\/\d+px-/, `/${step}px-`);
}
