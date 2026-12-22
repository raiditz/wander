import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { MousePointer2, Minus, Plus, RotateCcw } from 'lucide-react';
import { CONTINENTS, FEATURED_COUNTRIES, getContinentForCountryId } from '../data/geography';
import type {
  ContinentId,
  RegionRef,
} from '../types/wander';
import {
  createHighlightPainter,
  getCountryFocus,
  latLngToVector3,
  pickCountry,
  vector3ToLatLng,
  type HighlightPainter,
  type PickedCountry,
} from '../utils/cartography';
import { createEarthRig, EARTH_RADIUS, type EarthRig } from '../globe/earth';
import { addBorders } from '../globe/detail';
import { RegionPanel } from './RegionPanel';

const FOV = 36;
const MIN_DIST = 1.12;
const MAX_DIST = 7;
const DEFAULT_DIST = 3.9;

interface CamState {
  lat: number;
  lng: number;
  dist: number;
  distTarget: number;
  target: { lat: number; lng: number } | null;
  velLat: number;
  velLng: number;
  dragging: boolean;
  autoSpin: boolean;
  lastInteract: number;
  shift: number;
}

function regionFromCountry(id: string, name: string): RegionRef {
  const meta = FEATURED_COUNTRIES[id];
  return {
    kind: 'country',
    continentId: meta?.continentId ?? getContinentForCountryId(id),
    countryId: id,
    countryName: meta?.name ?? name,
  };
}

