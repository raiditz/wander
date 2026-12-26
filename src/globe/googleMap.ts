// Street-level Google map that takes over when the 3D globe is zoomed in close.
// One map instance is kept for the whole visit: each `new Map` counts against the key's daily quota.
const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
const g = window as any;
let api: Promise<void> | null = null;
let map: any = null;
let failed = '';
let zoomListener: any = null;
let onFail: (m: string) => void = () => {};
const host = document.createElement('div');
host.style.cssText = 'position:absolute;inset:0';

g.gm_authFailure = () => {
  failed = 'Google rejected the Maps key. Check the key and its restrictions.';
  onFail(failed);
};

export const loadMaps = () => {
  if (!KEY) return Promise.reject(new Error('Add VITE_GOOGLE_MAPS_API_KEY to enable street-level maps.'));
  return (api ??= new Promise<void>((resolve, reject) => {
    g.__wanderMaps = () => resolve();
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async&callback=__wanderMaps`;
    s.async = true;
    s.onerror = () => { api = null; s.remove(); reject(new Error('Could not reach Google Maps. Check your connection.')); };
    document.head.appendChild(s);
  }));
};

/** Show the map in `parent`; `onExit` fires when the user zooms back out past the entry level. */
export async function openMap(parent: HTMLElement, lat: number, lng: number, zoom: number, onExit: () => void, onError: (m: string) => void) {
  onFail = onError;
  await loadMaps();
  const { Map } = await g.google.maps.importLibrary('maps');
  if (failed) throw new Error(failed);
  parent.appendChild(host);
  map ??= new Map(host, {
    mapTypeId: 'hybrid',
    disableDefaultUI: true,
    zoomControl: true,
    fullscreenControl: false,
    gestureHandling: 'greedy',
    backgroundColor: '#000000',
  });
  zoomListener?.remove();
  map.setOptions({ minZoom: zoom - 1 });
  map.setCenter({ lat, lng });
  map.setZoom(zoom);
  zoomListener = map.addListener('zoom_changed', () => { if (map.getZoom() < zoom) onExit(); });
}

export const mapCentre = (): { lat: number; lng: number } | null => map?.getCenter()?.toJSON() ?? null;
