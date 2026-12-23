import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoCentroid, geoContains } from 'd3-geo';
import { COUNTRIES, continentOf } from './Showcase';
import { PLANETS, buildSolar, longitude, size } from '../utils/solar';
import { sky } from '../utils/space';
import { SHAPES, useAdmin } from '../utils/data';

const vec = (lng: number, lat: number, r = 1) => new THREE.Vector3().setFromSphericalCoords(r, THREE.MathUtils.degToRad(90 - lat), THREE.MathUtils.degToRad(lng + 90));
const lines = (rings: [number, number][][], color: string, r: number, opacity: number) => {
  const p: THREE.Vector3[] = [];
  rings.forEach((ring) => ring.slice(1).forEach((c, i) => p.push(vec(ring[i][0], ring[i][1], r), vec(c[0], c[1], r))));
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
};
const CENTRES: Record<string, [number, number]> = { africa: [20, 3], asia: [90, 35], europe: [15, 52], 'north-america': [-100, 45], 'south-america': [-60, -18], oceania: [140, -25], antarctica: [0, -85] };
const lookup = (f: any) => COUNTRIES.find((c) => c.ccn3 === f?.id || c.name.common === f?.properties.name);

const Hud = ({ i }: { i: number }) => {
  const [name, km, au, period, , , day, temp, g, mass, esc, moons, main] = PLANETS[i];
  const rows: [string, string][][] = [
    [['Mean radius', `${km.toLocaleString()} km`], ['Mass', `${mass} ×10²⁴ kg`], ['Surface gravity', `${g} m/s²`], ['Escape velocity', `${esc} km/s`], ['Mean temperature', `${temp} °C`], ['Rotation period', day]],
    [['Distance from Sun', `${au} AU`], ['Orbital period', `${period.toLocaleString()} days`], ['Orbital speed', `${((2 * Math.PI * au * 149597870) / (period * 86400)).toFixed(2)} km/s`], ['Sunlight delay', `${((au * 499) / 60).toFixed(1)} min`], ['Mean longitude today', `${longitude(i).toFixed(1)}°`], ['Size vs Earth', `${(size(km) ** 2).toFixed(2)}×`]],
  ];
  return (
    <div key={name} className="pointer-events-none absolute inset-x-3 top-32 flex justify-between gap-3 font-mono text-xs sm:inset-x-6 sm:text-sm">
      {rows.map((col, c) => (
        <div key={c} className={`w-44 border-[#7cc4ff]/60 sm:w-64 ${c ? 'border-r pr-3 text-right' : 'border-l pl-3'}`}>
          <h2 className="mb-2 font-serif text-3xl sm:text-5xl">{c ? 'Orbit' : name}</h2>
          {col.map(([a, b]) => <p key={a} className="border-b border-white/10 py-1"><span className="block text-[#7cc4ff]">{a}</span>{b}</p>)}
          {c === 0 && <p className="py-2">Known moons: {moons}{main && <span className="block text-white/60">Shown: {main.split(',').join(', ')}</span>}</p>}
        </div>
      ))}
    </div>
  );
};

