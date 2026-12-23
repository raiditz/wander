import * as THREE from 'three';
import { belt, sunGlow } from './space';
import { planetMaterial, saturnRing, sunMaterial, type LOOK } from './bodies';
// name, radius km, AU, period days, J2000 mean longitude, texture, day, mean temp °C, gravity m/s², mass 10²⁴kg, escape km/s, known moons, main moons
export const PLANETS = [
  ['Mercury', 2440, 0.387, 87.97, 252.25, 'mercurymap', '58.6 d', 167, 3.7, 0.33, 4.3, 0, ''],
  ['Venus', 6052, 0.723, 224.7, 181.98, 'venusmap', '243 d', 464, 8.9, 4.87, 10.4, 0, ''],
  ['Earth', 6371, 1, 365.26, 100.46, '', '23.9 h', 15, 9.8, 5.97, 11.2, 1, 'Moon'],
  ['Mars', 3390, 1.524, 686.98, 355.45, 'marsmap1k', '24.6 h', -65, 3.7, 0.642, 5.0, 2, 'Phobos,Deimos'],
  ['Jupiter', 69911, 5.203, 4332.6, 34.4, 'jupitermap', '9.9 h', -110, 23.1, 1898, 59.5, 97, 'Io,Europa,Ganymede,Callisto'],
  ['Saturn', 58232, 9.537, 10759, 49.94, 'saturnmap', '10.7 h', -140, 9.0, 568, 35.5, 274, 'Titan,Rhea,Iapetus,Dione,Tethys,Enceladus'],
  ['Uranus', 25362, 19.19, 30687, 313.23, 'uranusmap', '17.2 h', -195, 8.7, 86.8, 21.3, 29, 'Titania,Oberon,Umbriel,Ariel,Miranda'],
  ['Neptune', 24622, 30.07, 60190, 304.88, 'neptunemap', '16.1 h', -200, 11.0, 102, 23.5, 16, 'Triton,Proteus,Nereid'],
] as const;
export const size = (km: number) => Math.sqrt(km / 6371);
const days = (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5;
export const longitude = (i: number) => (PLANETS[i][4] + (360 * days) / PLANETS[i][3]) % 360;
const at = (i: number) => { const r = 40 * Math.sqrt(PLANETS[i][2]), a = THREE.MathUtils.degToRad(longitude(i)); return new THREE.Vector3(Math.cos(a) * r, 0, -Math.sin(a) * r); };

export function buildSolar(scene: THREE.Scene) {
  const loader = new THREE.TextureLoader();
  const tex = (f: string) => { const t = loader.load(`/planets/${f}.jpg`); t.anisotropy = 16; t.wrapS = THREE.RepeatWrapping; return t; };
  const root = new THREE.Group();
  const sunPos = at(2).negate(); // Earth stays at the origin
  root.position.copy(sunPos);
  const fades: THREE.Material[] = [];
  const shaders: THREE.ShaderMaterial[] = [];
  const shade = (m: THREE.ShaderMaterial) => { shaders.push(m); return m; };
  const orbits: THREE.LineBasicMaterial[] = [];
  const ball = (r: number, m: THREE.Material) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 64), m);
  const sun = ball(7, shade(sunMaterial(tex('sunmap'))));
  const light = new THREE.PointLight('#fff2dc', 0, 0, 0);
  const glow = sunGlow(), rocks = belt();
  fades.push(glow.material);
  root.add(sun, light, glow, rocks.group);
  const planets = PLANETS.map((p, i) => {
    const ring = new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, at(i).length(), at(i).length()).getPoints(256).map((v) => new THREE.Vector3(v.x, 0, v.y)));
    const line = new THREE.LineBasicMaterial({ color: '#7d93b5', transparent: true, depthWrite: false });
    orbits.push(line);
    root.add(new THREE.LineLoop(ring, line));
    const g = new THREE.Group();
    g.position.copy(at(i));
    const r = size(p[1]);
    const body = p[5] ? shade(planetMaterial(tex(p[5]), p[0] as keyof typeof LOOK, sunPos)) : null;
    if (body) g.add(ball(r, body));
    let ring2: THREE.Mesh | null = null;
    if (p[0] === 'Saturn') { ring2 = saturnRing(tex('saturnringcolor'), r * 1.25, r * 2.3, sunPos); ring2.rotation.x = -1.15; ring2.renderOrder = 1; shade(ring2.material as THREE.ShaderMaterial); g.add(ring2); }
    const moons = (p[12] ? p[12].split(',') : []).map((_, m) => {
      const d = r * (p[0] === 'Saturn' ? 2.8 : 1.8) + m * r * 0.55;
      const moon = ball(r * 0.14, shade(planetMaterial(tex('moonmap1k'), 'Moon', sunPos)));
      g.add(moon);
      return { moon, d, speed: 0.5 / (m + 1), start: m * 2 };
    });
    root.add(g);
    return { g, r, moons, body, ring: ring2 };
  });
  scene.add(root);
  return {
    sunPos,
    planets,
    world: (i: number) => planets[i].g.position.clone().add(sunPos),
    update(t: number, k: number, now: number, moved: number) {
      rocks.update(t, moved);
      root.visible = t > 0.001;
      fades.forEach((m) => (m.opacity = t));
      light.intensity = t * 2.6;
      orbits.forEach((m) => (m.opacity = t * 0.16));
      shaders.forEach((m) => { m.uniforms.fade.value = t; if (m.uniforms.time) m.uniforms.time.value = now * 0.001; });
      sun.rotation.y += 0.001;
      planets.forEach((p) => {
        p.g.scale.setScalar(k);
        if (p.ring && p.body) {
          const c = p.g.position.clone().add(sunPos), u = p.body.uniforms, ru = (p.ring.material as THREE.ShaderMaterial).uniforms;
          u.rc.value.copy(c); u.rn.value.set(0, 0, 1).applyQuaternion(p.ring.quaternion); u.rin.value = p.r * 1.25 * k; u.rout.value = p.r * 2.3 * k;
          ru.pc.value.copy(c); ru.pr.value = p.r * k;
        }
        p.g.children[0]?.rotateY(0.002);
        p.moons.forEach((m) => m.moon.position.set(Math.cos(now * 0.001 * m.speed + m.start) * m.d, 0, Math.sin(now * 0.001 * m.speed + m.start) * m.d));
      });
    },
  };
}
