import { useEffect, useState } from 'react';
import { geoMercator, geoPath, geoCentroid } from 'd3-geo';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
import all from 'world-countries';
import { PLACES } from '../data/places';
import { wipe } from '../utils/wipe';
import { PlaceStory, wiki } from './Explore';

export const COUNTRIES = all as any[];
export const continentOf = (c: any): string => (c.region === 'Americas' ? (c.subregion === 'South America' ? 'south-america' : 'north-america') : c.region === 'Antarctic' ? 'antarctica' : c.region.toLowerCase());
const label = (s: string) => s.replace(/(^|-)(\w)/g, (_, d, l) => (d ? ' ' : '') + l.toUpperCase());
const FX: Record<string, string> = { africa: 'rise', asia: 'blur', europe: 'skew', 'north-america': 'side', 'south-america': 'zoom', oceania: 'curtain', antarctica: 'blur' };
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&display=swap');
.serif{font-family:'Playfair Display',Georgia,serif}
@supports (animation-timeline:view()){.a{animation:linear both;animation-timeline:view();animation-range:entry 0% cover 40%}
.rise{animation-name:rise}.blur{animation-name:blur}.skew{animation-name:skew}.side{animation-name:side}.zoom{animation-name:zoom}.curtain{animation-name:curtain}
.depth{animation:depth linear both;animation-timeline:view()}}
@keyframes rise{from{transform:translateY(140px);opacity:0}}@keyframes blur{from{filter:blur(18px);opacity:0;letter-spacing:.2em}}@keyframes skew{from{transform:skewY(9deg) translateY(90px);opacity:0}}
@keyframes side{from{transform:translateX(-35vw);opacity:0}}@keyframes zoom{from{transform:scale(2);opacity:0}}@keyframes curtain{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes depth{from{transform:translateY(-12%) scale(1.3)}to{transform:translateY(12%) scale(1.15)}}`;

const Page = ({ children, onBack }: { children: React.ReactNode; onBack: () => void }) => (
  <div data-lenis-prevent className="fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-[#041a2b] text-white">
    <style>{CSS}</style>
    <button onClick={onBack} className="fixed bottom-5 left-5 z-10 rounded-full bg-[#7cc4ff] px-6 py-3 font-semibold text-[#041a2b]">Back</button>
    {children}
    <footer className="border-t border-white/20 px-6 py-28 text-center"><p className="serif a rise text-4xl italic sm:text-6xl">This website is still under construction.</p><p className="mt-4 text-white/60">More pages and maps are on the way.</p></footer>
  </div>
);
const Flag = ({ code }: { code: string }) => (
  <><img src={`https://flagcdn.com/w1280/${code.toLowerCase()}.png`} alt="" loading="lazy" className="depth absolute inset-0 h-full w-full object-cover opacity-45" /><div className="absolute inset-0 bg-gradient-to-t from-[#041a2b] via-[#041a2b]/40 to-[#0b4a78]/30" /></>
);

export function ContinentShow({ id, onPick, onBack }: { id: string; onPick: (c: any) => void; onBack: () => void }) {
  const list = COUNTRIES.filter((c) => continentOf(c) === id).sort((a, b) => a.name.common.localeCompare(b.name.common));
  const fx = FX[id] ?? 'rise';
  return (
    <Page onBack={onBack}>
      <header className="flex h-screen flex-col items-center justify-center text-center">
        <h1 className="serif text-[clamp(3rem,13vw,13rem)] leading-[0.9]">{label(id)}</h1>
        <p className="mt-6 text-xl text-[#7cc4ff]">{list.length} countries and territories. Scroll to meet them.</p>
      </header>
      {list.map((c, i) => (
        <button key={c.cca3} onClick={() => onPick(c)} className={`relative flex h-[75vh] w-full items-center overflow-hidden px-6 sm:px-16 ${i % 2 ? 'justify-end text-right' : 'text-left'}`}>
          <Flag code={c.cca2} />
          <span className={`a ${fx} relative`}><span className="serif block text-[clamp(2.8rem,9vw,9rem)] leading-none">{c.name.common}</span><span className="mt-3 block text-lg text-[#bfe2ff]">{c.capital?.[0] ?? c.subregion} · Explore</span></span>
        </button>
      ))}
    </Page>
  );
}

