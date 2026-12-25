import { useEffect, useRef, useState } from 'react';
import { geoCentroid, geoGraticule10, geoMercator, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-110m.json';
import { SHAPES, useAdmin } from '../utils/data';
import './country.css';

const LAND: any = feature(land as any, (land as any).objects.land);
/* Changes newer than the source data */
const FIX: Record<string, { name?: string; capital?: string; money?: string }> = {
  NRU: { name: 'Naoero' }, GNQ: { capital: 'Ciudad de la Paz' }, BGR: { money: 'Euro' },
  CUW: { money: 'Caribbean guilder' }, SXM: { money: 'Caribbean guilder' },
};
const short = (s = '') => s.replace(/\s*\(.*?\)/g, '').replace(/(\d{4}|\d) est\.?/g, '').trim();
const shares = (s = '') => [...s.replace(/\([^()]*\)/g, '').matchAll(/([^,;:%]+?)\s+(\d+(?:\.\d+)?)%/g)].slice(0, 6).map((m) => [m[1].trim(), +m[2]] as const);

/** The signature: a globe that turns to the country as you scroll. */
function Globe({ at, shape }: { at: [number, number]; shape: any }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, set] = useState(0);
  useEffect(() => {
    const el = ref.current!, box = el.closest('[data-lenis-prevent]')!;
    const run = () => set(Math.min(1, Math.max(0, 1 - el.getBoundingClientRect().top / innerHeight)));
    box.addEventListener('scroll', run, { passive: true }); run();
    return () => box.removeEventListener('scroll', run);
  }, []);
  const e = t * t * (3 - 2 * t);
  const p = geoPath(geoOrthographic().scale(190 + e * 90).translate([300, 300]).rotate([-at[0] + (1 - e) * 160, -at[1] * e]).clipAngle(90));
  return (
    <div ref={ref} className="cp-globe"><svg viewBox="0 0 600 600" aria-hidden="true">
      <path d={p({ type: 'Sphere' }) ?? ''} className="sea" /><path d={p(geoGraticule10()) ?? ''} className="grid" />
      <path d={p(LAND) ?? ''} className="land" />{shape ? <path d={p(shape) ?? ''} className="here" /> : null}
      {!shape && <circle cx="300" cy="300" r="9" className="here" opacity={e} />}
    </svg></div>
  );
}

const Fact = ({ k, v }: { k: string; v?: any }) => (v ? <div className="cp-fact rv"><dt>{k}</dt><dd>{v}</dd></div> : null);
const Bars = ({ title, text }: { title: string; text?: string }) => {
  const rows = shares(text);
  if (!text) return null;
  return (
    <div className="rv"><h3>{title}</h3>
      {rows.length ? rows.map(([n, v]) => <div className="cp-bar" key={n}><span>{n}</span><b>{v}%</b><i style={{ ['--w' as any]: `${Math.min(v, 100)}%` }} /></div>) : <p>{short(text)}</p>}
    </div>
  );
};

