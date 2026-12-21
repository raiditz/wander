import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-50m.json';

/** One globe that travels the page. Sections steer it with data-globe="x,y,size" and data-face="lat,lng". */
export function JourneyGlobe() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const cv = document.createElement('canvas');
    cv.width = 2048; cv.height = 1024;
    const g = cv.getContext('2d')!;
    const path = geoPath(geoEquirectangular().scale(1024 / Math.PI).translate([1024, 512]), g);
    const sea = g.createLinearGradient(0, 0, 0, 1024);
    sea.addColorStop(0, '#0b4a78'); sea.addColorStop(0.5, '#1479a8'); sea.addColorStop(1, '#0b4a78');
    g.fillStyle = sea; g.fillRect(0, 0, 2048, 1024);
    g.beginPath(); path(geoGraticule10()); g.strokeStyle = 'rgba(190,235,240,.16)'; g.stroke();
    g.beginPath(); path(feature(land as any, (land as any).objects.land) as any);
    g.fillStyle = '#2f9e6e'; g.fill(); g.strokeStyle = '#b8f0d0'; g.lineWidth = 1.5; g.stroke();

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    cam.position.z = 2000;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const holder = new THREE.Group();
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 64), new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 n; void main(){ float a = smoothstep(0.0, 0.55, -n.z); gl_FragColor = vec4(0.45, 0.9, 0.85, a*a*0.75); }',
    }));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshBasicMaterial({ color: '#f4fffb' }));
    earth.add(pin);
    holder.add(earth, glow);
    const sun = new THREE.DirectionalLight('#ffffff', 2.4);
    sun.position.set(-1, 0.8, 1.2);
    scene.add(holder, sun, new THREE.AmbientLight('#9fd8ff', 0.9));

    let w = 0, h = 0;
    const resize = () => {
      w = innerWidth; h = innerHeight;
      renderer.setSize(w, h);
      Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
      cam.updateProjectionMatrix();
    };
    resize();
    addEventListener('resize', resize);

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cur = { x: 0, y: 0.1, s: 0.2, rx: 0.3, ry: 0 };
    let spin = 0, last = performance.now(), frame = 0;
    const nums = (v?: string) => v?.split(',').map(Number);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) spin += dt * 0.18;
      const stops = Array.from(document.querySelectorAll<HTMLElement>('[data-globe]'));
      if (!stops.length) return;
      const mids = stops.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - h / 2; });
      let i = 0;
      while (i < mids.length - 2 && mids[i + 1] < 0) i++;
      const a = stops[i], b = stops[i + 1] ?? a;
      let t = Math.min(1, Math.max(0, -mids[i] / (mids[i + 1] - mids[i] || 1)));
      t = t * t * (3 - 2 * t);
      const A = nums(a.dataset.globe)!, B = nums(b.dataset.globe)!;
      const mix = (n: number) => A[n] + (B[n] - A[n]) * t;
      const near = t < 0.5 ? a : b;
      const face = nums(near.dataset.face);
      const rad = THREE.MathUtils.degToRad;
      const free = spin + scrollY * 0.0025;
      const wantY = face ? -Math.PI / 2 - rad(face[1]) : free;
      const turn = Math.atan2(Math.sin(wantY - cur.ry), Math.cos(wantY - cur.ry));
      const k = 1 - Math.exp(-dt * 3.5);
      cur.x += (mix(0) * (w < 768 ? 0.35 : 1) - cur.x) * k;
      cur.y += (mix(1) - cur.y) * k;
      cur.s += (mix(2) - cur.s) * k;
      cur.rx += ((face ? rad(face[0]) : 0.3) - cur.rx) * k;
      cur.ry += turn * k;
      pin.visible = !!face;
      if (face) {
        const la = rad(face[0]), lo = rad(face[1]);
        pin.position.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)).multiplyScalar(1.015);
        pin.scale.setScalar(1 + 0.35 * Math.sin(now / 250));
      }
      holder.position.set(cur.x * w, -cur.y * h + (still ? 0 : Math.sin(now / 1400) * 8), 0);
      holder.scale.setScalar(cur.s * Math.min(w, h));
      earth.rotation.set(cur.rx, cur.ry, 0);
      renderer.render(scene, cam);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      tex.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-10" />;
}
