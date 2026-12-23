import { SHAPES, useAdmin, useIntro } from '../utils/data';
import { geoMercator, geoPath, geoCentroid } from 'd3-geo';
import all from 'world-countries';
import { wipe } from '../utils/wipe';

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

const Page = ({ children, onBack, skin = 'bg-[#041a2b] text-white' }: { children: React.ReactNode; onBack: () => void; skin?: string }) => (
  <div data-lenis-prevent className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden ${skin}`}>
    <style>{CSS}</style>
    <button onClick={onBack} className="fixed bottom-5 left-5 z-10 rounded-full bg-[#7cc4ff] px-6 py-3 font-semibold text-[#041a2b]">Back</button>
    {children}
    <footer className="border-t border-current/20 px-6 py-28 text-center"><p className="serif a rise text-4xl italic sm:text-6xl">This website is still under construction.</p><p className="mt-4 opacity-60">More pages and maps are on the way.</p></footer>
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

export function CountryShow({ id, name, onBack }: { id?: string; name: string; onBack: () => void }) {
  const c = COUNTRIES.find((x) => x.ccn3 === id || x.name.common === name) ?? { name: { common: name }, cca2: 'un', region: 'Europe' };
  const title: string = c.name.common;
  const style = (Number(c.ccn3) || 0) % 3;
  const text = useIntro(title);
  const admin = useAdmin(c.cca3);
  const shape = SHAPES.find((f) => f.id === c.ccn3);
  const proj = geoMercator();
  if (shape) {
    const polys = shape.geometry.type === 'Polygon' ? [shape.geometry.coordinates] : shape.geometry.coordinates;
    const main = polys.reduce((a: any, b: any) => (b[0].length > a[0].length ? b : a));
    proj.rotate([-geoCentroid({ type: 'Polygon', coordinates: main })[0], 0]).fitExtent([[40, 40], [760, 560]], { type: 'MultiPoint', coordinates: main[0] });
  }
  const path = geoPath(proj);
  const cap = admin?.capital && proj(admin.capital.at);
  const facts = [['Capital', admin?.capital?.n ?? c.capital?.[0]], ['Region', c.subregion], ['Languages', Object.values(c.languages ?? {}).join(', ')], ['Currency', Object.values<any>(c.currencies ?? {}).map((m) => m.name).join(', ')], ['Area', c.area && `${c.area.toLocaleString()} km²`]].filter((f) => f[1]);
  const skin = ['bg-[#041a2b] text-white', 'bg-[#eef5fb] text-[#06213a]', 'bg-[#0a3d6e] text-white font-mono'][style];
  const head = ['serif italic text-center', 'font-black uppercase tracking-[-0.06em]', 'uppercase tracking-[0.04em] border-y border-current py-6'][style];
  const grid = ['mx-auto max-w-3xl', 'grid gap-4 sm:grid-cols-2', 'mx-auto max-w-5xl'][style];
  const row = ['a rise border-b border-current/20 py-10 text-center', 'a skew rounded-3xl bg-[#06213a] p-8 text-white', 'a side grid grid-cols-[9rem_1fr] border-b border-current/30 py-6'][style];
  return (
    <Page skin={skin} onBack={() => wipe('split', onBack)}>
      <header className={`relative flex h-screen overflow-hidden p-6 sm:p-16 ${['items-center justify-center', 'items-end', 'items-center'][style]}`}>
        <img src={`https://flagcdn.com/w1280/${c.cca2.toLowerCase()}.png`} alt="" className={`depth absolute object-cover ${['inset-0 h-full w-full opacity-20', 'right-0 top-0 h-2/3 w-2/3 opacity-90', 'inset-0 h-full w-full opacity-15 grayscale'][style]}`} />
        <h1 className={`relative w-full break-words text-[clamp(3rem,11vw,11rem)] leading-[0.95] ${head}`}>{title}</h1>
      </header>
      <p className={`a ${['blur', 'curtain', 'rise'][style]} mx-auto max-w-4xl px-6 py-28 text-3xl leading-snug sm:text-5xl ${style === 0 ? 'serif text-center' : ''}`}>{text}</p>
      <section className={`${grid} px-6`}>{facts.map(([k, v]) => <div key={k} className={row}><span className="block opacity-60">{k}</span><span className={`text-3xl ${style === 0 ? 'serif sm:text-5xl' : 'font-bold'}`}>{v}</span></div>)}</section>
      <section className="mx-auto max-w-5xl px-6 py-28">
        <h2 className={`mb-6 text-5xl ${head}`}>States and capital</h2>
        <svg viewBox="0 0 800 600" className="a zoom w-full overflow-hidden rounded-3xl bg-[#06213a]">
          {shape && <path d={path(shape) ?? ''} fill="#14609c" stroke="#dbeefe" />}
          {admin?.states.map((st, i) => <path key={i} d={path({ type: 'MultiLineString', coordinates: st.r }) ?? ''} fill="none" stroke="#ffd98a" strokeWidth="0.8" className="hover:stroke-white hover:[stroke-width:3]" pointerEvents="all"><title>{st.n}</title></path>)}
          {cap && <g fill="#fff"><circle cx={cap[0]} cy={cap[1]} r="7" fill="#ffd98a" stroke="#06213a" strokeWidth="2" /><text x={cap[0] + 12} y={cap[1] + 5} fontSize="18" fontWeight="700">{admin!.capital!.n}</text></g>}
        </svg>
      </section>
    </Page>
  );
}
