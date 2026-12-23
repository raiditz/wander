import * as THREE from 'three';

const rnd = THREE.MathUtils.randFloat;
function dot(inner: string, outer: string) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
/* Coloured stars, plus a denser tilted band for the Milky Way */
export function sky() {
  const tints = ['#ffffff', '#bcd4ff', '#ffe9c4', '#ffd2a8'].map((c) => new THREE.Color(c));
  const make = (n: number, size: number, band: boolean, opacity: number) => {
    const p: number[] = [], col: number[] = [];
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection();
      if (band) { v.y *= 0.16 * Math.random(); v.normalize().applyAxisAngle(new THREE.Vector3(1, 0, 0), 1.05); }
      v.multiplyScalar(2600); p.push(v.x, v.y, v.z);
      const t = tints[i % 4].clone().multiplyScalar(rnd(0.35, 1)); col.push(t.r, t.g, t.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ map: dot('#fff', 'rgba(255,255,255,0)'), size, sizeAttenuation: false, vertexColors: true, transparent: true, opacity, depthWrite: false }));
  };
  return new THREE.Group().add(make(4000, 2.6, false, 1), make(14000, 1.6, true, 0.55), make(60, 7, false, 0.9));
}
export function sunGlow() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot('rgba(255,225,150,1)', 'rgba(255,120,20,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.setScalar(46);
  return s;
}
/* Rock-shaped asteroids between Mars and Jupiter, each tumbling on its own axis */
export function belt() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#8d8175', roughness: 1, flatShading: true, transparent: true });
  const dummy = new THREE.Object3D();
  const sets = [0, 1, 2, 3].map((k) => {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const a = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      const bump = 1 + 0.3 * Math.sin(v.x * 3.1 + k) * Math.sin(v.y * 4.3 + k * 2) + 0.18 * Math.sin(v.z * 7.7 + v.x * 5 + k);
      v.multiplyScalar(bump); a.setXYZ(i, v.x * 1.3, v.y * 0.8, v.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(geo, mat, 550);
    const rocks = Array.from({ length: 550 }, () => ({ r: rnd(55, 80), a: rnd(0, 6.283), y: THREE.MathUtils.randFloatSpread(1) ** 3 * 14, s: Math.random() ** 4 * 0.75 + 0.08, t: rnd(0, 6), w: rnd(0.2, 1) }));
    group.add(mesh);
    return { mesh, rocks };
  });
  let spin = 0;
  return {
    group,
    update(opacity: number, moved: number) {
      mat.opacity = opacity;
      spin += 0.004 + Math.min(moved * 0.01, 0.06);
      sets.forEach(({ mesh, rocks }) => {
        rocks.forEach((o, i) => {
          const a = o.a + spin * 0.02 * o.w;
          dummy.position.set(Math.cos(a) * o.r, o.y + Math.sin(spin + o.t) * 0.3, -Math.sin(a) * o.r);
          dummy.rotation.set(o.t + spin * o.w, o.t * 2 + spin * o.w * 0.7, o.t);
          dummy.scale.setScalar(o.s); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
      });
    },
  };
}
