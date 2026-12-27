import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

const rad = THREE.MathUtils.degToRad;
export const wms = (layer: string, s: number, w: number, n: number, e: number, size: number, extra = '') =>
  `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${layer}&STYLES=&CRS=EPSG:4326&BBOX=${s},${w},${n},${e}&WIDTH=${size}&HEIGHT=${size}&FORMAT=image/jpeg${extra}`;

/** A sharper NASA image laid over the part of the globe you are looking at. */
export const detail = (scene: THREE.Scene) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.filter = 'blur(8px)'; g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.fillRect(14, 14, 100, 100);
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, alphaMap: new THREE.CanvasTexture(c) }));
  mesh.visible = false;
  scene.add(mesh);
  let at = { lat: 999, lng: 999, span: 0 }, loading = false, retry = 0;
  return (cam: THREE.Camera, onEarth: boolean) => {
    const d = cam.position.length(), near = onEarth && d < 1.75;
    const material = mesh.material;
    material.opacity = THREE.MathUtils.lerp(material.opacity, near && material.map ? 1 : 0, 0.08);
    mesh.visible = material.opacity > 0.01;
    if (!near || loading || Date.now() < retry) return;
    const u = cam.position.clone().normalize();
    const lat = THREE.MathUtils.radToDeg(Math.asin(u.y)), lng = THREE.MathUtils.radToDeg(Math.atan2(-u.z, u.x));
    const span = THREE.MathUtils.clamp((d - 1) * 70, 8, 48);
    if (Math.hypot(lat - at.lat, lng - at.lng) < span * 0.18 && span / at.span > 0.75 && span / at.span < 1.33) return;
    const s = Math.max(-90, lat - span / 2), n = Math.min(90, lat + span / 2), w = Math.max(-180, lng - span / 2), e = Math.min(180, lng + span / 2);
    loading = true;
    new THREE.TextureLoader().load(wms('BlueMarble_ShadedRelief_Bathymetry', s, w, n, e, 1024), (map) => {
      // the old picture stays up until the new one has arrived
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      mesh.geometry.dispose();
      mesh.geometry = new THREE.SphereGeometry(1.0008, 64, 64, rad(w + 180), rad(e - w), rad(90 - n), rad(n - s));
      material.map?.dispose();
      material.map = map;
      material.needsUpdate = true;
      at = { lat, lng, span };
      loading = false;
    }, undefined, () => { loading = false; retry = Date.now() + 10000; });
  };
};

/** A thick bright border around the selected country. */
export const outline = (area: any, width: number, height: number) => {
  const polygons = area.geometry.type === 'Polygon' ? [area.geometry.coordinates] : area.geometry.coordinates;
  const point = ([lng, lat]: number[]) => new THREE.Vector3().setFromSphericalCoords(1.004, rad(90 - lat), rad(lng + 90)).toArray();
  const pairs: number[] = polygons.flat().flatMap((ring: number[][]) => ring.slice(1).flatMap((p, i) => [...point(ring[i]), ...point(p)]));
  return new LineSegments2(new LineSegmentsGeometry().setPositions(pairs), new LineMaterial({ color: 0x6dffd0, linewidth: 2.5, resolution: new THREE.Vector2(width, height) }));
};
