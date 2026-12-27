import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { model } from '../globe/models';
import { ground, inArea, mask, outline, wms } from '../globe/detail';
import { SHAPES, iconMaterial } from '../globe/icons';
import { FEEDS, setWebcamCountry, type Mark, type Pos } from '../globe/feeds';

export type Stage = { group: THREE.Group; cam: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; live: boolean; hit: boolean; focus: null | (() => THREE.Vector3); chase: boolean; area: any; goTo: THREE.Vector3 | null };
const at = ({ lat, lng, alt = 0 }: Pos) => new THREE.Vector3().setFromSphericalCoords(1.012 + Math.max(0, alt) / 6371, THREE.MathUtils.degToRad(90 - lat), THREE.MathUtils.degToRad(lng + 90));
/** True when the planet isn't between the camera and the point. */
const seen = (p: THREE.Vector3, cam: THREE.Vector3) => {
  const d = p.clone().sub(cam);
  return cam.clone().addScaledVector(d, THREE.MathUtils.clamp(-cam.dot(d) / d.lengthSq(), 0, 1)).lengthSq() > 0.998;
};

/** Where the sun is overhead right now (good to a few degrees). */
export const subsolar = (d = new Date()): [number, number] => {
  const day = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  return [(12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365)];
};

/** A point a little way along the heading, used to turn planes and ships. */
const nose = (m: Mark) => {
  if (m.heading == null) return at(m);
  const h = THREE.MathUtils.degToRad(m.heading);
  return at({ lat: m.lat + 0.3 * Math.cos(h), lng: m.lng + (0.3 * Math.sin(h)) / Math.max(0.1, Math.cos(THREE.MathUtils.degToRad(m.lat))), alt: m.alt });
};

