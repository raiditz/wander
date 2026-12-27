import * as THREE from 'three';

/** Small spacecraft and aircraft built from boxes and tubes. +Z is forward, +Y is away from Earth. */
export const model = (kind: 'iss' | 'sat' | 'plane') => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: '#0b1622' })));
    g.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const tube = (r: number, len: number, top = r) => new THREE.CylinderGeometry(top, r, len, 16).rotateX(Math.PI / 2);
  if (kind === 'plane') {
    add(tube(0.09, 1.5), '#f1f4f8');
    add(tube(0.09, 0.3, 0.02), '#c9d2dc', 0, 0, 0.9);
    add(box(1.8, 0.03, 0.28), '#dfe5ec');
    add(box(0.7, 0.03, 0.18), '#dfe5ec', 0, 0, -0.65);
    add(box(0.03, 0.38, 0.22), '#e0574f', 0, 0.2, -0.65);
    [-0.45, 0.45].forEach((x) => add(tube(0.065, 0.3), '#8d99a8', x, -0.09, 0.08));
  } else if (kind === 'iss') {
    add(box(2.4, 0.06, 0.06), '#b9c0c8');
    [-1.1, -0.8, 0.8, 1.1].forEach((x) => [-0.5, 0.5].forEach((z) => add(box(0.24, 0.015, 0.85), '#b8862f', x, 0, z)));
    add(tube(0.1, 1.1), '#e8ebef', 0, -0.1, 0);
    add(tube(0.08, 0.5), '#d5dade', 0, -0.1, 0.1).rotation.y = Math.PI / 2;
    [-0.3, 0.3].forEach((x) => add(box(0.18, 0.012, 0.5), '#f2f4f6', x, 0, -0.35));
  } else {
    add(box(0.42, 0.42, 0.55), '#c9a24b');
    [-0.85, 0.85].forEach((x) => { add(box(1.05, 0.02, 0.45), '#24498f', x); add(box(0.2, 0.04, 0.04), '#cfd5dc', x * 0.33); });
    add(new THREE.ConeGeometry(0.2, 0.16, 20, 1, true), '#eef1f4', 0, -0.3, 0);
  }
  g.scale.setScalar(0.016);
  return g;
};
