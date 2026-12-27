import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoCentroid, geoContains } from 'd3-geo';
import { COUNTRIES, continentOf } from './Showcase';
import { PLANETS, buildSolar, longitude, size } from '../utils/solar';
import { deepStars, sky } from '../utils/space';
import { realEarth } from '../globe/realEarth';
import { SHAPES, useAdmin } from '../utils/data';
import { earthSteady, loadEarth, warmMaps } from '../globe/googleMap';

import { detail } from '../globe/detail';
import { Intel, subsolar, type Stage } from './Intel';

const vec = (lng: number, lat: number, r = 1) => new THREE.Vector3().setFromSphericalCoords(r, THREE.MathUtils.degToRad(90 - lat), THREE.MathUtils.degToRad(lng + 90));
const lines = (rings: [number, number][][], color: string, r: number, opacity: number) => {
  const p: THREE.Vector3[] = [];
  rings.forEach((ring) => ring.slice(1).forEach((c, i) => p.push(vec(ring[i][0], ring[i][1], r), vec(c[0], c[1], r))));
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
};
const CENTRES: Record<string, [number, number]> = { africa: [20, 3], asia: [90, 35], europe: [15, 52], 'north-america': [-100, 45], 'south-america': [-60, -18], oceania: [140, -25], antarctica: [0, -85] };
// camera distances (globe radius = 1): prepare Google's globe, swap to it, swap back
const PREPARE = 3.5, HANDOFF = 1.45, RETURN = 1.52, EARTH_M = 6371000;
const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
// point-in-ring that ignores winding order and copes with the date line
const inside = (ring: [number, number][], lng: number, lat: number) => ring.reduce((hit, [x1, y1], i) => {
  const [x2, y2] = ring[(i || ring.length) - 1], a = wrap(x1 - lng), b = wrap(x2 - lng);
  return (y1 > lat) !== (y2 > lat) && a + ((lat - y1) / (y2 - y1)) * (b - a) > 0 ? !hit : hit;
}, false);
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
  const mapBox = useRef<HTMLDivElement>(null);
  const [mapOn, setMapOn] = useState(false);
  const [mapError, setMapError] = useState('');
  const goGlobe = useRef(() => {});
  const [place, setPlace] = useState('');
  const [auto, setAuto] = useState(() => { try { return localStorage.getItem('wander-auto-map') === 'on'; } catch { return false; } });
  const autoRef = useRef(auto);
  autoRef.current = auto;
  const toggleAuto = () => { setAuto(!auto); try { localStorage.setItem('wander-auto-map', auto ? 'off' : 'on'); } catch { /* not saved */ } };
  const [stage, setStage] = useState<Stage | null>(null);
  useEffect(() => { mapBox.current!.inert = !mapOn; }, [mapOn]);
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
    const globe = realEarth(renderer);
    const { surface: earth, clouds, atmosphere, sun: sunDir } = globe;
    const borders = lines(SHAPES.flatMap((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat())), '#dbeefe', 1.002, 0.2);
    const stars = sky();
    const layer: Stage = { group: new THREE.Group(), cam, canvas: renderer.domElement, live: false, hit: false, focus: null, chase: false, area: null, goTo: null };
    scene.add(layer.group);
    const patch = detail(scene);
    setStage(layer);
    scene.add(earth, clouds, atmosphere, borders, stars);
    const deep = deepStars();
    scene.add(deep.points);
    const controls = new OrbitControls(cam, renderer.domElement);
    Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 1.15, maxDistance: 800, zoomSpeed: 0.7 });
    const solar = buildSolar(scene);
    sunDir.copy(solar.sunPos).normalize();
    const last = new THREE.Vector3().copy(cam.position);
    let sel: number | null = null, k = 1, fly = 0;
    let face: THREE.Vector3 | null = null;
    const dist = () => cam.position.distanceTo(controls.target);

    // 'globe': ours is in charge and Google's follows it unseen. 'map': Google's is in charge.
    let mode: 'globe' | 'map' | 'blocked' = 'globe', alive = true;
    let g3: any = null, asked = false, closeSince = 0, synced = '', homing = false;
    const fail = (m: string) => { if (!alive) return; mode = 'blocked'; setMapOn(false); setMapError(m); };
    const prepare = () => {
      asked = true;
      loadEarth(mapBox.current!, fail).then((e) => { if (alive) g3 = e; }).catch((e: Error) => fail(e.message));
    };
    // same point, same distance, same lens, north up: the two globes overlap
    const follow = () => {
      const u = cam.position.clone().normalize();
      const lat = THREE.MathUtils.radToDeg(Math.asin(u.y)), lng = THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x));
      const range = (dist() - 1) * EARTH_M;
      const turn = ((((g3.heading ?? 0) + 180) % 360) + 360) % 360 - 180, tilt = g3.tilt ?? 0;
      const key = [lat, lng, range, cam.fov].map((v) => v.toFixed(4)).join();
      if (key === synced && Math.abs(turn) < 0.1 && tilt < 0.1) return;
      synced = key;
      Object.assign(g3, { center: { lat, lng, altitude: 0 }, range, fov: cam.fov, heading: turn * 0.85, tilt: tilt * 0.85 });
    };
    const takeBack = () => {
      const c = g3.center;
      controls.target.set(0, 0, 0);
      cam.position.copy(vec(c.lng, c.lat, 1 + g3.range / EARTH_M));
      goal = null; face = null; fly = homing ? 3 : 0; homing = false; synced = ''; mode = 'globe';
      setMapOn(false);
    };
    const flyMap = (range: number, ms: number) => g3.flyCameraTo({ endCamera: { center: g3.center, range, tilt: 0, heading: 0 }, durationMillis: ms });
    goGlobe.current = () => { if (mode === 'map') { homing = true; flyMap((RETURN - 1) * EARTH_M * 1.1, 2500); } };

    warmMaps().catch(() => {}); // script and 3D library only: no map load is used yet
    let pending: { lat: number; lng: number; span: number } | null = null;
    const openState = (o: Tag) => {
      const u = o.p.clone().normalize();
      layer.area = o.rings;
      setPlace(o.d.textContent ?? '');
      if (!autoRef.current) { goal = u.setLength(THREE.MathUtils.clamp(1 + o.span * 2.4, 1.03, 1.7)); fly = 0; face = null; return; }
      pending = { lat: THREE.MathUtils.radToDeg(Math.asin(u.y)), lng: THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x)), span: o.span };
      if (!asked) prepare();
      goal = u.setLength(1.38); fly = 0; face = null;
    };
    const names = document.createElement('div');
    names.className = 'pointer-events-none absolute inset-0 overflow-hidden';
    el.appendChild(names);
    type Tag = { d: HTMLSpanElement; p: THREE.Vector3; rings: [number, number][][]; span: number; size: number; w: number; x: number; y: number; on: boolean };
    let tags: Tag[] = [];
    let states: THREE.LineSegments | null = null, data: any = null, goal: THREE.Vector3 | null = null;
    const clear = () => { if (states) { scene.remove(states); states.geometry.dispose(); states = null; } };
    api.current = {
      show: (d) => { clear(); data = d; names.textContent = ''; tags = []; if (d) {
        tags = d.states.filter((st: any) => st.n && st.r.length).map((st: any) => {
          const ring: [number, number][] = st.r.reduce((x: any, y: any) => (y.length > x.length ? y : x));
          const mid = ring.reduce((m, c) => m.add(vec(c[0], c[1])), new THREE.Vector3()).normalize().multiplyScalar(1.004);
          const span = document.createElement('span');
          span.textContent = st.n;
          span.style.cssText = 'position:absolute;left:0;top:0;opacity:0;transition:opacity .25s;will-change:transform;white-space:nowrap;font:600 12px system-ui;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000';
          names.appendChild(span);
          return { d: span, p: mid, rings: st.r, span: Math.max(...ring.map((c) => vec(c[0], c[1]).angleTo(mid))), size: ring.length, w: st.n.length * 7, x: 0, y: 0, on: false };
        }).sort((x: any, y: any) => y.size - x.size); states = lines(d.states.flatMap((s: any) => s.r), '#ffd98a', 1.003, 0.9); scene.add(states); } },
      zoom: (f) => { if (mode === 'map') { flyMap(g3.range * (f < 1 ? 0.5 : 2), 500); return; } fly = THREE.MathUtils.clamp(sel === null && dist() < 2 ? 1 + (dist() - 1) * f : dist() * f, controls.minDistance, 800); },
      select: (i) => { face = i === null ? null : solar.sunPos.clone().sub(solar.world(i)).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.7).add(new THREE.Vector3(0, 0.32, 0)).normalize(); sel = i; setPlanet(i); setPicked(null); goal = null; fly = i === null ? 320 : solar.planets[i].r * k * (PLANETS[i][12] ? 13 : 5); controls.minDistance = i === null ? 1.25 : solar.planets[i].r * k * 1.8; },
      grow: (v) => { k = v; if (sel !== null) api.current!.select(sel); },
      home: () => { face = null; sel = null; setPlanet(null); controls.minDistance = 1.25; fly = 3.6; },
    };
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.fov = cam.aspect < 1 ? 55 : 35; cam.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);

    const ray = new THREE.Raycaster();
    let down = [0, 0];
    const onDown = (e: PointerEvent) => { pending = null; down = [e.clientX, e.clientY]; goal = null; fly = 0; face = null; };
    const onUp = (e: PointerEvent) => {
      if (layer.hit || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const b = renderer.domElement.getBoundingClientRect();
      if (dist() > 25) {
        const hits = PLANETS.map((_, i) => { const v = solar.world(i).project(cam); return [i, Math.hypot(((v.x + 1) / 2) * b.width + b.left - e.clientX, ((1 - v.y) / 2) * b.height + b.top - e.clientY), v.z]; }).filter((h) => h[1] < 34 && h[2] < 1).sort((x, y) => x[1] - y[1]);
        if (!hits[0]) api.current!.select(null);
        else if (hits[0][0] === 2) api.current!.home();
        else api.current!.select(hits[0][0]);
        return;
      }
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      // a state name, or anywhere inside a state whose borders are showing
      const px = e.clientX - b.left, py = e.clientY - b.top;
      const named = tags.find((o) => o.on && Math.abs(o.x - px) < o.w / 2 + 6 && Math.abs(o.y - py) < 12);
      if (named) return openState(named);
      const hit = ray.intersectObject(earth)[0]?.point.normalize();
      if (!hit) return;
      if (dist() < 2.6) {
        const lng = THREE.MathUtils.radToDeg(Math.atan2(-hit.z, hit.x)), lat = THREE.MathUtils.radToDeg(Math.asin(hit.y));
        const st = tags.find((o) => o.rings.some((r) => inside(r, lng, lat)));
        if (st) return openState(st);
      }
      const f = SHAPES.find((s) => geoContains(s, [THREE.MathUtils.radToDeg(Math.atan2(-hit.z, hit.x)), THREE.MathUtils.radToDeg(Math.asin(hit.y))]));
      const c = lookup(f);
      setPicked(c ?? null);
      layer.area = c ? (f!.geometry.type === 'Polygon' ? f!.geometry.coordinates : (f!.geometry as any).coordinates.flat()) : null;
      setPlace('');
      if (c) goal = vec(...(geoCentroid(f) as [number, number]), c.area > 3e6 ? 2.4 : 1.7);
    };
    const tip = document.createElement('div');
    tip.style.cssText = 'position:absolute;left:0;top:0;display:none;pointer-events:none;white-space:nowrap;padding:5px 12px;border-radius:999px;background:rgba(0,0,0,.75);border:1px solid rgba(255,255,255,.2);font:600 13px system-ui;color:#fff';
    el.appendChild(tip);
    let pointer: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => { const b = renderer.domElement.getBoundingClientRect(); pointer = e.pointerType === 'mouse' && !e.buttons ? { x: e.clientX - b.left, y: e.clientY - b.top } : null; };
    const onLeave = () => { pointer = null; };
    let glow: THREE.LineSegments | null = null, glowing: Tag | undefined;
    const hover = () => {
      let f: any = null;
      if (pointer && dist() < 8 && sel === null) {
        ray.setFromCamera(new THREE.Vector2((pointer.x / el.clientWidth) * 2 - 1, -(pointer.y / el.clientHeight) * 2 + 1), cam);
        const h = ray.intersectObject(earth)[0]?.point.normalize();
        if (h) f = SHAPES.find((s) => geoContains(s, [THREE.MathUtils.radToDeg(Math.atan2(-h.z, h.x)), THREE.MathUtils.radToDeg(Math.asin(h.y))])) ?? null;
      }
      // over a state, highlight the state instead of the whole country
      const h2 = f && tags.length ? ray.intersectObject(earth)[0]?.point.clone().normalize() : null;
      const state = h2 ? tags.find((o) => o.rings.some((r) => inside(r, THREE.MathUtils.radToDeg(Math.atan2(-h2.z, h2.x)), THREE.MathUtils.radToDeg(Math.asin(h2.y))))) : undefined;
      if (state !== glowing) { // rebuild only when the pointer moves to another state
        glowing = state;
        if (glow) { scene.remove(glow); glow.geometry.dispose(); glow = null; }
        if (state) { glow = lines(state.rings, '#ffffff', 1.0042, 1); scene.add(glow); }
      }
      globe.hover(state ? null : f);
      renderer.domElement.style.cursor = f ? 'pointer' : '';
      tip.style.display = f ? 'block' : 'none';
      if (f && pointer) { tip.textContent = state?.d.textContent ?? lookup(f)?.name.common ?? f.properties.name; tip.style.transform = `translate(${pointer.x + 14}px, ${pointer.y + 14}px)`; }
    };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', () => { goal = null; fly = 0; pending = null; });

    let frame = 0, n = 0;
    let chased = false;
    const baseNear = cam.near;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (mode === 'map') { // our globe is hidden, so skip drawing it
        if (g3.range > (RETURN - 1) * EARTH_M) takeBack(); else return;
      }
      if (goal) { const len = THREE.MathUtils.lerp(cam.position.length(), goal.length(), 0.06); cam.position.lerp(goal, 0.06).setLength(len); if (cam.position.distanceTo(goal) < 0.005) goal = null; }
      const spot = sel === null ? layer.focus?.() : null;
      if (spot && layer.chase) {
        goal = null; fly = 0;
        const height = Math.max(1.25, spot.length() + 0.24), len = THREE.MathUtils.lerp(cam.position.length(), height, 0.07);
        cam.position.lerp(spot.clone().setLength(height), 0.07).setLength(len);
      }
      if (spot) chased = true; else if (chased) { chased = false; if (dist() < 1.8) fly = 1.9; }
      if (sel === null) controls.minDistance = spot ? 1.12 : autoRef.current ? 1.25 : 1.012;
      // finer steps and a closer clipping plane near the ground
      const low = cam.position.length() - 1;
      controls.zoomSpeed = THREE.MathUtils.clamp(low * 1.5, 0.03, 0.7);
      const near = sel === null && low < 0.5 ? Math.max(0.002, low * 0.3) : baseNear;
      if (Math.abs(cam.near - near) > near * 0.1) { cam.near = near; cam.updateProjectionMatrix(); }
      const want = sel !== null ? solar.world(sel) : solar.sunPos.clone().multiplyScalar(THREE.MathUtils.smoothstep(dist(), 40, 300));
      const shift = want.sub(controls.target).multiplyScalar(0.07);
      controls.target.add(shift); cam.position.add(shift);
      if (fly) { const len = THREE.MathUtils.lerp(dist(), fly, 0.05); cam.position.sub(controls.target).setLength(len).add(controls.target); if (Math.abs(len - fly) < fly * 0.005) fly = 0; }
      if (face) { const o = cam.position.clone().sub(controls.target), len = o.length(); o.normalize().lerp(face, 0.06).normalize(); if (o.distanceTo(face) < 0.01) face = null; cam.position.copy(controls.target).addScaledVector(o, len); }
      const d = dist();
      const t = THREE.MathUtils.smoothstep(d, 5, 70) || 0;
      const solarT = sel !== null ? 1 : t;
      solar.update(solarT, k, performance.now(), cam.position.distanceTo(last));
      last.copy(cam.position);
      stars.position.copy(cam.position);
      deep.update(performance.now());
      earth.scale.setScalar(THREE.MathUtils.lerp(1, k, solarT));
      clouds.scale.copy(earth.scale);
      atmosphere.scale.copy(earth.scale);
      borders.visible = solarT < 0.2;
      if (states) states.visible = solarT < 0.2;
      controls.rotateSpeed = sel !== null ? 0.6 : THREE.MathUtils.clamp((d - 1) * 0.35, 0.004, 0.8);
      controls.update();
      // sun sits off the camera axis near Earth (lit side + terminator), and at its true place from space
      const view = cam.position.clone().sub(controls.target).normalize();
      const side = new THREE.Vector3(0, 1, 0).cross(view).normalize();
      sunDir.copy(view).addScaledVector(side, 0.85 * THREE.MathUtils.smoothstep(d, HANDOFF, 2.4)).addScaledVector(new THREE.Vector3(0, 1, 0), 0.2 * THREE.MathUtils.smoothstep(d, HANDOFF, 2.4)).normalize().lerp(solar.sunPos.clone().normalize(), solarT).normalize();
      layer.group.visible = solarT < 0.1;
      if (layer.live && solarT < 0.1) sunDir.copy(vec(...subsolar()));
      globe.update(THREE.MathUtils.clamp(d - 1.7, 0, 0.9));
      if (n % 3 === 0) hover();
      if (++n % 20 === 0) {
        const u = cam.position.clone().normalize();
        const p: [number, number] = [THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x)), THREE.MathUtils.radToDeg(Math.asin(u.y))];
        setFar(d > 30 || sel !== null);
        setNear(sel === null && d < 2 ? lookup(SHAPES.find((s) => geoContains(s, p))) ?? null : null);
      }
      if (layer.goTo) { goal = layer.goTo.setLength(1.9); layer.goTo = null; }
      patch(cam, sel === null);
      renderer.render(scene, cam);
      const height = sel === null ? dist() : Infinity;
      if (mode === 'blocked' && height > PREPARE) { mode = 'globe'; asked = false; setMapError(''); }
      if (mode === 'globe' && height < PREPARE && autoRef.current && !layer.focus) {
        if (!asked) prepare();
        // fewer camera updates while far off, so Google isn't fetching tiles for every step
        if (g3 && (height < 1.8 || n % 10 === 0)) follow();
      }
      if (mode === 'globe' && g3 && height < HANDOFF && autoRef.current && !layer.focus) {
        closeSince ||= performance.now();
        // wait for Google's imagery to settle, but never longer than 0.5 s
        if (earthSteady() || performance.now() - closeSince > 500) {
          mode = 'map'; goal = null; fly = 0; closeSince = 0;
          tag.current!.style.display = 'none';
          setPicked(null); setMapOn(true);
          if (pending) {
            const to = pending; pending = null;
            const range = THREE.MathUtils.clamp((to.span * EARTH_M * 1.2) / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * Math.min(1, cam.aspect)), 30000, (RETURN - 1) * EARTH_M * 0.9);
            // glide in once the fade has finished
            setTimeout(() => { if (alive && mode === 'map') g3.flyCameraTo({ endCamera: { center: { lat: to.lat, lng: to.lng, altitude: 0 }, range, tilt: 0, heading: 0 }, durationMillis: 1800 }); }, 500);
          }
        }
      } else closeSince = 0;
      // every frame; names already showing are placed first so they don't swap with neighbours
      const used: Tag[] = [], show = d < 2.6 && solarT < 0.1;
      [...tags].sort((a, b) => +b.on - +a.on).forEach((o) => {
        const q = o.p.clone().project(cam);
        o.x = ((q.x + 1) / 2) * el.clientWidth; o.y = ((1 - q.y) / 2) * el.clientHeight;
        o.on = show && o.p.dot(cam.position) > Math.min(o.on ? 1.08 : 1.14, 1 + (cam.position.length() - 1) * 0.5) && !used.some((z) => Math.abs(z.x - o.x) < (z.w + o.w) / 2 + (o.on ? -8 : 8) && Math.abs(z.y - o.y) < (o.on ? 11 : 18));
        if (o.on) used.push(o);
        o.d.style.opacity = o.on ? '1' : '0';
        o.d.style.transform = `translate3d(${o.x - o.w / 2}px, ${o.y - 7}px, 0)`;
      });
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
    return () => { alive = false; cancelAnimationFrame(frame); removeEventListener('resize', resize); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); names.remove(); tip.remove(); };
  }, [focusContinent]);
  useEffect(() => api.current?.show(admin), [admin]);

  return (
    <div data-nav-dark data-lenis-prevent className="fixed inset-0 bg-black text-white">
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      <div ref={mapBox} className={`absolute inset-0 transition-opacity duration-500 ${mapOn ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      {mapError && <p role="status" className="absolute inset-x-4 bottom-24 mx-auto w-fit rounded-2xl bg-black/80 px-4 py-2 text-center text-sm">{mapError}</p>}
      <div ref={tag} className="pointer-events-none absolute left-0 top-0 hidden"><span className="absolute -left-2 -top-2 h-4 w-4 animate-ping rounded-full bg-[#ffd98a]" /><span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-[#ffd98a]" /><span className="absolute left-3 -top-3 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-sm font-semibold" /></div>
      {PLANETS.map((q, i) => (
        <button key={q[0]} ref={(n) => { labels.current[i] = n; }} onClick={() => api.current?.select(i)} className="absolute left-0 top-0 hidden whitespace-nowrap text-left font-mono text-xs text-[#bfe2ff]"><b className="block text-sm text-white">{q[0]}</b>{q[2]} AU · {((2 * Math.PI * q[2] * 149597870) / (q[3] * 86400)).toFixed(1)} km/s</button>
      ))}
      {stage && <Intel stage={stage} hidden={mapOn || far} country={picked} place={place} onOpen={onOpenRegionMap} />}
      {far && (
        <div className="absolute inset-x-0 bottom-20 flex flex-col items-center gap-3 px-4">
          <label className="flex items-center gap-3 rounded-full bg-black/60 px-5 py-2 text-sm">Planet size <input type="range" min="0.3" max="3.5" step="0.1" value={grow} onChange={(e) => { setGrow(+e.target.value); api.current?.grow(+e.target.value); }} /> {grow.toFixed(1)}×</label>
          <p className="text-xs text-white/60">Click a planet to visit it. Click empty space to pull back. Click Earth to go home.</p>
        </div>
      )}
      {planet !== null && <Hud i={planet} />}
      <p className="pointer-events-none absolute left-6 top-24 text-sm text-white/70">{far ? 'Orbit distances compressed, sizes adjustable. Planet textures: Planet Pixel Emporium' : active ? `${active.name.common}: click a state to open it on the map` : 'Drag to turn, click a country, zoom out for a surprise'}</p>
      {!mapOn && <button aria-pressed={auto} onClick={toggleAuto} className="absolute bottom-6 left-32 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm backdrop-blur-md">Maps on zoom: {auto ? 'On' : 'Off'}</button>}
      <div className={`absolute left-6 flex gap-2 ${mapOn ? 'bottom-14' : 'bottom-6'}`}>{[['+', 0.75], ['−', 1.33]].map(([s, k]) => <button key={s} aria-label={s === '+' ? 'Zoom in' : 'Zoom out'} onClick={() => api.current?.zoom(k as number)} className="h-11 w-11 rounded-full border border-white/30 bg-black/40 text-xl">{s}</button>)}{mapOn && <button onClick={() => goGlobe.current()} className="h-11 rounded-full border border-white/30 bg-black/40 px-4 text-sm">Globe view</button>}</div>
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