export const GlobeView = ({ onSolar, fromSpace, focusContinent, focusDestination, onOpenRegionMap }: {
  onSolar: () => void; fromSpace: boolean; focusContinent: ContinentId | null;
  focusDestination: { coords: { lat: number; lng: number } } | null; onOpenRegionMap: (r: RegionRef) => void;
}) => {
  const solarRef = useRef(onSolar);
  const [capitals, setCapitals] = useState<[string, number, number][]>([]);
  const capRef = useRef(capitals);
  capRef.current = capitals;
  useEffect(() => { fetch(`${import.meta.env.BASE_URL}data/capitals.json`).then((r) => r.json()).then(setCapitals); }, []);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const stageRef = useRef<HTMLDivElement>(null);

  const [hover, setHover] = useState<{ id: string; name: string } | null>(null);
  const [selected, setSelected] = useState<RegionRef | null>(null);
  const [telemetry, setTelemetry] = useState({ lat: 0, lng: 0, km: 0 });
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [showHint, setShowHint] = useState(true);

  // Camera + interaction state lives in a ref so the render loop never triggers React renders
  const cam = useRef<CamState>({
    lat:
      focusDestination?.coords.lat ??
      (focusContinent ? CONTINENTS.find((c) => c.id === focusContinent)!.center.lat : 22),
    lng:
      focusDestination?.coords.lng ??
      (focusContinent ? CONTINENTS.find((c) => c.id === focusContinent)!.center.lng : 16),
    dist: focusDestination ? 2.4 : focusContinent ? 3.1 : fromSpace ? MAX_DIST : DEFAULT_DIST,
    distTarget: focusDestination ? 2.2 : focusContinent ? 3.0 : fromSpace ? MAX_DIST - 0.8 : DEFAULT_DIST,
    target: null,
    velLat: 0,
    velLng: 0,
    dragging: false,
    autoSpin: !focusContinent && !focusDestination,
    lastInteract: performance.now(),
    shift: 0,
  });

  const hoverRef = useRef<string | null>(null);
  const selectedRef = useRef<RegionRef | null>(selected);
  selectedRef.current = selected;
  const painterRef = useRef<{ painter: HighlightPainter; texture: THREE.CanvasTexture } | null>(null);

  // Imperative controls used by both the render-loop handlers and React buttons
  const ctl = useRef({
    flyTo: (_lat: number, _lng: number, _dist: number) => {},
    zoom: (_delta: number) => {},
    reset: () => {},
  });

  const selectCountry = useCallback((p: PickedCountry) => {
    const meta = FEATURED_COUNTRIES[p.id];
    const focus = getCountryFocus(p.feature);
    setSelected(regionFromCountry(p.id, p.name));
    ctl.current.flyTo(
      meta?.center.lat ?? focus.lat,
      meta?.center.lng ?? focus.lng,
      Math.min(3.3, Math.max(1.9, 1.55 + focus.span * 0.03))
    );
  }, []);

  const selectContinent = useCallback((id: ContinentId) => {
    const c = CONTINENTS.find((item) => item.id === id);
    if (!c) return;
    setSelected({ kind: 'continent', continentId: id });
    ctl.current.flyTo(c.center.lat, c.center.lng, 3.05);
  }, []);

  /* ------------------------------------------------------------------ */
  /* Highlight overlay repaint                                            */
  /* ------------------------------------------------------------------ */
  const repaint = useCallback(() => {
    const p = painterRef.current;
    if (!p) return;
    const sel = selectedRef.current;
    let ids: string[] = [];
    if (sel?.kind === 'country' && sel.countryId) ids = [sel.countryId];
    if (sel?.kind === 'continent' && sel.continentId) {
      const c = CONTINENTS.find((item) => item.id === sel.continentId);
      ids = c ? c.countryIds : [];
    }
    p.painter.paint(ids, hoverRef.current, sel?.kind === 'country');
    p.texture.needsUpdate = true;
  }, []);

  useEffect(() => {
    hoverRef.current = hover?.id ?? null;
    repaint();
  }, [hover, selected, repaint]);

  // Warm the country index so the first hover is instant; close panel with Escape
  useEffect(() => {
    pickCountry(0, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ------------------------------------------------------------------ */
  /* Three.js scene                                                       */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.display = 'block';
    container.appendChild(dom);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);
    const rig: EarthRig = createEarthRig(renderer, () => setReady(true));
    scene.add(rig.group);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const applySize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      dom.style.width = `${width}px`;
      dom.style.height = `${height}px`;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    applySize();
    const ro = new ResizeObserver(applySize);
    ro.observe(container);

    // Vector overlays (borders + hover/selection highlight)
    const painter = createHighlightPainter(2048, 1024);
    const highlightTex = new THREE.CanvasTexture(painter.canvas);
    highlightTex.premultiplyAlpha = true;
    highlightTex.anisotropy = 4;
    highlightTex.colorSpace = THREE.NoColorSpace;
    painterRef.current = { painter, texture: highlightTex };
    const stateLines = addBorders(scene);
    rig.setOverlays(null, highlightTex);
    repaint();

    /* ---- controls ---- */
    const s = cam.current;
    const pointers = new Map<number, { x: number; y: number }>();
    let downAt = { x: 0, y: 0, t: 0 };
    let moved = 0;
    let pinchStart = 0;
    let pinchDist = 0;
    const pointerPos = { x: 0, y: 0, inside: false };
    let hoverId: string | null = null;

    const markInteract = () => {
      s.lastInteract = performance.now();
      s.autoSpin = false;
      setShowHint(false);
    };

    const degPerPixel = () => {
      const tanHalf = Math.tan((FOV * Math.PI) / 360);
      return (57.2958 * tanHalf * Math.sqrt(Math.max(0.05, s.dist * s.dist - 1))) / (height / 2);
    };

    ctl.current.flyTo = (lat, lng, dist) => {
      markInteract();
      s.target = { lat, lng };
      s.distTarget = dist;
      s.velLat = 0;
      s.velLng = 0;
    };
    ctl.current.zoom = (delta) => {
      if (delta > 0 && s.distTarget >= MAX_DIST - 0.01) return solarRef.current();
      markInteract();
      s.distTarget = Math.max(MIN_DIST, Math.min(MAX_DIST, s.distTarget + delta));
    };
    ctl.current.reset = () => {
      s.target = { lat: 20, lng: 14 };
      s.distTarget = DEFAULT_DIST;
      s.autoSpin = true;
      s.lastInteract = performance.now();
      setSelected(null);
    };

    // If we arrived with a focus, glide into place
    if (focusDestination) {
      ctl.current.flyTo(focusDestination.coords.lat, focusDestination.coords.lng, 2.2);
    } else if (focusContinent) {
      const c = CONTINENTS.find((item) => item.id === focusContinent);
      if (c) ctl.current.flyTo(c.center.lat, c.center.lng, 3.0);
    }

    const ray = new THREE.Vector3();
    const origin = new THREE.Vector3();
    const hitPoint = new THREE.Vector3();

    /** Screen point -> {lat,lng} on the globe, or null if it misses the planet. */
    const screenToLatLng = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      origin.copy(camera.position);
      ray.set(nx, ny, 0.5).unproject(camera).sub(origin).normalize();
      const b = origin.dot(ray);
      const c = origin.lengthSq() - EARTH_RADIUS * EARTH_RADIUS;
      const disc = b * b - c;
      if (disc < 0) return null;
      const t = -b - Math.sqrt(disc);
      if (t < 0) return null;
      hitPoint.copy(origin).addScaledVector(ray, t);
      return vector3ToLatLng(hitPoint.x, hitPoint.y, hitPoint.z);
    };

    const handleTap = (x: number, y: number) => {
      const hit = screenToLatLng(x, y);
      const picked = hit ? pickCountry(hit.lat, hit.lng) : null;
      if (picked) selectCountry(picked);
      else setSelected(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.setPointerCapture(e.pointerId);
      markInteract();
      s.target = null;
      s.dragging = true;
      downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        pinchDist = s.distTarget;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerPos.x = e.clientX;
      pointerPos.y = e.clientY;
      pointerPos.inside = true;
      if (tooltipRef.current) {
        const rect = container.getBoundingClientRect();
        tooltipRef.current.style.transform = `translate3d(${e.clientX - rect.left + 16}px, ${e.clientY - rect.top + 18}px, 0)`;
      }

      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart > 0 && d > 0) {
          if (pinchDist * (pinchStart / d) > MAX_DIST * 1.15) solarRef.current();
          s.distTarget = Math.max(MIN_DIST, Math.min(MAX_DIST, pinchDist * (pinchStart / d)));
        }
        return;
      }

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      moved += Math.abs(dx) + Math.abs(dy);
      const k = degPerPixel();
      s.lng -= dx * k;
      s.lat = Math.max(-82, Math.min(82, s.lat + dy * k));
      s.velLng = -dx * k * 60;
      s.velLat = dy * k * 60;
    };

    const onPointerUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (dom.hasPointerCapture(e.pointerId)) dom.releasePointerCapture(e.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (pointers.size === 0) {
        s.dragging = false;
        const isTap = moved < 8 && performance.now() - downAt.t < 450;
        if (isTap) handleTap(e.clientX, e.clientY);
      }
    };

    const onPointerLeave = () => {
      pointerPos.inside = false;
      if (hoverId !== null) {
        hoverId = null;
        setHover(null);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      markInteract();
      if (e.deltaY > 0 && s.distTarget >= MAX_DIST - 0.01) return solarRef.current();
      s.distTarget = Math.max(MIN_DIST, Math.min(MAX_DIST, s.distTarget * Math.exp(e.deltaY * 0.0014)));
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('wheel', onWheel, { passive: false });

    /* ---- render loop ---- */
    const clock = new THREE.Clock();
    let raf = 0;
    let frame = 0;
    const camDir = new THREE.Vector3();
    const pinVec = new THREE.Vector3();
    const pinNormal = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      frame += 1;

      // Fly-to
      if (s.target) {
        const k = 1 - Math.exp(-dt * 4.4);
        const dLng = ((s.target.lng - s.lng + 540) % 360) - 180;
        const dLat = s.target.lat - s.lat;
        s.lat += dLat * k;
        s.lng += dLng * k;
        if (Math.abs(dLat) < 0.05 && Math.abs(dLng) < 0.05) s.target = null;
      } else if (!s.dragging) {
        // Inertia
        s.lng += s.velLng * dt;
        s.lat = Math.max(-82, Math.min(82, s.lat + s.velLat * dt));
        const decay = Math.exp(-dt * 3.4);
        s.velLng *= decay;
        s.velLat *= decay;
        // Resume the slow idle spin after a quiet moment
        if (!s.autoSpin && !selectedRef.current && performance.now() - s.lastInteract > 6000) {
          s.autoSpin = true;
        }
        if (s.autoSpin) s.lng += dt * 4.2;
      }
      s.dist += (s.distTarget - s.dist) * (1 - Math.exp(-dt * 5));

      if (s.lng > 180) s.lng -= 360;
      if (s.lng < -180) s.lng += 360;

      // Shift the planet left to make room for the region panel on wide screens
      const wantShift = selectedRef.current && window.innerWidth >= 768 ? 0.15 : 0;
      s.shift += (wantShift - s.shift) * (1 - Math.exp(-dt * 5));
      camera.setViewOffset(width, height, s.shift * width, 0, width, height);

      const [cx, cy, cz] = latLngToVector3(s.lat, s.lng, s.dist);
      camera.position.set(cx, cy, cz);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      rig.setSunFromCamera(camera);
      rig.update(dt);
      renderer.render(scene, camera);

      // Hover picking
      if (pointerPos.inside && !s.dragging && frame % 2 === 0) {
        const hit = screenToLatLng(pointerPos.x, pointerPos.y);
        const picked = hit ? pickCountry(hit.lat, hit.lng) : null;
        const nextId = picked ? picked.id : null;
        if (nextId !== hoverId) {
          hoverId = nextId;
          setHover(picked ? { id: picked.id, name: picked.name } : null);
        }
      }

      stateLines.visible = s.dist < 2.6;
      rig.group.traverse((o) => {
        if ((o as any).material?.fragmentShader?.includes('uShift')) o.visible = s.dist > 2;
      });
      camDir.copy(camera.position).normalize();
      const used = new Set<string>();
      for (const [name, lat, lng] of capRef.current) {
        const el = pinRefs.current.get(name);
        if (!el) continue;
        pinVec.set(...latLngToVector3(lat, lng, 1.002));
        const facing = pinNormal.copy(pinVec).normalize().dot(camDir) - 1 / s.dist;
        pinVec.project(camera);
        const sx = (pinVec.x * 0.5 + 0.5) * width;
        const sy = (-pinVec.y * 0.5 + 0.5) * height;
        const cell = `${Math.round(sx / 80)},${Math.round(sy / 22)}`;
        const show = s.dist < 2.6 && facing > 0.02 && !used.has(cell);
        if (show) used.add(cell);
        el.style.display = show ? 'block' : 'none';
        el.style.transform = `translate(${sx}px, ${sy}px)`;
      }
      if (stageRef.current) {
        stageRef.current.dataset.zoomed = s.dist < 2.9 ? 'true' : 'false';
      }

      if (frame % 8 === 0) {
        setTelemetry({
          lat: Math.round(s.lat * 10) / 10,
          lng: Math.round(s.lng * 10) / 10,
          km: Math.round(((s.dist - EARTH_RADIUS) * 6371) / 10) * 10,
        });
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('wheel', onWheel);
      painterRef.current = null;
      highlightTex.dispose();
      rig.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
    // The scene is created once; everything it needs afterwards is read from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cursor feedback
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.cursor = hover ? 'pointer' : 'grab';
    }
  }, [hover]);

  const activeContinentId = selected?.continentId ?? null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative h-screen w-full select-none overflow-hidden bg-space text-white"
      style={{
        background: 'radial-gradient(ellipse at 50% 42%, #0b1a3a 0%, #060d20 45%, #02040b 100%)',
      }}
    >
      <div ref={stageRef} data-zoomed="false" className="group/stage absolute inset-0">
        {/* Three.js mount */}
        <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

        {/* Loading veil */}
        <AnimatePresence>
          {!ready && !webglFailed && (
            <motion.div
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
            >
              <div className="flex items-center gap-3 rounded-full glass-dark px-5 py-2.5 text-sm text-white/80">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                Loading Earth
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {webglFailed && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="max-w-md text-lg font-medium">
              Your browser could not start 3D graphics, so the globe is unavailable. You can still browse by
              continent.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {CONTINENTS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => selectContinent(c.id)}
                  className="rounded-full glass-dark px-4 py-2 text-sm hover:bg-white/15"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {capitals.map(([name]) => (
            <div key={name} ref={(el) => { if (el) pinRefs.current.set(name, el); }} className="absolute left-0 top-0 hidden">
              <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-white bg-beacon" />
              <span className="absolute left-2.5 -top-2 whitespace-nowrap text-xs font-semibold [text-shadow:0_0_4px_#000]">{name}</span>
            </div>
          ))}
        </div>

        {/* Country hover tooltip */}
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block"
          style={{ transform: 'translate3d(-999px,-999px,0)' }}
        >
          <AnimatePresence>
            {hover && (
              <motion.div
                key={hover.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="rounded-2xl bg-white px-3.5 py-2 text-ink shadow-[0_12px_30px_-8px_rgba(0,0,0,0.55)]"
              >
                <div className="text-sm font-semibold leading-tight">{hover.name}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Telemetry + zoom (top right, slides left when the panel is open on wide screens) */}
      <div
        className={`pointer-events-auto absolute top-24 z-20 hidden flex-col items-end gap-2.5 transition-[right] duration-500 md:flex ${
          selected ? 'right-[24rem]' : 'right-5 lg:right-8'
        }`}
      >
        <div className="tnum rounded-full glass-dark px-4 py-2 text-xs text-white/80">
          {Math.abs(telemetry.lat).toFixed(1)}°{telemetry.lat >= 0 ? 'N' : 'S'}{' '}
          {Math.abs(telemetry.lng).toFixed(1)}°{telemetry.lng >= 0 ? 'E' : 'W'}
          <span className="mx-2 text-white/30">|</span>
          {telemetry.km.toLocaleString()} km up
        </div>
        <div className="flex flex-col gap-1 rounded-full glass-dark p-1">
          <button
            onClick={() => ctl.current.zoom(-0.6)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => ctl.current.zoom(0.6)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            onClick={() => ctl.current.reset()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15"
            aria-label="Reset view"
            title="Reset view"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom: hint + continent chips */}
      <div
        className={`pointer-events-none absolute inset-x-4 bottom-5 z-20 flex flex-col items-center gap-3 transition-[padding] duration-500 ${
          selected ? 'max-md:hidden md:pr-[24rem]' : ''
        }`}
      >
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="hidden items-center gap-2 rounded-full glass-dark px-4 py-1.5 text-xs text-white/80 sm:flex"
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              <span>Drag to turn the Earth, scroll to zoom (keep zooming out for space), click any country to open it</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full glass-dark p-1 no-scrollbar">
          {CONTINENTS.map((c) => {
            const active = activeContinentId === c.id;
            return (
              <button
                key={c.id}
                onClick={() => selectContinent(c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  active ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/12 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Region panel */}
      <AnimatePresence mode="wait">
        {selected && <RegionPanel region={selected} onClose={() => setSelected(null)} onOpenMap={onOpenRegionMap} />}
      </AnimatePresence>
    </motion.div>
  );
};