export const GlobeView = ({ focusContinent, onOpenRegionMap }: { focusContinent?: string | null; onOpenRegionMap: (r: any) => void }) => {
  const host = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<{ show: (a: any) => void; zoom: (k: number) => void; select: (i: number | null) => void; grow: (k: number) => void; home: () => void } | null>(null);
  const [picked, setPicked] = useState<any>(null);
  const [near, setNear] = useState<any>(null);
  const [planet, setPlanet] = useState<number | null>(null);
  const [far, setFar] = useState(false);
  const [grow, setGrow] = useState(1);
  const active = picked ?? near;
  const admin = useAdmin(active?.cca3);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(35, 1, 0.01, 6000);
    cam.position.copy(vec(...(CENTRES[focusContinent ?? ''] ?? [70, 20]), 4));
    const loader = new THREE.TextureLoader();
    const tex = (f: string, srgb = false) => { const t = loader.load(`/earth/${f}`); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
    const sunDir = new THREE.Vector3();
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 160), new THREE.ShaderMaterial({
      uniforms: { day: { value: tex('earth_day_4096.jpg', true) }, night: { value: tex('earth_night_4096.jpg', true) }, sun: { value: sunDir } },
      vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 e; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); e=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'uniform sampler2D day; uniform sampler2D night; uniform vec3 sun; varying vec2 u; varying vec3 n; varying vec3 e; void main(){ float l=dot(n,sun); vec3 d=texture2D(day,u).rgb; vec3 c=mix(d*0.22+texture2D(night,u).rgb*1.4, d*(0.35+max(l,0.)*1.1), smoothstep(-0.15,0.25,l)); float rim=pow(1.-max(dot(n,e),0.),3.); c+=vec3(0.15,0.4,0.9)*rim*(0.25+max(l,0.)); gl_FragColor=vec4(c,1.); #include <colorspace_fragment>\n }'.replace(' #include', '\n#include'),
    }));
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.008, 96, 96), new THREE.MeshLambertMaterial({ map: tex('earth_clouds_1024.png', true), transparent: true, depthWrite: false }));
    const borders = lines(SHAPES.flatMap((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat())), '#dbeefe', 1.002, 0.35);
    const stars = sky();
    const sun = new THREE.DirectionalLight('#fff6ea', 2.2);
    scene.add(earth, clouds, borders, stars, sun, new THREE.AmbientLight('#9cc4ff', 0.8));
    const controls = new OrbitControls(cam, renderer.domElement);
    Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 1.15, maxDistance: 800, zoomSpeed: 0.7 });
    const solar = buildSolar(scene);
    sunDir.copy(solar.sunPos).normalize();
    const last = new THREE.Vector3().copy(cam.position);
    let sel: number | null = null, k = 1, fly = 0;
    const dist = () => cam.position.distanceTo(controls.target);

    const names = document.createElement('div');
    names.className = 'pointer-events-none absolute inset-0 overflow-hidden';
    el.appendChild(names);
    let tags: { d: HTMLSpanElement; p: THREE.Vector3 }[] = [];
    let states: THREE.LineSegments | null = null, data: any = null, goal: THREE.Vector3 | null = null;
    const clear = () => { if (states) { scene.remove(states); states.geometry.dispose(); states = null; } };
    api.current = {
      show: (d) => { clear(); data = d; names.textContent = ''; tags = []; if (d) {
        tags = d.states.filter((st: any) => st.n && st.r.length).map((st: any) => {
          const ring: [number, number][] = st.r.reduce((x: any, y: any) => (y.length > x.length ? y : x));
          const mid = ring.reduce((m, c) => m.add(vec(c[0], c[1])), new THREE.Vector3()).normalize().multiplyScalar(1.004);
          const span = document.createElement('span');
          span.textContent = st.n;
          span.style.cssText = 'position:absolute;left:0;top:0;display:none;white-space:nowrap;font:600 12px system-ui;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000';
          names.appendChild(span);
          return { d: span, p: mid, size: ring.length };
        }).sort((x: any, y: any) => y.size - x.size); states = lines(d.states.flatMap((s: any) => s.r), '#ffd98a', 1.003, 0.9); scene.add(states); } },
      zoom: (f) => { fly = THREE.MathUtils.clamp(dist() * f, controls.minDistance, 800); },
      select: (i) => { sel = i; setPlanet(i); setPicked(null); goal = null; fly = i === null ? 320 : solar.planets[i].r * k * (PLANETS[i][12] ? 13 : 5); controls.minDistance = i === null ? 1.25 : solar.planets[i].r * k * 1.8; },
      grow: (v) => { k = v; if (sel !== null) api.current!.select(sel); },
      home: () => { sel = null; setPlanet(null); controls.minDistance = 1.25; fly = 3.6; },
    };
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.fov = cam.aspect < 1 ? 55 : 35; cam.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);

    const ray = new THREE.Raycaster();
    let down = [0, 0];
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; goal = null; fly = 0; };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const b = renderer.domElement.getBoundingClientRect();
      if (dist() > 25) {
        const hits = PLANETS.map((_, i) => { const v = solar.world(i).project(cam); return [i, Math.hypot(((v.x + 1) / 2) * b.width + b.left - e.clientX, ((1 - v.y) / 2) * b.height + b.top - e.clientY), v.z]; }).filter((h) => h[1] < 34 && h[2] < 1).sort((x, y) => x[1] - y[1]);
        if (!hits[0]) api.current!.select(null);
        else if (hits[0][0] === 2) api.current!.home();
        else api.current!.select(hits[0][0]);
        return;
      }
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const hit = ray.intersectObject(earth)[0]?.point.normalize();
      if (!hit) return;
      const f = SHAPES.find((s) => geoContains(s, [THREE.MathUtils.radToDeg(Math.atan2(-hit.z, hit.x)), THREE.MathUtils.radToDeg(Math.asin(hit.y))]));
      const c = lookup(f);
      setPicked(c ?? null);
      if (c) goal = vec(...(geoCentroid(f) as [number, number]), c.area > 3e6 ? 2.4 : 1.7);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', () => { goal = null; fly = 0; });

    let frame = 0, n = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (goal) { const len = THREE.MathUtils.lerp(cam.position.length(), goal.length(), 0.06); cam.position.lerp(goal, 0.06).setLength(len); if (cam.position.distanceTo(goal) < 0.005) goal = null; }
      const want = sel !== null ? solar.world(sel) : solar.sunPos.clone().multiplyScalar(THREE.MathUtils.smoothstep(dist(), 40, 300));
      const shift = want.sub(controls.target).multiplyScalar(0.07);
      controls.target.add(shift); cam.position.add(shift);
      if (fly) { const len = THREE.MathUtils.lerp(dist(), fly, 0.05); cam.position.sub(controls.target).setLength(len).add(controls.target); if (Math.abs(len - fly) < fly * 0.005) fly = 0; }
      const d = dist();
      const t = THREE.MathUtils.smoothstep(d, 5, 70) || 0;
      const solarT = sel !== null ? 1 : t;
      solar.update(solarT, k, performance.now(), cam.position.distanceTo(last));
      last.copy(cam.position);
      stars.position.copy(cam.position);
      earth.scale.setScalar(THREE.MathUtils.lerp(1, k, solarT));
      clouds.scale.copy(earth.scale);
      borders.visible = solarT < 0.2;
      if (states) states.visible = solarT < 0.2;
      controls.rotateSpeed = sel !== null ? 0.6 : THREE.MathUtils.clamp((d - 1) * 0.35, 0.08, 0.8);
      controls.update();
      clouds.rotation.y += 0.00012;
      (clouds.material as THREE.MeshLambertMaterial).opacity = THREE.MathUtils.clamp(d - 1.8, 0, 0.8);
      sun.intensity = 2.2 * (1 - solarT);
      sun.position.copy(sunDir);
      if (++n % 20 === 0) {
        const u = cam.position.clone().normalize();
        const p: [number, number] = [THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x)), THREE.MathUtils.radToDeg(Math.asin(u.y))];
        setFar(d > 30 || sel !== null);
        setNear(sel === null && d < 2 ? lookup(SHAPES.find((s) => geoContains(s, p))) ?? null : null);
      }
      renderer.render(scene, cam);
      if (n % 4 === 0) {
        const used: number[][] = [];
        tags.forEach((o) => {
          const q = o.p.clone().project(cam);
          const x = ((q.x + 1) / 2) * el.clientWidth, y = ((1 - q.y) / 2) * el.clientHeight, w = o.d.textContent!.length * 7;
          const ok = d < 2.6 && solarT < 0.1 && o.p.dot(cam.position) > 1.1 && !used.some((z) => Math.abs(z[0] - x) < (z[2] + w) / 2 && Math.abs(z[1] - y) < 15);
          if (ok) used.push([x, y, w]);
          o.d.style.display = ok ? 'block' : 'none';
          o.d.style.transform = `translate(${x - w / 2}px, ${y - 7}px)`;
        });
      }
      labels.current.forEach((l, i) => {
        if (!l) return;
        const q = solar.world(i).project(cam);
        l.style.display = solarT > 0.5 && q.z < 1 && sel === null ? 'block' : 'none';
        l.style.transform = `translate(${((q.x + 1) / 2) * el.clientWidth + 10}px, ${((1 - q.y) / 2) * el.clientHeight - 10}px)`;
      });
      const cap = data?.capital, pin = tag.current!;
      const v = cap && vec(cap.at[0], cap.at[1], 1.004);
      const front = v && solarT < 0.1 && v.dot(cam.position) > 1;
      pin.style.display = front ? 'block' : 'none';
      if (front) { v.project(cam); pin.style.transform = `translate(${((v.x + 1) / 2) * el.clientWidth}px, ${((1 - v.y) / 2) * el.clientHeight}px)`; pin.lastElementChild!.textContent = cap.n; }
    };
    tick();
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); names.remove(); };
  }, [focusContinent]);
  useEffect(() => api.current?.show(admin), [admin]);

  return (
    <div data-nav-dark data-lenis-prevent className="fixed inset-0 bg-[radial-gradient(circle_at_50%_45%,#0d3a63,#051a31_45%,#01060e)] text-white">
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      <div ref={tag} className="pointer-events-none absolute left-0 top-0 hidden"><span className="absolute -left-2 -top-2 h-4 w-4 animate-ping rounded-full bg-[#ffd98a]" /><span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-[#ffd98a]" /><span className="absolute left-3 -top-3 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-sm font-semibold" /></div>
      {PLANETS.map((q, i) => (
        <button key={q[0]} ref={(n) => { labels.current[i] = n; }} onClick={() => api.current?.select(i)} className="absolute left-0 top-0 hidden whitespace-nowrap text-left font-mono text-xs text-[#bfe2ff]"><b className="block text-sm text-white">{q[0]}</b>{q[2]} AU · {((2 * Math.PI * q[2] * 149597870) / (q[3] * 86400)).toFixed(1)} km/s</button>
      ))}
      {far && (
        <div className="absolute inset-x-0 bottom-20 flex flex-col items-center gap-3 px-4">
          <label className="flex items-center gap-3 rounded-full bg-black/60 px-5 py-2 text-sm">Planet size <input type="range" min="0.3" max="3.5" step="0.1" value={grow} onChange={(e) => { setGrow(+e.target.value); api.current?.grow(+e.target.value); }} /> {grow.toFixed(1)}×</label>
          <p className="text-xs text-white/60">Click a planet to visit it. Click empty space to pull back. Click Earth to go home.</p>
        </div>
      )}
      {planet !== null && <Hud i={planet} />}
      <p className="pointer-events-none absolute left-6 top-24 text-sm text-white/70">{far ? 'Orbit distances compressed, sizes adjustable. Planet textures: Planet Pixel Emporium' : active ? `${active.name.common}: states and capital` : 'Drag to turn, click a country, zoom out for a surprise'}</p>
      <div className="absolute bottom-6 left-6 flex gap-2">{[['+', 0.75], ['−', 1.33]].map(([s, k]) => <button key={s} aria-label={s === '+' ? 'Zoom in' : 'Zoom out'} onClick={() => api.current?.zoom(k as number)} className="h-11 w-11 rounded-full border border-white/30 bg-black/40 text-xl">{s}</button>)}</div>
      {picked && (
        <aside key={picked.cca3} className="absolute inset-x-3 bottom-20 max-h-[55vh] animate-[in_.6s_ease] overflow-y-auto rounded-3xl border border-white/15 bg-[#041a2b]/80 backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-24 sm:max-h-none sm:w-96">
          <style>{'@keyframes in{from{opacity:0;transform:translateX(40px)}}'}</style>
          <img src={`https://flagcdn.com/w640/${picked.cca2.toLowerCase()}.png`} alt={`Flag of ${picked.name.common}`} className="h-40 w-full object-cover" />
          <div className="p-6">
            <h2 className="font-serif text-5xl leading-none">{picked.name.common}</h2>
            <p className="mt-3 text-[#7cc4ff]">{picked.subregion} · Capital {picked.capital?.[0] ?? 'none listed'}</p>
            
            <button onClick={() => onOpenRegionMap({ kind: 'country', countryId: picked.ccn3, countryName: picked.name.common, continentId: continentOf(picked) })} className="mt-6 w-full rounded-full bg-[#7cc4ff] py-3 font-semibold text-[#041a2b]">Open country</button>
            <button onClick={() => setPicked(null)} className="mt-2 w-full py-2 text-white/60">Close</button>
          </div>
        </aside>
      )}
    </div>
  );
};
