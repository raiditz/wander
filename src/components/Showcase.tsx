import { CountryPage } from './CountryPage';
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
  const c = COUNTRIES.find((x) => x.ccn3 === id || x.name.common === name) ?? { name: { common: name }, cca2: 'un', cca3: 'UNK', region: 'Europe' };
  return (
    <Page onBack={() => wipe('split', onBack)}>
      <CountryPage key={c.cca3} c={c} />
    </Page>
  );
}
