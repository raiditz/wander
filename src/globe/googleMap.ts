// Google's 3D globe, laid exactly over ours and revealed when zoomed in close.
// One element is kept for the whole visit, because each new one counts against the key's daily quota.
const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
const g = window as any;
let api: Promise<void> | null = null;
let earth: any = null;
let steady = false;
let failed = '';
let onFail: (m: string) => void = () => {};
const host = document.createElement('div');
host.style.cssText = 'position:absolute;inset:0';
const fail = (m: string) => { failed = m; onFail(m); };
g.gm_authFailure = () => fail('Google rejected the Maps key. Check the key and its restrictions.');

const loadScript = () => {
  if (!KEY) return Promise.reject(new Error('Add your key to VITE_GOOGLE_MAPS_API_KEY to enable close-up maps.'));
  return (api ??= new Promise<void>((resolve, reject) => {
    g.__wanderMaps = () => resolve();
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async&callback=__wanderMaps`;
    s.onerror = () => { api = null; s.remove(); reject(new Error('Could not reach Google Maps. Check your connection.')); };
    document.head.appendChild(s);
  }));
};

export const warmMaps = () => loadScript().then(() => g.google.maps.importLibrary('maps3d'));

export async function loadEarth(parent: HTMLElement, onError: (m: string) => void) {
  onFail = onError;
  await loadScript();
  const { Map3DElement } = await g.google.maps.importLibrary('maps3d');
  if (failed) throw new Error(failed);
  parent.appendChild(host);
  if (!earth) {
    earth = new Map3DElement({ mode: 'HYBRID', gestureHandling: 'GREEDY', defaultUIHidden: true });
    earth.style.cssText = 'display:block;width:100%;height:100%';
    earth.addEventListener('gmp-steadychange', (e: any) => { steady = e.isSteady; });
    earth.addEventListener('gmp-error', () => fail('This browser or device could not draw the 3D map.'));
    host.appendChild(earth);
  }
  return earth;
}

export const earthSteady = () => steady;
