import { useEffect, useState } from 'react';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
export const SHAPES: any[] = (feature(atlas as any, (atlas as any).objects.countries) as any).features;
export type Admin = { capital: { n: string; at: [number, number] } | null; states: { n: string; r: [number, number][][] }[] };
export function useAdmin(a3?: string) {
  const [v, set] = useState<Admin | null>(null);
  useEffect(() => { let on = true; set(null); if (a3) fetch(`/admin1/${a3}.json`).then((r) => r.json()).then((d) => on && set(d)).catch(() => {}); return () => { on = false; }; }, [a3]);
  return v;
}
export function useIntro(name?: string) {
  const [v, set] = useState('Loading…');
  useEffect(() => {
    let on = true; set('Loading…');
    if (name) fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`).then((r) => r.json()).then((j) => on && set(j.extract || 'No description is available.')).catch(() => on && set('The description needs an internet connection.'));
    return () => { on = false; };
  }, [name]);
  return v;
}
