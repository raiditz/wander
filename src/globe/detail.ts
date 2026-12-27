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
    const span = THREE.MathUtils.clamp((d - 1) * 70, 2.5, 48);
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

/** A thick bright border around the selected area. */
export const outline = (rings: number[][][], width: number, height: number) => {
  const point = ([lng, lat]: number[]) => new THREE.Vector3().setFromSphericalCoords(1.004, rad(90 - lat), rad(lng + 90)).toArray();
  const pairs = rings.flatMap((ring) => ring.slice(1).flatMap((p, i) => [...point(ring[i]), ...point(p)]));
  return new LineSegments2(new LineSegmentsGeometry().setPositions(pairs), new LineMaterial({ color: 0x6dffd0, linewidth: 2.5, resolution: new THREE.Vector2(width, height) }));
};

export type Rings = number[][][];
export const inArea = (rings: Rings, lng: number, lat: number) => rings.reduce((hit, r) => r.reduce((h, [x1, y1], i) => {
  const [x2, y2] = r[(i || r.length) - 1];
  return (y1 > lat) !== (y2 > lat) && lng < x1 + ((lat - y1) * (x2 - x1)) / (y2 - y1) ? !h : h;
}, hit), false);
const spot = (lng: number, lat: number, r: number) => new THREE.Vector3().setFromSphericalCoords(r, rad(90 - lat), rad(lng + 90));

/** Darkens the whole globe by half, except the selected area. */
export const mask = (rings: Rings) => {
  const c = document.createElement('canvas'), W = (c.width = 4096), H = (c.height = 2048), g = c.getContext('2d')!;
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  g.beginPath();
  rings.forEach((r) => r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](((x + 180) / 360) * W, ((90 - y) / 180) * H)));
  g.fill('evenodd');
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1.0015, 160, 120), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  mesh.renderOrder = -0.5;
  return mesh;
};

/** Main roads and towns of one country, limited to the selected area. */
export const ground = async (code: string, rings: Rings, pixel: number) => {
  const read = (folder: string) => fetch(`/${folder}/${code}.json`).then((r) => r.json()).catch(() => []);
  const [roads, towns] = await Promise.all([read('roads'), read('towns')]);
  const pairs = (roads as number[][][]).filter((l) => inArea(rings, l[l.length >> 1][0], l[l.length >> 1][1])).flatMap((l) => l.slice(1).flatMap((p, i) => [spot(l[i][0], l[i][1], 1.0018), spot(p[0], p[1], 1.0018)]));
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pairs), new THREE.LineBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0.85 }));
  const labels = (towns as [string, number, number][]).filter((t) => inArea(rings, t[1], t[2])).slice(0, 60).map(([name, lng, lat]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!, font = '600 28px system-ui';
    g.font = font; c.width = g.measureText(name).width + 34; c.height = 40;
    g.font = font; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#000';
    g.strokeText(name, 26, 20); g.fillStyle = '#fff'; g.fillText(name, 26, 20);
    g.beginPath(); g.arc(10, 20, 6, 0, 7); g.fill();
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), sizeAttenuation: false, depthWrite: false }));
    s.position.copy(spot(lng, lat, 1.003));
    s.center.set(10 / c.width, 0.5);
    s.scale.set((c.width / 2) * pixel, 20 * pixel, 1);
    return s;
  });
  const group = new THREE.Group().add(lines, ...labels);
  const update = (d: number) => {
    lines.visible = d < 1.5;
    labels.forEach((s, i) => { s.visible = d < 1.45 && i < (d < 1.08 ? 60 : d < 1.2 ? 30 : 12); });
  };
  const dispose = () => { lines.geometry.dispose(); lines.material.dispose(); labels.forEach((s) => { s.material.map!.dispose(); s.material.dispose(); }); };
  return { group, update, dispose };
};
