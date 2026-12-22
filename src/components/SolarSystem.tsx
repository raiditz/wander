import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// name, AU, orbit days, diameter km, day length, J2000 mean longitude, texture, moons [name, orbit days]
const P: [string, number, number, number, string, number, string, [string, number][]][] = [
  ['Mercury', 0.387, 87.97, 4879, '176 days', 252.3, 'mercury', []],
  ['Venus', 0.723, 224.7, 12104, '117 days', 182, 'venus', []],
  ['Earth', 1, 365.26, 12756, '24 hours', 100.5, 'earth', [['Moon', 27.3]]],
  ['Mars', 1.524, 687, 6792, '24.7 hours', 355.4, 'mars', [['Phobos', 0.32], ['Deimos', 1.26]]],
  ['Jupiter', 5.2, 4331, 142984, '9.9 hours', 34.4, 'jupiter', [['Io', 1.77], ['Europa', 3.55], ['Ganymede', 7.15], ['Callisto', 16.7]]],
  ['Saturn', 9.54, 10747, 120536, '10.7 hours', 50, 'saturn', [['Enceladus', 1.37], ['Tethys', 1.89], ['Dione', 2.74], ['Rhea', 4.52], ['Titan', 15.9], ['Iapetus', 79]]],
  ['Uranus', 19.19, 30589, 51118, '17.2 hours', 313.2, 'uranus', [['Miranda', 1.41], ['Ariel', 2.52], ['Umbriel', 4.14], ['Titania', 8.71], ['Oberon', 13.5]]],
  ['Neptune', 30.07, 59800, 49528, '16.1 hours', 304.9, 'neptune', [['Triton', 5.88], ['Proteus', 1.12]]],
];
// mass 10^24 kg, gravity m/s², mean temp °C, tilt °, eccentricity, inclination °, atmosphere
const X: [number, number, number, number, number, number, string][] = [
  [0.33, 3.7, 167, 0.03, 0.206, 7, 'Almost none'], [4.87, 8.9, 464, 177.4, 0.007, 3.4, 'Carbon dioxide, nitrogen'],
  [5.97, 9.8, 15, 23.4, 0.017, 0, 'Nitrogen, oxygen, argon'], [0.642, 3.7, -65, 25.2, 0.094, 1.8, 'Carbon dioxide, nitrogen, argon'],
  [1898, 23.1, -110, 3.1, 0.049, 1.3, 'Hydrogen, helium'], [568, 9, -140, 26.7, 0.052, 2.5, 'Hydrogen, helium'],
  [86.8, 8.7, -195, 97.8, 0.047, 0.8, 'Hydrogen, helium, methane'], [102, 11, -200, 28.3, 0.01, 1.8, 'Hydrogen, helium, methane'],
];
// diameter km, distance from planet in thousand km
const M: Record<string, [number, number]> = { Moon: [3475, 384], Phobos: [22, 9.4], Deimos: [12, 23.5], Io: [3643, 422], Europa: [3122, 671], Ganymede: [5268, 1070], Callisto: [4821, 1883], Enceladus: [504, 238], Tethys: [1062, 295], Dione: [1123, 377], Rhea: [1527, 527], Titan: [5150, 1222], Iapetus: [1469, 3561], Miranda: [472, 130], Ariel: [1158, 191], Umbriel: [1169, 266], Titania: [1577, 436], Oberon: [1523, 584], Triton: [2707, 355], Proteus: [420, 118] };
const TABS = ['Overview', 'Orbit', 'Atmosphere', 'Moons'];
const orbit = (au: number) => 14 * Math.sqrt(au);