export const Intel = ({ stage, hidden, country, place, onOpen }: { stage: Stage; hidden: boolean; country: any; place: string; onOpen: (r: any) => void }) => {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.entries(FEEDS).map(([k, f]) => [k, !!f.on])));
  const [status, setStatus] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(() => window.innerWidth >= 640);
  const [sun, setSun] = useState(false);
  const [info, setInfo] = useState<Mark | null>(null);
  const [playing, setPlaying] = useState('');
  const [sky, setSky] = useState('');
  const [news, setNews] = useState<any[]>([]);
  const [from, setFrom] = useState<Mark | null>(null);
  const [road, setRoad] = useState('');
  const data = useRef<Record<string, { marks: Mark[]; points: THREE.Points; at: number }>>({});
  const busy = useRef<Record<string, boolean>>({});
  const want = useRef(on);
  want.current = on;
  const path = useRef<THREE.Line>();
  const audio = useRef<HTMLAudioElement>();

  const [, setBeat] = useState(0);
  const [over, setOver] = useState('');
  const [view, setView] = useState('');
  const border = useRef<any>(null);
  const region = useRef<any>(null);
  const craft = useRef<THREE.Object3D>();
  const within = (m: Pos) => {
    const r = region.current;
    if (!r) return true;
    const [w, s, e, n] = r.box;
    return m.lat >= s && m.lat <= n && m.lng >= w && m.lng <= e && inArea(r.area, m.lng, m.lat);
  };
  /** Hide everything outside the selected country and count what is left. */
  const filter = () => {
    const counts: string[] = [];
    Object.entries(data.current).forEach(([key, l]) => {
      const show = l.points.geometry.attributes.show as THREE.BufferAttribute | undefined;
      if (!show || key === 'satellites') return;
      let n = 0;
      // show one camera per patch of ground, more as you zoom in
      const cell = Math.max(0.003, (stage.cam.position.length() - 1) * 1.5), used = new Set<string>();
      l.marks.forEach((m, i) => {
        let yes = within(m);
        n += +yes;
        if (yes && key === 'cameras') { const k = `${Math.round(m.lat / cell)},${Math.round(m.lng / cell)}`; yes = !used.has(k); used.add(k); }
        show.setX(i, +yes);
      });
      show.needsUpdate = true;
      counts.push(`${n.toLocaleString()} ${FEEDS[key].label.toLowerCase()}`);
    });
    setOver(region.current ? counts.join(', ') : '');
  };
  const unfollow = () => {
    stage.focus = null;
    if (craft.current) { stage.group.remove(craft.current); craft.current = undefined; }
  };
  const follow = (m: Mark) => {
    if (!m.move) return;
    const body = model(!m.orbit ? 'plane' : m.title.startsWith('ISS') ? 'iss' : 'sat');
    stage.group.add(body);
    craft.current = body;
    stage.chase = true;
    stage.focus = () => {
      const p = m.move!(new Date());
      if (p) Object.assign(m, p);
      const v = at(m), next = m.orbit ? m.move!(new Date(Date.now() + 10000)) : null;
      body.position.copy(v);
      body.up.copy(v).normalize();
      body.lookAt(next ? at(next) : nose(m));
      return v;
    };
  };
  const say = (key: string, text: string) => setStatus((s) => ({ ...s, [key]: text }));
  const drop = (key: string) => {
    const l = data.current[key];
    if (!l) return;
    stage.group.remove(l.points); l.points.geometry.dispose(); (l.points.material as THREE.Material).dispose();
    delete data.current[key];
  };
  const load = async (key: string) => {
    if (busy.current[key]) return;
    busy.current[key] = true;
    const { load, color, lines } = FEEDS[key];
    if (!data.current[key]) say(key, 'Loading');
    try {
      const marks = await load();
      const segments = await lines?.();
      if (!want.current[key]) return;
      // new data replaces the geometry in place, so dots never blink out
      const geometry = new THREE.BufferGeometry().setFromPoints((segments ?? marks).map(at));
      if (!segments) {
        geometry.setAttribute('ahead', new THREE.BufferGeometry().setFromPoints(marks.map(nose)).getAttribute('position') ?? new THREE.Float32BufferAttribute([], 3));
        geometry.setAttribute('tint', new THREE.Float32BufferAttribute(marks.flatMap((m) => new THREE.Color(m.tint ?? color).toArray()), 3));
      }
      const old = data.current[key];
      if (old) { old.points.geometry.dispose(); old.points.geometry = geometry; old.marks = marks; old.at = Date.now(); }
      else {
        const points = (segments
          ? new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }))
          : new THREE.Points(geometry, iconMaterial(key, stage.canvas.width / (stage.canvas.clientWidth || 1)))) as THREE.Points;
        points.frustumCulled = false;
        stage.group.add(points);
        data.current[key] = { marks, points, at: Date.now() };
      }
      if (!segments) geometry.setAttribute('show', new THREE.Float32BufferAttribute(marks.map(() => 1), 1));
      filter();
      say(key, segments ? 'Shown' : marks.length.toLocaleString());
    } catch {
      if (data.current[key]) data.current[key].at = Date.now();
      else say(key, 'Unavailable');
    } finally {
      busy.current[key] = false;
    }
  };
  const clearPath = () => { if (path.current) { stage.group.remove(path.current); path.current.geometry.dispose(); path.current = undefined; } };
  const pick = (m: Mark | null) => {
    clearPath();
    setRoad('');
    setView('');
    setInfo(m);
    unfollow();
    if (m) follow(m);
    if (!m?.orbit || !m.move) return;
    const pts = Array.from({ length: 181 }, (_, i) => m.move!(new Date(Date.now() + (i / 180) * m.orbit! * 60000))).filter(Boolean) as Pos[];
    path.current = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(at)), new THREE.LineBasicMaterial({ color: '#7cc4ff', transparent: true, opacity: 0.7 }));
    stage.group.add(path.current);
  };
  const street = async (m: Mark) => {
    const r = await fetch(`/api/photo?lat=${m.lat}&lng=${m.lng}`).then((x) => x.json()).catch(() => null);
    const img = r?.data?.[0]?.thumb_1024_url;
    setInfo((now) => (now === m ? { ...m, img, note: `${m.note}. ${img ? 'Photo: Mapillary' : 'No street photo available here'}` } : now));
  };
  const route = async (a: Mark, b: Mark) => {
    clearPath();
    setRoad('Finding a route');
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=simplified&geometries=geojson`).then((x) => x.json()).catch(() => null);
    const best = r?.routes?.[0];
    if (!best) { setRoad('No road route found'); return; }
    clearPath();
    path.current = new THREE.Line(new THREE.BufferGeometry().setFromPoints(best.geometry.coordinates.map(([lng, lat]: number[]) => at({ lat, lng }))), new THREE.LineBasicMaterial({ color: '#ffe27a' }));
    stage.group.add(path.current);
    setRoad(`${Math.round(best.distance / 1000).toLocaleString()} km, about ${Math.round(best.duration / 3600)} h by car (OSRM)`);
  };
  const toggle = (key: string) => {
    want.current = { ...on, [key]: !on[key] };
    setOn(want.current); pick(null);
    if (want.current[key]) load(key); else drop(key);
  };
  const play = (url: string) => {
    audio.current ??= new Audio();
    if (playing === url) { audio.current.pause(); setPlaying(''); return; }
    audio.current.src = url;
    setPlaying(url);
    audio.current.play().catch(() => setPlaying(''));
  };

  useEffect(() => {
    Object.keys(FEEDS).forEach((k) => want.current[k] && load(k));
    let beat = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      setBeat(++beat);
      if (want.current.cameras || (region.current && beat % 10 === 0)) filter();
      const now = new Date();
      Object.entries(data.current).forEach(([key, l]) => {
        if (now.getTime() - l.at > FEEDS[key].every) load(key);
        if (!l.marks[0]?.move) return;
        const a = l.points.geometry.attributes.position as THREE.BufferAttribute;
        const ahead = l.points.geometry.attributes.ahead as THREE.BufferAttribute;
        l.marks.forEach((m, i) => {
          const p = m.move?.(now);
          if (!p) return;
          Object.assign(m, p);
          const v = at(m);
          a.setXYZ(i, v.x, v.y, v.z);
          const n = nose(m);
          ahead.setXYZ(i, n.x, n.y, n.z);
        });
        a.needsUpdate = ahead.needsUpdate = true;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    let down = [0, 0];
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY]; stage.hit = false; };
    const release = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { stage.chase = false; return; }
      if (!stage.group.visible) return;
      const b = stage.canvas.getBoundingClientRect();
      let best: Mark | null = null, near = 14;
      Object.values(data.current).forEach(({ marks }) => marks.forEach((m) => {
        const p = at(m);
        if ((!m.orbit && !within(m)) || !seen(p, stage.cam.position)) return;
        p.project(stage.cam);
        const d = Math.hypot(((p.x + 1) / 2) * b.width + b.left - e.clientX, ((1 - p.y) / 2) * b.height + b.top - e.clientY);
        if (d < near) { near = d; best = m; }
      }));
      stage.hit = !!best;
      pick(best);
    };
    // capture on the parent so this runs before the globe's own click handling
    const host = stage.canvas.parentElement!;
    host.addEventListener('pointerdown', press, true);
    host.addEventListener('pointerup', release, true);
    return () => { host.removeEventListener('pointerdown', press, true); host.removeEventListener('pointerup', release, true); clearPath(); unfollow(); Object.keys(data.current).forEach(drop); audio.current?.pause(); stage.live = false; };
  }, [stage]);

  useEffect(() => {
    const points: number[][] = stage.area?.flat() ?? [];
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    region.current = country && stage.area ? { area: stage.area, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] } : null;
    filter();
    setWebcamCountry(country?.cca2 ?? '');
    if (want.current.cameras) load('cameras');
    if (!region.current) return;
    const line = outline(region.current.area, stage.canvas.clientWidth, stage.canvas.clientHeight);
    border.current = line;
    const shade = mask(stage.area);
    stage.group.add(line, shade);
    let land: Awaited<ReturnType<typeof ground>> | null = null, live = true;
    const pixel = (2 * Math.tan(THREE.MathUtils.degToRad(stage.cam.fov / 2))) / stage.canvas.clientHeight;
    ground(country.cca3, stage.area, pixel).then((made) => { if (!live) { made.dispose(); return; } land = made; stage.group.add(made.group); });
    const id = setInterval(() => land?.update(stage.cam.position.length()), 150);
    return () => {
      live = false; clearInterval(id);
      stage.group.remove(line, shade); line.geometry.dispose(); line.material.dispose();
      shade.geometry.dispose(); shade.material.map?.dispose(); shade.material.dispose();
      if (land) { stage.group.remove(land.group); land.dispose(); }
    };
  }, [country, place]);

  useEffect(() => {
    setSky('');
    setNews([]);
    if (!country?.latlng) return;
    let current = true;
    const [lat, lng] = country.latlng;
    fetch(`https://api.gdeltproject.org/api/v2/doc/doc?query=sourcecountry:${country.name.common.replace(/[^a-z]/gi, '')}%20sourcelang:english&mode=artlist&format=json&maxrecords=4&sort=datedesc`)
      .then((r) => r.json()).then((d) => current && setNews(d.articles ?? [])).catch(() => {});
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,wind_speed_10m,cloud_cover`)
      .then((r) => r.json())
      .then(({ current: c }) => current && setSky(`${Math.round(c.temperature_2m)} °C, wind ${Math.round(c.wind_speed_10m)} km/h, cloud ${c.cloud_cover}%`))
      .catch(() => current && setSky('Weather unavailable'));
    return () => { current = false; };
  }, [country]);

  if (hidden) return null;
  const box = 'pointer-events-auto rounded-2xl border border-white/10 bg-[#041a2b]/80 backdrop-blur-xl';
  const row = 'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-white/10';
  return (
    <div className="pointer-events-none absolute left-3 top-36 flex max-h-[calc(100%-15rem)] w-60 flex-col gap-2 text-sm sm:left-6">
      <div className={`${box} min-h-0 overflow-y-auto p-1.5`}>
        <button aria-expanded={open} onClick={() => setOpen(!open)} className={`${row} font-semibold`}>Live layers<span className="ml-auto text-white/60">{open ? 'Hide' : 'Show'}</span></button>
        {open && Object.entries(FEEDS).map(([key, f]) => (
          <button key={key} aria-pressed={!!on[key]} onClick={() => toggle(key)} className={`${row} ${on[key] ? '' : 'text-white/55'}`}>
            <svg viewBox="0 0 64 64" aria-hidden="true" className="h-3.5 w-3.5 shrink-0" fill={on[key] ? f.color : 'none'} stroke={f.color} strokeWidth="4">{SHAPES[key] ? <path d={SHAPES[key][0]} fillRule="evenodd" /> : <path d="M4 48C20 8 44 56 60 16" fill="none" />}</svg>{f.label}
            {on[key] && <span className="ml-auto text-xs tabular-nums text-white/60">{status[key]}</span>}
          </button>
        ))}
        {open && on.satellites && <button onClick={() => { const iss = data.current.satellites?.marks.find((m) => m.title.startsWith('ISS')); if (iss) pick(iss); }} className={row}>Go to the ISS</button>}
        {open && <button aria-pressed={sun} onClick={() => { stage.live = !sun; setSun(!sun); }} className={`${row} ${sun ? '' : 'text-white/55'}`}>Live daylight<span className="ml-auto text-xs">{sun ? 'On' : 'Off'}</span></button>}
      </div>
      {on.cameras && !info && data.current.cameras && (
        <div className={`${box} grid shrink-0 grid-cols-2 gap-1.5 p-1.5`}>
          {[...new Map(data.current.cameras.marks.filter(within).map((m) => [m.country, m])).values()].map((m) => (
            <button key={m.country} onClick={() => { pick(m); stage.goTo = at(m); }} className="text-left text-xs">
              <img src={m.img} alt={m.title} loading="lazy" className="aspect-video w-full rounded-lg object-cover" />{m.country}
            </button>
          ))}
        </div>
      )}
      {over && <p className={`${box} px-3 py-2 text-xs`}>Over {place || country?.name.common} now: {over}</p>}
      {sky && <p className={`${box} px-3 py-2 text-xs`}>Central {country.name.common}: {sky} (Open-Meteo)</p>}
      {news.length > 0 && (
        <div className={`${box} max-h-40 overflow-y-auto px-3 py-2 text-xs`}>
          <p className="font-semibold">News from {country.name.common} (GDELT)</p>
          {news.map((n) => <a key={n.url} href={n.url} target="_blank" rel="noreferrer" className="mt-1.5 block text-white/75 hover:text-white">{n.title}</a>)}
        </div>
      )}
      {playing && <button onClick={() => play(playing)} className={`${box} px-3 py-2`}>Stop radio</button>}
      {info && (
        <div className={`${box} p-3`}>
          <p className="font-semibold">{info.title}</p>
          <p className="mt-1 text-xs text-white/70">{info.note}</p>
          {info.move && (
            <dl className="mt-2 grid grid-cols-2 gap-x-2 text-xs tabular-nums">
              <dt className="text-white/60">Latitude</dt><dd>{info.lat.toFixed(3)}°</dd>
              <dt className="text-white/60">Longitude</dt><dd>{info.lng.toFixed(3)}°</dd>
              <dt className="text-white/60">Altitude</dt><dd>{(info.alt ?? 0).toFixed(1)} km</dd>
              {info.orbit && <><dt className="text-white/60">Speed</dt><dd>{Math.round((2 * Math.PI * (6371 + (info.alt ?? 0)) * 60) / info.orbit).toLocaleString()} km/h</dd><dt className="text-white/60">One orbit</dt><dd>{Math.round(info.orbit)} min</dd></>}
            </dl>
          )}
          {info.move && <button onClick={() => { stage.chase = true; }} className="mr-4 mt-2 text-[#7cc4ff]">Follow</button>}
          <button onClick={() => {
            const day = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
            setView(view ? '' : wms('VIIRS_SNPP_CorrectedReflectance_TrueColor', Math.max(-90, info.lat - 3), info.lng - 3, Math.min(90, info.lat + 3), info.lng + 3, 480, `&TIME=${day}`));
          }} className="mr-4 mt-2 text-[#7cc4ff]">{view ? 'Hide satellite view' : 'Satellite view'}</button>
          {view && <figure className="mt-2"><img src={view} alt="Satellite image of the area below" className="w-full rounded-lg" /><figcaption className="mt-1 text-xs text-white/60">The area below, photographed yesterday (NASA GIBS). Dark gaps mean no pass or night.</figcaption></figure>}
          {info.img && <img src={info.img} alt={info.title} className="mt-2 w-full rounded-lg" />}
          {info.audio && <button onClick={() => play(info.audio!)} className="mr-4 mt-2 text-[#7cc4ff]">{playing === info.audio ? 'Pause' : 'Listen'}</button>}
          {info.open && <button onClick={() => onOpen({ kind: 'country', countryId: info.open.countryId, continentId: info.open.continentId })} className="mr-4 mt-2 text-[#7cc4ff]">Open country</button>}
          {info.open && !info.img && <button onClick={() => street(info)} className="mr-4 mt-2 text-[#7cc4ff]">Street photo</button>}
          {!info.move && (from && from.title !== info.title
            ? <button onClick={() => route(from, info)} className="mr-4 mt-2 text-[#7cc4ff]">Route from {from.title}</button>
            : <button onClick={() => setFrom(info)} className="mr-4 mt-2 text-[#7cc4ff]">{from ? 'Start set' : 'Start route here'}</button>)}
          {road && <p className="mt-1 text-xs">{road}</p>}
          <button onClick={() => pick(null)} className="mt-2 text-white/60">Close</button>
        </div>
      )}
    </div>
  );
};
