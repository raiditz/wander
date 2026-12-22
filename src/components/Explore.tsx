import { useEffect, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
import { PLACES } from '../data/places';
import { wipe } from '../utils/wipe';

type Wiki = { title: string; extract: string; thumbnail?: { source: string }; coordinates?: { lat: number; lon: number }[]; fullurl: string };
const cache = new Map<string, Promise<Wiki | null>>();
export function wiki(q: string, site = 'wikipedia') {
  const key = site + q;
  if (!cache.has(key)) {
    const p = new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: q, gsrlimit: '1', prop: 'extracts|pageimages|coordinates|info', explaintext: '1', piprop: 'thumbnail', pithumbsize: '1600', inprop: 'url' });
    cache.set(key, fetch(`https://en.${site}.org/w/api.php?${p}`).then((r) => r.json()).then((j) => (Object.values(j.query?.pages ?? {})[0] as Wiki) ?? null).catch(() => { cache.delete(key); return null; }));
  }
  return cache.get(key)!;
}
function useWiki(q: string, site?: string) {
  const [v, set] = useState<Wiki | null | undefined>(undefined);
  useEffect(() => { let on = true; set(undefined); wiki(q, site).then((r) => on && set(r)); return () => { on = false; }; }, [q, site]);
  return v;
}
/* Local collection photo first, Wikipedia photo if it has not been downloaded */
function Photo({ dir, fallback, className }: { dir: string; fallback?: string; className: string }) {
  const local = `/images/${dir}/image_1.jpg`;
  const [bad, setBad] = useState('');
  const src = bad === local ? fallback : local;
  return src && src !== bad ? <img src={src} alt="" loading="lazy" onError={() => setBad(src)} className={`${className} object-cover`} /> : <div className={`${className} bg-gradient-to-br from-[#0b4a78] to-[#1b6fb0]`} />;
}
const intro = (w?: Wiki | null) => (w === undefined ? 'Loading…' : w?.extract.split('\n==')[0] || 'This could not be loaded. Check your connection and reopen the page.');
const Source = ({ w }: { w?: Wiki | null }) => (w ? <a href={w.fullurl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm underline opacity-70">Source: {w.title} (CC BY-SA)</a> : null);
const Sections = ({ w }: { w?: Wiki | null }) => (
  <>
    {(w?.extract.split(/\n== /).slice(1) ?? []).map((s) => {
      const [head, ...body] = s.split(' ==');
      const text = body.join(' ==').replace(/=+ (.*?) =+/g, '$1').trim();
      return !text || /references|external|see also|notes|further|bibliography/i.test(head) ? null : (
        <details key={head} className="fx-slide border-t border-white/20 py-5">
          <summary className="cursor-pointer text-2xl font-bold">{head}</summary>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-white/80">{text}</p>
        </details>
      );
    })}
  </>
);
const CSS = `@supports (animation-timeline: view()) {
.fx-zoom{animation:fxz linear both;animation-timeline:view();animation-range:entry 0% cover 45%}
.fx-slide{animation:fxs linear both;animation-timeline:view();animation-range:entry 0% entry 90%}
.fx-reveal{animation:fxr linear both;animation-timeline:view();animation-range:entry 10% cover 40%}}
@keyframes fxz{from{transform:scale(.8);opacity:.2}}@keyframes fxs{from{transform:translateX(-60px);opacity:0}}@keyframes fxr{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}`;
const Shell = ({ children, onBack, z }: { children: React.ReactNode; onBack: () => void; z: string }) => (
  <div data-lenis-prevent className={`fixed inset-0 overflow-y-auto bg-[#041a2b] text-white ${z}`}>
    <style>{CSS}</style>
    <button onClick={() => wipe('split', onBack)} className="fixed bottom-5 left-5 z-10 rounded-full bg-[#7cc4ff] px-6 py-3 font-semibold text-[#062236]">Back</button>
    {children}
  </div>
);
const Hero = ({ dir, w, title, sub }: { dir: string; w?: Wiki | null; title: string; sub: string }) => (
  <header className="relative flex h-screen items-end overflow-hidden">
    <Photo dir={dir} fallback={w?.thumbnail?.source} className="absolute inset-0 h-full w-full" />
    <div className="absolute inset-0 bg-gradient-to-t from-[#041a2b] to-transparent" />
    <div className="relative p-6 sm:p-14"><h1 className="text-[clamp(3rem,10vw,9rem)] font-bold leading-[0.9] tracking-[-0.05em]">{title}</h1><p className="mt-3 text-xl text-[#7cc4ff]">{sub}</p></div>
  </header>
);

export function PlaceStory({ name, country, dir, onBack }: { name: string; country: string; dir: string; onBack: () => void }) {
  const w = useWiki(`${name} ${country}`);
  const guide = useWiki(`${name} ${country}`, 'wikivoyage');
  return (
    <Shell onBack={onBack} z="z-[70]">
      <Hero dir={dir} w={w} title={name} sub={country} />
      <div className="mx-auto max-w-3xl px-6 py-20">
        <p className="fx-zoom whitespace-pre-line text-xl leading-relaxed">{intro(w)}</p>
        <Source w={w} />
        <div className="mt-10"><Sections w={w} /></div>
        <h2 className="mt-20 text-4xl font-bold">Travel notes{guide ? `: ${guide.title}` : ''}</h2>
        <p className="fx-zoom mt-4 whitespace-pre-line leading-relaxed">{intro(guide)}</p>
        <Source w={guide} />
        <Sections w={guide} />
      </div>
    </Shell>
  );
}

export function CountryPortfolio({ country, first, onBack }: { country: string; first?: string; onBack: () => void }) {
  const [folder, list] = PLACES[country];
  const about = useWiki(country);
  const culture = useWiki(`Culture of ${country}`);
  const [found, setFound] = useState<Record<string, Wiki>>({});
  const [open, setOpen] = useState(first);
  useEffect(() => { list.forEach(([, n]) => wiki(`${n} ${country}`).then((r) => r && setFound((f) => ({ ...f, [n]: r })))); }, [country, list]);
  const atlasName = country === 'United States' ? 'United States of America' : country;
  const shape = (feature(atlas as any, (atlas as any).objects.countries) as any).features.find((f: any) => f.properties.name === atlasName);
  const pins = list.flatMap(([, n], i) => { const c = found[n]?.coordinates?.[0]; return c ? [{ n, i, at: [c.lon, c.lat] as [number, number] }] : []; });
  const target: any = pins.length > 2 ? { type: 'MultiPoint', coordinates: pins.map((p) => p.at) } : shape;
  const proj = geoMercator().rotate([pins.length ? -pins[0].at[0] : 0, 0]);
  if (target) proj.fitExtent([[60, 60], [940, 640]], target);
  const show = (n: string) => wipe('bars', () => setOpen(n));
  const current = list.find(([, n]) => n === open);
  return (
    <Shell onBack={onBack} z="z-40">
      <Hero dir={`${folder}/${list[0][0]}`} w={about} title={country} sub="Heritage, map and fifteen places" />
      <div className="mx-auto max-w-5xl px-6 py-20">
        <p className="fx-zoom whitespace-pre-line text-xl leading-relaxed">{intro(about)}</p>
        <Source w={about} />
        <h2 className="mt-20 text-5xl font-bold">Heritage</h2>
        <p className="fx-slide mt-4 whitespace-pre-line leading-relaxed text-white/80">{intro(culture)}</p>
        <Source w={culture} />
        <h2 className="mb-5 mt-20 text-5xl font-bold">On the map</h2>
        <svg viewBox="0 0 1000 700" className="fx-reveal w-full rounded-3xl bg-[#0b4a78]">
          {shape && <path d={geoPath(proj)(shape) ?? ''} fill="#63aee6" stroke="#d3ebff" />}
          {pins.map((p) => { const [px, py] = proj(p.at)!; return (
            <g key={p.n} role="button" tabIndex={0} onClick={() => show(p.n)} onKeyDown={(e) => e.key === 'Enter' && show(p.n)} className="cursor-pointer">
              <title>{p.n}</title><circle cx={px} cy={py} r="14" fill="#fff" /><text x={px} y={py + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#062236">{p.i + 1}</text>
            </g>); })}
        </svg>
      </div>
      {list.map(([d, n], i) => (
        <button key={d} onClick={() => show(n)} className="fx-zoom group relative block h-[60vh] w-full overflow-hidden text-left">
          <Photo dir={`${folder}/${d}`} fallback={found[n]?.thumbnail?.source} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
          <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 to-transparent p-8 text-4xl font-bold sm:text-6xl">{i + 1}. {n}</span>
        </button>
      ))}
      {current && <PlaceStory name={current[1]} country={country} dir={`${folder}/${current[0]}`} onBack={() => setOpen(undefined)} />}
    </Shell>
  );
}