export function CountryPage({ c }: { c: any }) {
  const [f, setF] = useState<Record<string, string>>({});
  const root = useRef<HTMLDivElement>(null);
  const admin = useAdmin(c.cca3);
  useEffect(() => { fetch(`/facts/${c.cca3}.json`).then((r) => r.json()).then(setF).catch(() => {}); }, [c.cca3]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add('on')), { threshold: 0.15 });
    root.current!.querySelectorAll('.rv').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [f, admin]);

  const fix = FIX[c.cca3] ?? {};
  const name = fix.name ?? c.name.common;
  const capital = fix.capital ?? admin?.capital?.n ?? c.capital?.[0];
  const shape = SHAPES.find((s) => s.id === c.ccn3);
  const at: [number, number] = c.latlng ? [c.latlng[1], c.latlng[0]] : shape ? geoCentroid(shape) : [0, 0];
  const proj = geoMercator();
  if (shape) proj.rotate([-geoCentroid(shape)[0], 0]).fitExtent([[30, 30], [770, 530]], shape);
  const path = geoPath(proj);
  const cap = !fix.capital && admin?.capital && proj(admin.capital.at);
  const values = (o: any) => Object.values<any>(o ?? {});
  const native = values(c.name.native)[0]?.common;
  const money = fix.money ?? values(c.currencies).map((m) => `${m.name} ${m.symbol ?? ''}`).join(', ');
  const flag = `https://flagcdn.com/w1280/${String(c.cca2).toLowerCase()}.png`;
  const big = [
    ['People', short(f.pop)], ['Square kilometres', c.area?.toLocaleString('en')],
    ['GDP per person', short(f.percap)], ['Life expectancy', short(f.life)],
  ].filter((x) => x[1]);

  return (
    <div ref={root} className="cp" style={{ ['--a' as any]: f.accent ?? '#5cc8ff' }}>
      <div className="cp-sky" aria-hidden="true"><i /><i /><i /></div>
      <header className="cp-hero">
        <img src={flag} alt={`Flag of ${name}`} />
        <h1 style={{ fontSize: `clamp(3.2rem, ${Math.min(17, 130 / name.length + 4)}vw, 15rem)` }}>{name}</h1>
        {native && native !== name && <p className="native">{native}</p>}
        <p>{c.name.official}{c.subregion ? `, ${c.subregion}` : ''}</p>
      </header>

      <section className="cp-story">
        <Globe at={at} shape={shape} />
        <div className="text">
          <h2>The story</h2>
          <p>{f.intro ?? `${name} is in ${c.subregion || c.region}. A longer history is not available for this territory yet.`}</p>
        </div>
      </section>

      <dl className="cp-big">{big.map(([k, v]) => <Fact key={k} k={k} v={v} />)}</dl>

      <section className="cp-block">
        <h2>The land</h2>
        {shape && <svg viewBox="0 0 800 560" className="cp-map rv">
          <path d={path(shape) ?? ''} className="body" />
          {admin?.states.map((s, i) => <path key={i} d={path({ type: 'MultiLineString', coordinates: s.r }) ?? ''} className="state"><title>{s.n}</title></path>)}
          {cap && <g><circle cx={cap[0]} cy={cap[1]} r="7" /><text x={cap[0] + 12} y={cap[1] + 5}>{admin!.capital!.n}</text></g>}
        </svg>}
        <dl>
          <Fact k="Climate" v={f.climate} /><Fact k="Terrain" v={f.terrain} /><Fact k="Highest point" v={f.high} />
          <Fact k="Coastline" v={c.landlocked ? 'Landlocked' : short(f.coast)} /><Fact k="Natural resources" v={f.resources} />
          <Fact k="Natural hazards" v={f.hazards} /><Fact k="States and regions" v={admin?.states.length} />
          <Fact k="Neighbours" v={c.borders?.length ? c.borders.map((b: string) => SHAPE_NAMES[b] ?? b).join(', ') : 'No land borders'} />
        </dl>
      </section>

      <section className="cp-block">
        <h2>The people</h2>
        <div className="cp-cols"><Bars title="Religions" text={f.religions} /><Bars title="Languages" text={f.languages || values(c.languages).join(', ')} /><Bars title="Communities" text={f.ethnic} /></div>
        <dl><Fact k="Called" v={c.demonyms?.eng?.m} /><Fact k="Median age" v={short(f.age)} /><Fact k="Living in cities" v={short(f.urban)} /><Fact k="Can read and write" v={short(f.literacy)} /><Fact k="Online" v={short(f.internet)} /><Fact k="Population change a year" v={short(f.growth)} /></dl>
      </section>

      <section className="cp-block cp-flag">
        <img src={flag} alt="" className="rv" />
        <h2>The nation</h2>
        {f.flag && <p className="rv">{f.flag}</p>}
        <dl><Fact k="Capital" v={capital} /><Fact k="Government" v={f.government} /><Fact k="Independence" v={f.independence} /><Fact k="National day" v={f.holiday} /><Fact k="Symbols" v={f.symbols} /><Fact k="United Nations" v={c.unMember ? 'Member' : 'Not a member'} /></dl>
      </section>

      <section className="cp-block">
        <h2>Work and money</h2>
        <dl><Fact k="Currency" v={money} /><Fact k="Economy size (purchasing power)" v={short(f.gdp)} /><Fact k="Yearly growth" v={short(f.rate)} /><Fact k="Industries" v={f.industries} /><Fact k="Farming" v={short(f.farm)} /><Fact k="Sells to the world" v={short(f.exports)} /><Fact k="Biggest buyers" v={short(f.partners)} />
          <Fact k="Dialling code" v={c.idd?.root && `${c.idd.root}${c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : ''}`} /><Fact k="Web address" v={c.tld?.[0]} /></dl>
      </section>
    </div>
  );
}
import all from 'world-countries';
const SHAPE_NAMES: Record<string, string> = Object.fromEntries((all as any[]).map((x) => [x.cca3, x.name.common]));
