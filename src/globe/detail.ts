import * as THREE from 'three';
import { latLngToVector3 } from '../utils/cartography';

/** Vector borders stay sharp at any zoom, unlike a painted texture. */
export function addBorders(scene: THREE.Scene) {
  const make = (file: string, r: number, color: number, opacity: number) => {
    const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    lines.renderOrder = 10;
    scene.add(lines);
    fetch(`${import.meta.env.BASE_URL}data/${file}.json`).then((res) => res.json()).then((paths: [number, number][][]) => {
      const pts: number[] = [];
      for (const p of paths)
        for (let i = 1; i < p.length; i++)
          for (const [lng, lat] of [p[i - 1], p[i]]) pts.push(...latLngToVector3(lat, lng, r));
      lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    });
    return lines;
  };
  make('borders', 1.0012, 0xffffff, 0.7);
  return make('states', 1.001, 0xffd98a, 0.55);
}
