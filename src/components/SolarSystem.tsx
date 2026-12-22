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
const orbit = (au: number) => 14 * Math.sqrt(au);

export function SolarSystem({ onExit }: { onExit: () => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [size, setSize] = useState(1);
  const live = useRef({ sel, size });
  live.current = { sel, size };

  useEffect(() => {
    const el = mount.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.05, 3000);
    camera.position.set(0, 70, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxDistance = 400;
    scene.add(new THREE.AmbientLight(0xffffff, 0.25), new THREE.PointLight(0xffffff, 3, 0, 0));
    const loader = new THREE.TextureLoader();
    const tex = (n: string) => {
      const t = loader.load(`${import.meta.env.BASE_URL}textures/${n === 'earth' ? 'earth-day' : 'planets/' + n}.jpg`);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const ball = (r: number, mat: THREE.Material) => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 48), mat);
    const ring = (r: number, opacity: number) => {
      const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 64) * Math.PI) * r, 0, Math.sin((i / 64) * Math.PI) * r));
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7f9cd0, transparent: true, opacity }));
    };
    scene.add(ball(2.4, new THREE.MeshBasicMaterial({ map: tex('sun') })));
    const stars = new Float32Array(6000).map(() => (Math.random() - 0.5) * 1600);
    scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(stars, 3)), new THREE.PointsMaterial({ size: 1.2 })));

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
        return { m, d, p };
      });
      const tag = document.createElement('button');
      tag.textContent = name;
      tag.style.cssText = 'position:absolute;left:0;top:0;color:#fff;font-size:12px;text-shadow:0 0 4px #000';
      tag.onclick = () => setSel(i);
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
      const hit = ray.intersectObjects(bodies.map((x) => x.mesh))[0];
      if (hit) setSel(hit.object.userData.i);
    };
    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    });
    resize.observe(el);

    let t = 0, last: number | null = null, flying = false;
    const v = new THREE.Vector3();
    renderer.setAnimationLoop(() => {
      t += 0.016;
      const { sel, size } = live.current;
      if (sel !== last) { last = sel; flying = true; }
      const goal = sel === null ? new THREE.Vector3() : bodies[sel].group.position;
      controls.target.lerp(goal, 0.1);
      if (flying) {
        const want = sel === null ? 122 : bodies[sel].r * size * 9;
        const off = camera.position.clone().sub(controls.target);
        const len = THREE.MathUtils.lerp(off.length(), want, 0.08);
        camera.position.copy(controls.target).add(off.setLength(len));
        if (Math.abs(len - want) < 0.05 * want) flying = false;
      }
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
        {p && <button onClick={() => setSel(null)} className="rounded-full glass-dark px-4 py-2">Whole system</button>}
      </div>
      <label className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full glass-dark px-5 py-3 text-sm">
        Planet size
        <input type="range" min="0.5" max="4" step="0.1" value={size} onChange={(e) => setSize(+e.target.value)} />
        {size.toFixed(1)}×
      </label>
      {p && (
        <aside className="absolute right-4 top-16 w-64 rounded-3xl glass-dark p-5 text-sm">
          <h2 className="mb-3 text-2xl font-semibold">{p[0]}</h2>
          {[
            ['Orbit radius', `${p[1]} AU`],
            ['Year', `${p[2].toLocaleString()} Earth days`],
            ['Orbit speed', `${((2 * Math.PI * p[1] * 149597871) / (p[2] * 86400)).toFixed(1)} km/s`],
            ['Diameter', `${p[3].toLocaleString()} km`],
            ['Solar day', p[4]],
            ['Moons shown', p[7].map((m) => m[0]).join(', ') || 'None'],
          ].map(([k, val]) => <p key={k} className="mb-2"><span className="block text-white/60">{k}</span>{val}</p>)}
        </aside>
      )}
    </div>
  );
}