export function CountryShow({ id, name, first, onBack }: { id?: string; name: string; first?: string; onBack: () => void }) {
  const c = COUNTRIES.find((x) => x.ccn3 === id || x.name.common === name) ?? { name: { common: name }, cca2: 'un', region: 'Europe' };
  const title: string = c.name.common;
  const [tab, setTab] = useState('Overview');
  const [open, setOpen] = useState(first || '');
  const [text, setText] = useState('Loading…');
  const [spots, setSpots] = useState<string[]>(PLACES[title]?.[1].map((p) => p[1]) ?? []);
  useEffect(() => {
    wiki(title).then((w) => setText(w?.extract.split('\n==')[0] || 'The description could not be loaded. Please check your connection.'));
    if (PLACES[title]) return;
    wiki(title, 'wikivoyage').then((w) => {
      const parts = w?.extract.match(/== (Cities|Other destinations) ==[\s\S]*?(?=\n== |$)/g) ?? [];
      const found = parts.join('\n').split('\n').filter((l) => /[—–]/.test(l)).map((l) => l.split(/ ?[—–]/)[0].replace(/^[\d\s.]+/, '').trim()).filter((l) => l && l.length < 40);
      setSpots(found.length ? found.slice(0, 15) : c.capital ?? []);
    });
  }, [title]);
  const shape = (feature(atlas as any, (atlas as any).objects.countries) as any).features.find((f: any) => f.id === c.ccn3);
  const proj = geoMercator();
  if (shape) proj.rotate([-geoCentroid(shape)[0], 0]).fitExtent([[40, 40], [760, 460]], shape);
  const facts = [['Capital', c.capital?.[0]], ['Region', c.subregion], ['Languages', Object.values(c.languages ?? {}).join(', ')], ['Currency', Object.values<any>(c.currencies ?? {}).map((m) => m.name).join(', ')], ['Area', c.area && `${c.area.toLocaleString()} km²`]].filter((f) => f[1]);
  const fx = FX[continentOf(c)] ?? 'rise';
  return (
    <Page onBack={() => wipe('split', onBack)}>
      <header className="relative flex h-screen items-end overflow-hidden p-6 sm:p-16">
        <Flag code={c.cca2} />
        <h1 className="serif relative pb-16 text-[clamp(3.2rem,12vw,12rem)] leading-[0.9]">{title}</h1>
      </header>
      <nav className="sticky top-16 z-10 flex justify-center gap-3 bg-[#041a2b]/90 py-4">
        {['Overview', 'Places', 'Map'].map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className={`rounded-full border border-white/30 px-6 py-2 transition ${t === tab ? 'bg-white text-[#041a2b]' : ''}`}>{t}</button>)}
      </nav>
      <section key={tab} className="mx-auto min-h-screen max-w-5xl px-6 py-20">
        {tab === 'Overview' && (<>
          <p className="serif a rise text-2xl leading-relaxed sm:text-4xl">{text}</p>
          {facts.map(([k, v]) => <div key={k} className={`a ${fx} flex flex-wrap items-baseline justify-between gap-2 border-b border-white/15 py-10`}><span className="text-[#7cc4ff]">{k}</span><span className="serif text-3xl sm:text-5xl">{v}</span></div>)}
        </>)}
        {tab === 'Places' && spots.map((s, i) => (
          <button key={s} onClick={() => wipe('bars', () => setOpen(s))} className={`a ${fx} group flex w-full items-baseline gap-6 border-b border-white/15 py-12 text-left`}>
            <span className="text-[#7cc4ff]">{i + 1}</span><span className="serif text-4xl transition-all duration-500 group-hover:translate-x-6 group-hover:italic sm:text-7xl">{s}</span>
          </button>
        ))}
        {tab === 'Places' && !spots.length && <p>No places are listed yet.</p>}
        {tab === 'Map' && (<>
          <svg viewBox="0 0 800 500" className="a zoom w-full">{shape && <path d={geoPath(proj)(shape) ?? ''} fill="#1b6fb0" stroke="#bfe2ff" strokeWidth="1.5" />}</svg>
          <p className="serif text-center text-2xl italic">The detailed map is still under construction.</p>
        </>)}
      </section>
      {open && <PlaceStory name={open} country={title} dir={`${PLACES[title]?.[0]}/${PLACES[title]?.[1].find((p) => p[1] === open)?.[0]}`} onBack={() => setOpen('')} />}
    </Page>
  );
}