export function SolarSystem({ onExit }: { onExit: () => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [size, setSize] = useState(1);
  const [moon, setMoon] = useState<number | null>(null);
  const [tab, setTab] = useState(TABS[0]);
  const live = useRef({ sel, size, moon, onExit });
  live.current = { sel, size, moon, onExit };

  useEffect(() => {
    const el = mount.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.05, 3000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxDistance = 400;
    const glow = (color: string, scale: number, opacity: number) => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d')!;
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, color); grad.addColorStop(0.4, color + '66'); grad.addColorStop(1, color + '00');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.scale.setScalar(scale);
      return s;
    };
    scene.add(glow('#ffb347', 11, 0.9), glow('#ff7a1a', 24, 0.35));
    // star field with a denser Milky Way band
    const cloud = (n: number, band: number, size: number, opacity: number) => {
      const pos: number[] = [], col: number[] = [], c = new THREE.Color(), v = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        v.randomDirection(); v.y *= band; v.normalize().multiplyScalar(900).applyAxisAngle(new THREE.Vector3(1, 0, 0), 1.05);
        c.setHSL(Math.random() < 0.5 ? 0.6 : 0.09, 0.6, 0.55 + Math.random() * 0.4);
        pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, opacity })));
    };
    cloud(5000, 1, 1.6, 0.9);
    cloud(25000, 0.12, 1, 0.45);
    // asteroid belt
    const belt = Array.from({ length: 2500 }, () => { const a = Math.random() * 7, r = orbit(2.2 + Math.random()); return new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * 1.2, Math.sin(a) * r); });
    scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(belt), new THREE.PointsMaterial({ size: 0.09, color: 0x998f80 })));
    scene.add(new THREE.AmbientLight(0xffffff, 0.25), new THREE.PointLight(0xffffff, 3, 0, 0));
    const loader = new THREE.TextureLoader();
    const tex = (n: string) => {
      const t = loader.load(`${import.meta.env.BASE_URL}textures/${n === 'earth' ? 'earth-day' : 'planets/' + n}.jpg`);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    };
    const ball = (r: number, mat: THREE.Material) => new THREE.Mesh(new THREE.SphereGeometry(r, 96, 96), mat);
    const ring = (r: number, opacity: number) => {
      const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 64) * Math.PI) * r, 0, Math.sin((i / 64) * Math.PI) * r));
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7f9cd0, transparent: true, opacity }));
    };
    scene.add(ball(2.4, new THREE.MeshBasicMaterial({ map: tex('sun') })));
    const moonTex = tex('moon');
    const days = Date.now() / 86400000 - 10957.5; // since J2000
    const bodies = P.map(([name, au, period, km, , L0, map, moons], i) => {
      const r = 0.5 * Math.pow(km / 12756, 0.45);
      const path = ring(orbit(au), 0.35);
      scene.add(path);
      const group = new THREE.Group();
      const a = THREE.MathUtils.degToRad(L0 + (360 * days) / period);
      group.position.set(Math.cos(a) * orbit(au), 0, -Math.sin(a) * orbit(au));
      const mesh = ball(r, new THREE.MeshStandardMaterial({ map: tex(map), roughness: 1 }));
      mesh.userData.i = i;
      group.add(mesh);
      const halo = { Venus: '#e8c58a', Earth: '#5aa9ff', Mars: '#d9774a', Jupiter: '#d8b894', Saturn: '#e3cf9e', Uranus: '#8fe0e8', Neptune: '#5b7dff' }[name];
      if (halo) group.add(glow(halo, r * 2.9, 0.35));
      if (name === 'Saturn' || name === 'Uranus') {
        const saturn = name === 'Saturn';
        const disc = new THREE.Mesh(new THREE.RingGeometry(r * (saturn ? 1.25 : 1.6), r * (saturn ? 2.2 : 1.75), 96), new THREE.MeshBasicMaterial({ color: saturn ? 0xcbb894 : 0x8fb8c4, side: THREE.DoubleSide, transparent: true, opacity: saturn ? 0.6 : 0.3 }));
        disc.rotation.x = saturn ? -1.1 : 0.15;
        group.add(disc);
      }
      const sats = moons.map(([moon, p], k) => {
        const d = r * 2.5 + k * r * 0.55;
        const m = ball(r * (moon === 'Moon' ? 0.27 : 0.13), new THREE.MeshStandardMaterial({ map: moonTex }));
        const trail = ring(d, 0.2);
        group.add(m, trail);
        m.userData = { i, k };
        return { m, d, p };
      });
      const tag = document.createElement('button');
      tag.textContent = name;
      tag.style.cssText = 'position:absolute;left:0;top:0;color:#fff;font-size:12px;text-shadow:0 0 4px #000';
      tag.onclick = () => { setSel(i); setMoon(null); };
      el.appendChild(tag);
      scene.add(group);
      return { group, mesh, sats, tag, path, r };
    });

    const ray = new THREE.Raycaster();
    let down = [0, 0];
    renderer.domElement.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
    renderer.domElement.onpointerup = (e) => {
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const b = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
      const hit = ray.intersectObjects(bodies.flatMap((x) => [x.mesh, ...x.sats.map((q) => q.m)]))[0];
      if (hit) { setSel(hit.object.userData.i); setMoon(hit.object.userData.k ?? null); }
    };
    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    });
    resize.observe(el);

    // Start beside Earth, framed like the globe, then pull out smoothly toward the Sun
    const earth = bodies[2].group.position;
    const start = 0.5 * 5.5;
    controls.target.copy(earth);
    camera.position.copy(earth).add(new THREE.Vector3(0.2, 0.45, 1).setLength(start));
    let dist = start, goalDist = 45;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (live.current.sel === null && e.deltaY < 0 && dist < start * 1.1) return live.current.onExit();
      goalDist = THREE.MathUtils.clamp(goalDist * Math.exp(e.deltaY * 0.0012), live.current.sel === null ? start : 0.3, 400);
    };
    el.addEventListener('wheel', wheel, { capture: true, passive: false });

    let t = 0, key = 'null-null';
    const v = new THREE.Vector3(), goal = new THREE.Vector3(), off = new THREE.Vector3();
    renderer.setAnimationLoop(() => {
      t += 0.016;
      const { sel, size, moon } = live.current;
      off.copy(camera.position).sub(controls.target);
      // keep touch pinch in step with the wheel
      if (Math.abs(off.length() - dist) > 0.01 * dist) goalDist = dist = off.length();
      if (`${sel}-${moon}` !== key) {
        key = `${sel}-${moon}`;
        goalDist = sel === null ? 122 : bodies[sel].r * size * (moon === null ? 9 : 2);
      }
      dist = THREE.MathUtils.lerp(dist, goalDist, 0.035);
      if (sel === null) {
        const k = THREE.MathUtils.smoothstep(Math.log(dist), Math.log(start), Math.log(70));
        goal.copy(earth).multiplyScalar(1 - k);
      } else if (moon === null) goal.copy(bodies[sel].group.position);
      else bodies[sel].sats[moon].m.getWorldPosition(goal);
      controls.target.lerp(goal, 0.1);
      camera.position.copy(controls.target).add(off.setLength(dist));
      controls.update();
      bodies.forEach((b, i) => {
        b.group.scale.setScalar(size);
        b.mesh.rotation.y += 0.003;
        b.sats.forEach(({ m, d, p }) => m.position.set(Math.cos((t * 2) / Math.sqrt(p)) * d, 0, -Math.sin((t * 2) / Math.sqrt(p)) * d));
        (b.path.material as THREE.LineBasicMaterial).opacity = sel === i ? 1 : 0.35;
        v.copy(b.group.position).project(camera);
        b.tag.style.display = v.z < 1 ? 'block' : 'none';
        b.tag.style.transform = `translate(${((v.x + 1) / 2) * el.clientWidth + 8}px, ${((1 - v.y) / 2) * el.clientHeight - 20}px)`;
      });
      renderer.render(scene, camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      el.removeEventListener('wheel', wheel, { capture: true });
      controls.dispose();
      renderer.dispose();
      el.replaceChildren();
    };
  }, []);

  const p = sel === null ? null : P[sel];
  return (
    <div className="relative h-screen w-full overflow-hidden bg-black text-white">
      <div ref={mount} className="absolute inset-0" />
      <div className="absolute left-4 top-4 flex gap-2 text-sm">
        <button onClick={onExit} className="rounded-full glass-dark px-4 py-2">Back to Earth</button>
        {p && <button onClick={() => { setSel(null); setMoon(null); }} className="rounded-full glass-dark px-4 py-2">Whole system</button>}
      </div>
      <label className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full glass-dark px-5 py-3 text-sm">
        Planet size
        <input type="range" min="0.5" max="4" step="0.1" value={size} onChange={(e) => setSize(+e.target.value)} />
        {size.toFixed(1)}×
      </label>
      {p && (() => {
        const x = X[sel!];
        const sat = moon === null ? null : p[7][moon];
        const rows: Record<string, [string, string][]> = {
          Overview: [['Diameter', `${p[3].toLocaleString()} km`], ['Mass', `${x[0]} × 10²⁴ kg`], ['Gravity', `${x[1]} m/s²`], ['Solar day', p[4]], ['Axial tilt', `${x[3]}°`]],
          Orbit: [['Distance from Sun', `${p[1]} AU`], ['Year', `${p[2].toLocaleString()} Earth days`], ['Average speed', `${((2 * Math.PI * p[1] * 149597871) / (p[2] * 86400)).toFixed(1)} km/s`], ['Eccentricity', `${x[4]}`], ['Inclination', `${x[5]}°`]],
          Atmosphere: [['Main gases', x[6]], ['Mean temperature', `${x[2]} °C`]],
          Moons: sat ? [['Name', sat[0]], ['Diameter', `${M[sat[0]][0].toLocaleString()} km`], ['Distance from planet', `${(M[sat[0]][1] * 1000).toLocaleString()} km`], ['Orbit period', `${sat[1]} days`]] : [],
        };
        const shown = sat ? 'Moons' : tab;
        return (
          <aside className="absolute right-4 top-16 max-h-[72vh] w-80 max-w-[90vw] overflow-y-auto rounded-2xl border border-sky-300/20 bg-slate-950/80 p-4 text-sm backdrop-blur">
            <h2 className="text-2xl font-semibold">{sat ? sat[0] : p[0]}</h2>
            <div role="tablist" className="my-3 flex gap-3 border-b border-white/15">
              {TABS.map((n) => <button key={n} role="tab" aria-selected={shown === n} onClick={() => { setTab(n); setMoon(null); }} className={`pb-2 ${shown === n ? 'border-b-2 border-sky-300' : 'text-white/50'}`}>{n}</button>)}
            </div>
            {shown === 'Moons' && <div className="mb-3 flex flex-wrap gap-2">
              {p[7].length === 0 ? 'No moons' : p[7].map(([n], k) => <button key={n} onClick={() => { setTab('Moons'); setMoon(k); }} className={`rounded-full border border-white/20 px-3 py-1 ${moon === k ? 'bg-sky-300 text-black' : ''}`}>{n}</button>)}
            </div>}
            <dl>{rows[shown].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-2"><dt className="text-white/55">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
          </aside>
        );
      })()}
    </div>
  );
}
