import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { createEarthRig } from '../globe/earth';
import { latLngToVector3 } from '../utils/cartography';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';
import type { DestinationSummary } from '../types/wander';

const TOUR = ['Kyoto', 'Santorini', 'Victoria Falls', 'Machu Picchu']
  .map((n) => DESTINATIONS_INDEX.find((d) => d.name.includes(n)))
  .filter(Boolean) as DestinationSummary[];
const LAST = TOUR.length + 1;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/* One sea tone per chapter. The last matches the globe page, so the hand-over is seamless. */
const BACKDROPS = ['#0d3b73', '#0b4f6c', '#123f8c', '#0a5c5a', '#16468a']
  .map((c) => `radial-gradient(ellipse at 60% 45%, ${c} 0%, #071c3d 52%, #030b1a 100%)`)
  .concat('radial-gradient(ellipse at 50% 42%, #0b1a3a 0%, #060d20 45%, #02040b 100%)');

interface Props {
  active: boolean;
  intro: React.ReactNode;
  onOpen: (d: DestinationSummary) => void;
  onEnter: () => void;
}

export const ScrollGlobe: React.FC<Props> = ({ active, intro, onOpen, onEnter }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef({ on: false, x: 0, y: 0, lng: 0, lat: 0, v: 0 });
  const [step, setStep] = useState(0);
  const [entering, setEntering] = useState(false);
  const live = useRef({ step, entering, active });
  live.current = { step, entering, active };

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => setStep(Math.min(LAST, Math.round(p * LAST))));

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 200);
    const rig = createEarthRig(renderer, undefined, 2200);
    scene.add(rig.group);

    let w = 1;
    let h = 1;
    const ro = new ResizeObserver(() => {
      w = mount.clientWidth || 1;
      h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(mount);

    const clock = new THREE.Clock();
    const view = { lat: 20, lng: 40, cx: 0, cy: 0, r: 1 };
    let u = scrollYProgress.get() * LAST;
    let grow = 0;
    let spin = 40;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());
      const { step: s, entering: go, active: on } = live.current;
      if (!on) return;
      const wide = w >= 900;
      const dr = drag.current;
      // u is the chapter position: 0 = intro, LAST = free globe. It glides after the scroll.
      u += (scrollYProgress.get() * LAST - u) * (reduce ? 1 : 1 - Math.exp(-dt * 9));
      grow += ((go ? 1 : 0) - grow) * (1 - Math.exp(-dt * 4.5));
      if (!reduce) spin += dt * 4;
      if (s === LAST && !dr.on) {
        dr.lng += dr.v + (reduce ? 0 : dt * 3);
        dr.v *= 0.94;
      }
      const key = (n: number) => {
        const d = TOUR[n - 1];
        const end = n === LAST;
        return {
          lat: d ? d.coords.lat : end ? 18 + dr.lat : 20,
          lng: d ? d.coords.lng : end ? 20 + dr.lng : spin,
          cx: w * (end || !wide ? 0.5 : 0.7),
          cy: h * (end ? 0.47 : wide ? 0.53 : n === 0 ? 0.74 : 0.3),
          r: Math.min(w, h) * (end ? 0.3 : d && wide ? 0.39 : 0.34),
        };
      };
      const i = Math.min(LAST - 1, Math.floor(u));
      const raw = clamp((u - i - 0.12) / 0.76);
      const f = raw * raw * (3 - 2 * raw);
      const a = key(i);
      const b = key(i + 1);
      const turn = ((((b.lng - a.lng) % 360) + 540) % 360) - 180;
      view.lat = lerp(a.lat, b.lat, f);
      view.lng = a.lng + turn * f;
      view.cx = lerp(lerp(a.cx, b.cx, f), w * 0.5, grow);
      view.cy = lerp(lerp(a.cy, b.cy, f), h * 0.5, grow);
      // Pull back slightly while travelling between places
      view.r = lerp(lerp(a.r, b.r, f) * (1 - 0.16 * Math.sin(Math.PI * f)), Math.min(w, h) * 0.42, grow);

      panels.current.forEach((el, n) => {
        if (!el) return;
        const off = u - n;
        const o = clamp(1 - (Math.abs(off) - 0.18) / 0.3) * (1 - grow);
        el.style.opacity = String(o);
        el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        el.style.transform = `translateY(${-off * 110}px)`;
      });
      shades.current.forEach((el, n) => {
        if (el) el.style.opacity = String(n === LAST ? Math.max(grow, clamp(u - n + 1)) : clamp(u - n + 1));
      });

      const q = h / 2 / (Math.tan((18 * Math.PI) / 180) * view.r);
      camera.setViewOffset(w, h, w / 2 - view.cx, h / 2 - view.cy, w, h);
      camera.position.set(...latLngToVector3(view.lat, view.lng, Math.sqrt(1 + q * q)));
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      const m = markerRef.current;
      if (m) {
        m.style.transform = `translate(${view.cx}px, ${view.cy}px)`;
        const near = Math.round(u);
        m.style.opacity = near > 0 && near < LAST && !go && Math.abs(u - near) < 0.14 ? '1' : '0';
      }
      const dir = camera.position.clone().normalize();
      DESTINATIONS_INDEX.forEach((d, i) => {
        const el = pins.current[i];
        if (!el) return;
        const v = new THREE.Vector3(...latLngToVector3(d.coords.lat, d.coords.lng, 1.01));
        const seen = final && !go && v.dot(dir) > 0.55;
        v.project(camera);
        el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
        el.style.visibility = seen ? 'visible' : 'hidden';
      });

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
      renderer.domElement.remove();
    };
  }, []);

  const final = step === LAST;
  const enter = () => {
    setEntering(true);
    window.setTimeout(onEnter, 900);
  };
  return (
    <section ref={sectionRef} className="relative" style={{ height: `${(LAST + 1) * 100}vh` }}>
      <div data-nav-dark className="sticky top-0 h-screen overflow-hidden text-white">
        {BACKDROPS.map((bg, i) => (
          <div
            key={bg}
            aria-hidden
            ref={(el) => (shades.current[i] = el)}
            className="absolute inset-0"
            style={{ background: bg, opacity: i === 0 ? 1 : 0 }}
          />
        ))}
        <div
          ref={mountRef}
          className={`absolute inset-0 ${final ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`}
          onPointerDown={(e) => {
            if (!final) return;
            Object.assign(drag.current, { on: true, x: e.clientX, y: e.clientY, v: 0 });
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d.on) return;
            d.v = -(e.clientX - d.x) * 0.25;
            d.lng += d.v;
            d.lat = Math.max(-70, Math.min(55, d.lat + (e.clientY - d.y) * 0.2));
            d.x = e.clientX;
            d.y = e.clientY;
          }}
          onPointerUp={() => (drag.current.on = false)}
          onPointerCancel={() => (drag.current.on = false)}
        />
        <div ref={markerRef} aria-hidden className="pointer-events-none absolute left-0 top-0 transition-opacity duration-300">
          <span className="absolute -left-4 -top-4 h-8 w-8 animate-ping rounded-full border-2 border-beacon" />
          <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-beacon ring-2 ring-white" />
        </div>
        {DESTINATIONS_INDEX.map((d, i) => (
          <button
            key={d.id}
            ref={(el) => (pins.current[i] = el)}
            onClick={() => onOpen(d)}
            aria-label={d.name}
            className="group invisible absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center hover:z-10"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-beacon ring-2 ring-white transition group-hover:scale-150" />
            <span className="pointer-events-none absolute left-6 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
              {d.name}
            </span>
          </button>
        ))}

        <div ref={(el) => (panels.current[0] = el)} className={`absolute inset-0 flex flex-col justify-center px-5 pt-16 sm:px-8 pointer-events-none`}>
          <div className="pointer-events-auto mx-auto w-full max-w-[1480px] max-md:-mt-[26vh]">{intro}</div>
        </div>

        {TOUR.map((d, i) => (
          <article
            key={d.id}
            ref={(el) => (panels.current[i + 1] = el)}
            className={`invisible absolute inset-x-4 bottom-5 rounded-3xl border border-white/15 bg-[#04142d]/70 p-6 backdrop-blur-md md:inset-x-auto md:bottom-auto md:left-[6vw] md:top-[22vh] md:w-[min(40vw,520px)] md:p-8`}
          >
            <p className="tnum text-sm text-beacon">
              {Math.abs(d.coords.lat).toFixed(2)}°{d.coords.lat < 0 ? 'S' : 'N'},{' '}
              {Math.abs(d.coords.lng).toFixed(2)}°{d.coords.lng < 0 ? 'W' : 'E'}
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4.4vw,4rem)] font-bold leading-[0.95] tracking-[-0.045em]">{d.name}</h2>
            <p className="mt-2 text-white/70">
              {d.region}, {d.country}
            </p>
            <p className="mt-4 font-serif text-lg leading-snug max-md:line-clamp-3">{d.shortIntro}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-sm max-md:hidden">
              {[{ label: 'Elevation', value: d.elevation }, ...d.quickFacts.slice(0, 3)].map((f) => (
                <div key={f.label}>
                  <dt className="text-white/55">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <button
              onClick={() => onOpen(d)}
              className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-beacon"
            >
              Present this place
            </button>
          </article>
        ))}

        <div ref={(el) => (panels.current[LAST] = el)} className={`invisible pointer-events-none absolute inset-x-0 bottom-[5vh] flex flex-col items-center px-5 text-center`}>
          <p className="text-[clamp(1.6rem,3.4vw,3rem)] font-bold tracking-[-0.045em]">Your turn. Drag the Earth.</p>
          <p className="mt-1 text-sm text-white/65">Tap a point to see that place.</p>
          <button
            onClick={enter}
            className="pointer-events-auto mt-4 rounded-full bg-white px-8 py-4 font-semibold text-ink transition hover:bg-beacon"
          >
            Open the globe
          </button>
        </div>

        <div aria-hidden className={`absolute right-4 top-1/2 flex -translate-y-1/2 flex-col gap-2 ${entering ? 'opacity-0' : ''}`}>
          {BACKDROPS.map((bg, i) => (
            <span key={bg} className={`w-1.5 rounded-full transition-all duration-500 ${i === step ? 'h-7 bg-beacon' : 'h-1.5 bg-white/40'}`} />
          ))}
        </div>
      </div>
    </section>
  );
};
