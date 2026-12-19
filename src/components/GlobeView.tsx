import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Globe2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import { DESTINATIONS_INDEX, filterDestinationsByMode } from '../data/destinationsIndex';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { createEarthTextureCanvas, latLngToVector3 } from '../utils/cartography';
import { ProgressiveImage } from './ProgressiveImage';

interface GlobeViewProps {
  activeMode: ExplorationMode;
  onChangeMode: (mode: ExplorationMode) => void;
  focusContinent: ContinentId | null;
  focusDestination: DestinationSummary | null;
  onSelectContinent: (continentId: ContinentId) => void;
  onSelectDestination: (destination: DestinationSummary) => void;
  onBackHome: () => void;
}

interface ProjectedMarker {
  destination: DestinationSummary;
  x: number;
  y: number;
  visible: boolean;
  depthOpacity: number;
}

const GLOBE_RADIUS = 1.65;

export const GlobeView: React.FC<GlobeViewProps> = ({
  activeMode,
  onChangeMode,
  focusContinent,
  focusDestination,
  onSelectContinent,
  onSelectDestination,
  onBackHome,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredContinent, setHoveredContinent] = useState<ContinentId | null>(null);
  const [transitioningContinent, setTransitioningContinent] = useState<ContinentId | null>(null);
  const [hoveredDestId, setHoveredDestId] = useState<string | null>(null);
  const [projectedMarkers, setProjectedMarkers] = useState<ProjectedMarker[]>([]);
  const [telemetry, setTelemetry] = useState({ lat: 24, lng: 18, alt: 4.5 });

  const filteredDestinations = useMemo(
    () => filterDestinationsByMode(DESTINATIONS_INDEX, activeMode),
    [activeMode]
  );

  // Mutable animation & interaction state kept in refs for 60fps Three.js loop
  const cameraStateRef = useRef({
    lat: focusDestination ? focusDestination.coords.lat : focusContinent ? CONTINENTS.find((c) => c.id === focusContinent)!.center.lat : 22,
    lng: focusDestination ? focusDestination.coords.lng : focusContinent ? CONTINENTS.find((c) => c.id === focusContinent)!.center.lng : 16,
    distance: focusDestination ? 3.2 : 4.65,
    targetLat: null as number | null,
    targetLng: null as number | null,
    targetDistance: null as number | null,
    velLat: 0,
    velLng: 0,
    isDragging: false,
    autoSpin: !focusContinent && !focusDestination,
  });

  const globeMatRef = useRef<THREE.MeshPhongMaterial | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const filteredRef = useRef(filteredDestinations);
  filteredRef.current = filteredDestinations;

  // Apply continent/destination focus changes smoothly
  useEffect(() => {
    if (focusDestination) {
      cameraStateRef.current.targetLat = focusDestination.coords.lat;
      cameraStateRef.current.targetLng = focusDestination.coords.lng;
      cameraStateRef.current.targetDistance = 3.15;
      cameraStateRef.current.autoSpin = false;
    } else if (focusContinent) {
      const c = CONTINENTS.find((item) => item.id === focusContinent);
      if (c) {
        cameraStateRef.current.targetLat = c.center.lat;
        cameraStateRef.current.targetLng = c.center.lng;
        cameraStateRef.current.targetDistance = 3.7;
        cameraStateRef.current.autoSpin = false;
      }
    }
  }, [focusContinent, focusDestination]);

  // Swap Earth canvas texture when hovering or transitioning a continent
  useEffect(() => {
    const highlightKey = transitioningContinent || hoveredContinent || 'none';
    const mat = globeMatRef.current;
    if (!mat) return;

    let tex = textureCacheRef.current.get(highlightKey);
    if (!tex) {
      const canvas = createEarthTextureCanvas(
        transitioningContinent || hoveredContinent || null
      );
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      textureCacheRef.current.set(highlightKey, tex);
    }
    mat.map = tex;
    mat.needsUpdate = true;
  }, [hoveredContinent, transitioningContinent]);

  // Initialize Three.js Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Subtle deep-space starfield
    const starCount = 1400;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.08,
      transparent: true,
      opacity: 0.55,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting
    const ambient = new THREE.AmbientLight(0xbfe3ff, 1.35);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xe0f2fe, 1.5);
    sunLight.position.set(6, 3.5, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Earth Sphere
    const baseCanvas = createEarthTextureCanvas(null);
    const baseTex = new THREE.CanvasTexture(baseCanvas);
    baseTex.colorSpace = THREE.SRGBColorSpace;
    baseTex.anisotropy = 4;
    textureCacheRef.current.set('none', baseTex);

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72);
    const earthMat = new THREE.MeshPhongMaterial({
      map: baseTex,
      specular: new THREE.Color(0x1d4ed8),
      shininess: 18,
    });
    globeMatRef.current = earthMat;
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Atmospheric Fresnel Glow Shell
    const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.075, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.22, 0.74, 0.98, 1.0) * intensity * 1.15;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    // Thin orbital latitude rings for subtle aerospace polish
    const ringGeo = new THREE.RingGeometry(GLOBE_RADIUS * 1.24, GLOBE_RADIUS * 1.243, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.08,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.25;
    ringMesh.rotation.y = 0.15;
    scene.add(ringMesh);

    // Pointer drag & wheel zoom handlers
    const dom = renderer.domElement;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      cameraStateRef.current.isDragging = true;
      cameraStateRef.current.autoSpin = false;
      cameraStateRef.current.targetLat = null;
      cameraStateRef.current.targetLng = null;
      cameraStateRef.current.targetDistance = null;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!cameraStateRef.current.isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const sensitivity = 0.18 * (cameraStateRef.current.distance / 4.5);
      cameraStateRef.current.velLng = -dx * sensitivity;
      cameraStateRef.current.velLat = dy * sensitivity;

      cameraStateRef.current.lng += cameraStateRef.current.velLng;
      cameraStateRef.current.lat = Math.max(
        -72,
        Math.min(72, cameraStateRef.current.lat + cameraStateRef.current.velLat)
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      cameraStateRef.current.isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraStateRef.current.targetDistance = null;
      cameraStateRef.current.distance = Math.max(
        2.5,
        Math.min(7.2, cameraStateRef.current.distance + e.deltaY * 0.0022)
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId = 0;
    let frameCounter = 0;
    const tempVec = new THREE.Vector3();
    const camDir = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const state = cameraStateRef.current;

      // Smooth Fly-to Target Interpolation
      if (state.targetLat !== null && state.targetLng !== null) {
        const dLat = state.targetLat - state.lat;
        // Shortest longitudinal delta across +/-180
        let dLng = ((state.targetLng - state.lng + 540) % 360) - 180;
        state.lat += dLat * 0.085;
        state.lng += dLng * 0.085;

        if (Math.abs(dLat) < 0.05 && Math.abs(dLng) < 0.05) {
          state.targetLat = null;
          state.targetLng = null;
        }
      } else if (!state.isDragging) {
        // Inertia damping
        state.lng += state.velLng;
        state.lat = Math.max(-72, Math.min(72, state.lat + state.velLat));
        state.velLng *= 0.92;
        state.velLat *= 0.92;

        if (state.autoSpin && Math.abs(state.velLng) < 0.01) {
          state.lng += 0.065;
        }
      }

      if (state.targetDistance !== null) {
        const dDist = state.targetDistance - state.distance;
        state.distance += dDist * 0.08;
        if (Math.abs(dDist) < 0.01) state.targetDistance = null;
      }

      // Normalize longitude for telemetry clarity
      if (state.lng > 180) state.lng -= 360;
      if (state.lng < -180) state.lng += 360;

      const [cx, cy, cz] = latLngToVector3(state.lat, state.lng, state.distance);
      camera.position.set(cx, cy, cz);
      camera.lookAt(0, 0, 0);

      stars.rotation.y += 0.00018;
      ringMesh.rotation.z += 0.0008;

      renderer.render(scene, camera);

      // Project 3D destination coordinates to 2D screen coordinates
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camDir.copy(camera.position).normalize();

      const nextMarkers: ProjectedMarker[] = filteredRef.current.map((dest) => {
        const [px, py, pz] = latLngToVector3(
          dest.coords.lat,
          dest.coords.lng,
          GLOBE_RADIUS * 1.01
        );
        tempVec.set(px, py, pz);
        const surfaceNormal = tempVec.clone().normalize();
        const facingDot = surfaceNormal.dot(camDir);
        const visible = facingDot > 0.14;
        const depthOpacity = Math.max(0, Math.min(1, (facingDot - 0.14) / 0.3));

        tempVec.project(camera);
        const sx = (tempVec.x * 0.5 + 0.5) * w;
        const sy = (-tempVec.y * 0.5 + 0.5) * h;

        return { destination: dest, x: sx, y: sy, visible, depthOpacity };
      });
      setProjectedMarkers(nextMarkers);

      frameCounter++;
      if (frameCounter % 8 === 0) {
        setTelemetry({
          lat: Number(state.lat.toFixed(1)),
          lng: Number(state.lng.toFixed(1)),
          alt: Number((state.distance - GLOBE_RADIUS).toFixed(2)),
        });
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      earthGeo.dispose();
      earthMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      textureCacheRef.current.forEach((t) => t.dispose());
      textureCacheRef.current.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleContinentClick = (continentId: ContinentId) => {
    const c = CONTINENTS.find((item) => item.id === continentId);
    if (!c) return;
    setTransitioningContinent(continentId);
    cameraStateRef.current.autoSpin = false;
    cameraStateRef.current.targetLat = c.center.lat;
    cameraStateRef.current.targetLng = c.center.lng;
    cameraStateRef.current.targetDistance = 2.75;

    setTimeout(() => {
      onSelectContinent(continentId);
      setTransitioningContinent(null);
    }, 680);
  };

  const handleZoom = (delta: number) => {
    cameraStateRef.current.targetDistance = Math.max(
      2.5,
      Math.min(7.2, cameraStateRef.current.distance + delta)
    );
  };

  const handleResetView = () => {
    cameraStateRef.current.targetLat = 20;
    cameraStateRef.current.targetLng = 14;
    cameraStateRef.current.targetDistance = 4.65;
    cameraStateRef.current.autoSpin = true;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#0b1f44_0%,#040914_72%)] select-none"
    >
      {/* Subtle Cartographic Grid Backdrop */}
      <div className="pointer-events-none absolute inset-0 cartographic-grid opacity-25" />

      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Beacons Overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {projectedMarkers.map(({ destination, x, y, visible, depthOpacity }) => {
          if (!visible) return null;
          const isHovered = hoveredDestId === destination.id;
          const isFocused = focusDestination?.id === destination.id;
          return (
            <div
              key={destination.id}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0)`,
                opacity: depthOpacity,
              }}
              className="pointer-events-auto absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"
            >
              <button
                onMouseEnter={() => setHoveredDestId(destination.id)}
                onMouseLeave={() => setHoveredDestId(null)}
                onClick={() => onSelectDestination(destination)}
                className="group relative flex items-center justify-center focus:outline-none"
                aria-label={`Preview ${destination.name}`}
              >
                {/* Pulsing radar ring */}
                <span
                  className={`absolute h-6 w-6 rounded-full border border-sky-300/60 ${
                    isHovered || isFocused ? 'animate-beacon bg-sky-400/20' : 'opacity-40'
                  }`}
                />
                {/* Beacon core */}
                <span
                  className={`relative h-3 w-3 rounded-full border border-white/80 transition-all duration-300 ${
                    isHovered || isFocused
                      ? 'scale-125 bg-sky-300 shadow-[0_0_18px_#38BDF8]'
                      : 'bg-sky-400/90 shadow-[0_0_10px_rgba(56,189,248,0.8)] group-hover:scale-125'
                  }`}
                />

                {/* Label pill */}
                <span
                  className={`ml-2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all duration-200 ${
                    isHovered || isFocused
                      ? 'bg-sky-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.6)]'
                      : 'glass-pill text-slate-100/90'
                  }`}
                >
                  {destination.name}
                </span>
              </button>

              {/* Floating Hover Preview Card */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute left-1/2 bottom-full z-40 mb-3 w-64 -translate-x-1/2 overflow-hidden rounded-2xl glass-panel p-2"
                  >
                    <ProgressiveImage
                      src={destination.thumbnailImage}
                      alt={destination.name}
                      className="h-28 w-full rounded-xl"
                    />
                    <div className="p-2">
                      <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                        <MapPin className="h-3 w-3" />
                        <span>{destination.country}</span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        {destination.name}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300">
                        {destination.shortIntro}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* FLOATING CONTROLS — EXPLORATION MODES (LEFT)                      */}
      {/* ================================================================= */}
      <aside className="pointer-events-auto absolute left-4 top-24 z-20 hidden md:flex flex-col gap-2 sm:left-6 lg:left-10">
        <div className="glass-panel w-52 rounded-2xl p-3">
          <div className="mb-2 flex items-center gap-2 px-1 font-mono text-[10px] uppercase tracking-widest text-sky-300/80">
            <Layers className="h-3.5 w-3.5" />
            <span>Exploration Layer</span>
          </div>
          <div className="space-y-1">
            {EXPLORATION_MODES.map((mode) => {
              const active = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => onChangeMode(mode.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition-all ${
                    active
                      ? 'bg-sky-400/20 font-semibold text-sky-200 border border-sky-300/35'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <span>{mode.shortLabel}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {filterDestinationsByMode(DESTINATIONS_INDEX, mode.id).length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Mobile Compact Mode Scroller */}
      <div className="pointer-events-auto absolute inset-x-4 top-20 z-20 flex md:hidden items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {EXPLORATION_MODES.map((mode) => {
          const active = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onChangeMode(mode.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                active ? 'bg-sky-400 text-slate-950' : 'glass-pill text-slate-200'
              }`}
            >
              {mode.shortLabel}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TOP-RIGHT TELEMETRY & CAMERA CONTROLS                             */}
      {/* ================================================================= */}
      <div className="pointer-events-auto absolute right-4 top-24 z-20 flex flex-col items-end gap-2.5 sm:right-6 lg:right-10">
        <div className="glass-pill hidden sm:flex items-center gap-3 rounded-2xl px-4 py-2.5 font-mono text-[11px] text-slate-300">
          <Compass className="h-4 w-4 text-sky-400" />
          <span>
            {telemetry.lat >= 0 ? `${telemetry.lat}°N` : `${Math.abs(telemetry.lat)}°S`} ·{' '}
            {telemetry.lng >= 0 ? `${telemetry.lng}°E` : `${Math.abs(telemetry.lng)}°W`}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-300">{filteredDestinations.length} Active Pins</span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-2xl glass-pill p-1.5">
          <button
            onClick={() => handleZoom(-0.7)}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-sky-400/20 hover:text-white"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleZoom(0.7)}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-sky-400/20 hover:text-white"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            onClick={handleResetView}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-sky-400/20 hover:text-white"
            aria-label="Reset globe view"
            title="Reset Globe"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          onClick={onBackHome}
          className="rounded-full glass-pill px-3.5 py-1.5 text-[11px] font-medium text-slate-300 hover:text-white"
        >
          ← Homepage
        </button>
      </div>

      {/* ================================================================= */}
      {/* BOTTOM FLOATING CONTINENT SELECTOR BAR                            */}
      {/* ================================================================= */}
      <div className="pointer-events-auto absolute inset-x-4 bottom-5 z-20 flex flex-col items-center gap-2">
        <div className="hidden sm:flex items-center gap-2 rounded-full glass-pill px-4 py-1 font-mono text-[10px] uppercase tracking-widest text-sky-300/80">
          <Globe2 className="h-3 w-3" />
          <span>Drag to rotate · Hover continent to highlight · Click to dive in</span>
        </div>

        <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full glass-panel p-1.5 no-scrollbar">
          {CONTINENTS.map((continent) => {
            const isHovered = hoveredContinent === continent.id;
            const isTransitioning = transitioningContinent === continent.id;
            return (
              <button
                key={continent.id}
                onMouseEnter={() => {
                  setHoveredContinent(continent.id);
                  cameraStateRef.current.autoSpin = false;
                  cameraStateRef.current.targetLat = continent.center.lat;
                  cameraStateRef.current.targetLng = continent.center.lng;
                }}
                onMouseLeave={() => setHoveredContinent(null)}
                onClick={() => handleContinentClick(continent.id)}
                className={`group flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-300 ${
                  isTransitioning
                    ? 'bg-sky-400 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.7)]'
                    : isHovered
                    ? 'bg-sky-400/25 text-white border border-sky-300/45'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <span>{continent.name}</span>
                <ArrowRight className="h-3 w-3 opacity-0 -ml-1 transition-all group-hover:opacity-100 group-hover:ml-0" />
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
