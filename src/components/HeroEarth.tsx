import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { MotionValue } from 'framer-motion';
import { createEarthRig } from '../globe/earth';
import { latLngToVector3 } from '../utils/cartography';

const FOV = 36;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where the Earth "porthole" sits for a given scroll progress:
 * a circle on the right of the hero that grows until it fills the viewport.
 */
export function heroGeometry(w: number, h: number, p: number) {
  const wide = w >= 900;
  const c0 = wide ? { x: w * 0.74, y: h * 0.55 } : { x: w * 0.5, y: h * 0.68 };
  const r0 = wide ? Math.min(h * 0.33, w * 0.2) : Math.min(w * 0.42, h * 0.2);
  const rEnd = Math.hypot(w, h) / 2 + 20;
  const t = smooth(clamp(p / 0.8));
  const cx = lerp(c0.x, w / 2, t);
  const cy = lerp(c0.y, h / 2, t);
  const r = lerp(r0, rEnd, Math.pow(t, 1.35));
  // Radius of the planet itself (it stays inside the porthole, then settles at ~80% of the height)
  const planet = lerp(r0 * 0.86, Math.min(w, h) * 0.4, t);
  return { cx, cy, r, planet, r0 };
}

interface HeroEarthProps {
  progress: MotionValue<number>;
  active: boolean;
}

export const HeroEarth: React.FC<HeroEarthProps> = ({ progress, active }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    const dom = renderer.domElement;
    dom.style.display = 'block';
    mount.appendChild(dom);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);
    const rig = createEarthRig(renderer, undefined, 1800);
    scene.add(rig.group);

    let w = mount.clientWidth || window.innerWidth;
    let h = mount.clientHeight || window.innerHeight;
    const resize = () => {
      w = mount.clientWidth || window.innerWidth;
      h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      dom.style.width = `${w}px`;
      dom.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let lng = 12;
    const lat = 24;
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      if (!activeRef.current) return;

      const p = progress.get();
      const g = heroGeometry(w, h, p);
      lng += dt * (5 + p * 10);

      const k = h / 2 / (Math.tan((FOV * Math.PI) / 360) * g.planet);
      const dist = Math.sqrt(1 + k * k);
      camera.setViewOffset(w, h, w / 2 - g.cx, h / 2 - g.cy, w, h);
      const [x, y, z] = latLngToVector3(lat - p * 6, lng, dist);
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      rig.setSunFromCamera(camera);
      rig.update(dt);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      rig.dispose();
      renderer.dispose();
      if (dom.parentNode === mount) mount.removeChild(dom);
    };
  }, [progress]);

  return <div ref={mountRef} className="absolute inset-0" />;
};
