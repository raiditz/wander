import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { ArrowLeft, ArrowRight, Globe2, MapPin, Mountain, Compass } from 'lucide-react';
import { getDestinationsByCountryId } from '../data/destinationsIndex';
import { getContinentById } from '../data/geography';
import type { CountryMeta, DestinationSummary } from '../types/wander';
import { getCountryFeatureById, getWorldCountryFeatures } from '../utils/cartography';
import { ProgressiveImage } from './ProgressiveImage';

interface CountryMapViewProps {
  country: CountryMeta;
  onSelectDestination: (destination: DestinationSummary) => void;
  onBackToContinent: () => void;
  onBackToGlobe: () => void;
}

const VIEW_W = 1040;
const VIEW_H = 680;

// Custom zoom bounding boxes for wide/archipelagic countries (e.g. USA, Fiji, Chile)
const COUNTRY_BOUNDS_OVERRIDE: Record<string, [[number, number], [number, number]]> = {
  '840': [[-126, 24], [-66, 50]], // Continental US focus
  '242': [[176.2, -19.5], [180, -15.5]], // Fiji archipelago
  '152': [[-76, -55], [-66, -18]],
};

export const CountryMapView: React.FC<CountryMapViewProps> = ({
  country,
  onSelectDestination,
  onBackToContinent,
  onBackToGlobe,
}) => {
  const continent = useMemo(() => getContinentById(country.continentId), [country.continentId]);
  const countryDestinations = useMemo(
    () => getDestinationsByCountryId(country.id),
    [country.id]
  );

  const [hoveredDestId, setHoveredDestId] = useState<string | null>(
    countryDestinations[0]?.id ?? null
  );

  const countryFeature = useMemo(() => getCountryFeatureById(country.id), [country.id]);
  const allFeatures = useMemo(() => getWorldCountryFeatures(), []);

  const { projection, pathGen } = useMemo(() => {
    const override = COUNTRY_BOUNDS_OVERRIDE[country.id];
    const fitTarget = override
      ? {
          type: 'LineString' as const,
          coordinates: [
            [override[0][0], override[0][1]],
            [override[1][0], override[0][1]],
            [override[1][0], override[1][1]],
            [override[0][0], override[1][1]],
            [override[0][0], override[0][1]],
          ],
        }
      : countryFeature;

    const proj = geoMercator();
    if (fitTarget) {
      proj.fitExtent(
        [
          [110, 90],
          [VIEW_W - 110, VIEW_H - 90],
        ],
        fitTarget
      );
    } else {
      proj.center([country.center.lng, country.center.lat]).scale(1200).translate([VIEW_W / 2, VIEW_H / 2]);
    }

    return { projection: proj, pathGen: geoPath(proj) };
  }, [country.id, country.center, countryFeature]);

  const activeHoverDest =
    countryDestinations.find((d) => d.id === hoveredDestId) ?? countryDestinations[0] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.07 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_55%_48%,#102b58_0%,#061124_65%,#040914_100%)]"
    >
      <div className="pointer-events-none absolute inset-0 cartographic-grid opacity-50" />

      {/* Main Country Cartographic SVG */}
      <div className="absolute inset-0 flex items-center justify-center md:pl-80">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-full w-full max-h-screen object-contain"
          aria-label={`${country.name} geographical map`}
        >
          <defs>
            <filter id="country-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="focus-country-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e4e8c" />
              <stop offset="100%" stopColor="#133566" />
            </linearGradient>
          </defs>

          {/* Neighboring countries softly rendered for continuity */}
          <g className="opacity-35">
            {allFeatures.map((feat, idx) => {
              const id = feat.id != null ? String(feat.id) : `n-${idx}`;
              if (id === country.id) return null;
              const d = pathGen(feat);
              if (!d) return null;
              return (
                <path
                  key={id}
                  d={d}
                  fill="#08162e"
                  stroke="rgba(125, 211, 252, 0.16)"
                  strokeWidth={0.75}
                />
              );
            })}
          </g>

          {/* Selected Country Focus Shape */}
          {countryFeature && (
            <path
              d={pathGen(countryFeature) ?? undefined}
              fill="url(#focus-country-fill)"
              stroke="#7dd3fc"
              strokeWidth={2}
              filter="url(#country-glow)"
            />
          )}

          {/* Destination Interactive Markers */}
          <g>
            {countryDestinations.map((dest) => {
              const projected = projection([dest.coords.lng, dest.coords.lat]);
              if (!projected) return null;
              const [cx, cy] = projected;
              const isHovered = hoveredDestId === dest.id;

              return (
                <g
                  key={dest.id}
                  transform={`translate(${cx}, ${cy})`}
                  onMouseEnter={() => setHoveredDestId(dest.id)}
                  onClick={() => onSelectDestination(dest)}
                  className="cursor-pointer"
                >
                  <circle
                    r={isHovered ? 24 : 15}
                    fill="rgba(56, 189, 248, 0.22)"
                    className="transition-all duration-300"
                  />
                  <circle
                    r={isHovered ? 13 : 9}
                    fill="rgba(56, 189, 248, 0.35)"
                  />
                  <circle
                    r={isHovered ? 6.5 : 5}
                    fill="#FFFFFF"
                    stroke="#38BDF8"
                    strokeWidth={2.5}
                  />

                  <g transform="translate(14, -10)">
                    <rect
                      x={0}
                      y={-12}
                      width={dest.name.length * 7.2 + 24}
                      height={26}
                      rx={13}
                      fill={isHovered ? '#38BDF8' : 'rgba(6, 14, 31, 0.88)'}
                      stroke="#7dd3fc"
                      strokeOpacity={isHovered ? 1 : 0.45}
                      strokeWidth={1}
                    />
                    <text
                      x={12}
                      y={4.5}
                      fontSize={12}
                      fontWeight={600}
                      fill={isHovered ? '#040914' : '#F8FAFC'}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {dest.name}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Left Floating Country Information & Destination List */}
      <aside className="pointer-events-auto absolute left-4 top-22 bottom-5 z-20 flex w-[calc(100%-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl glass-panel sm:left-6 lg:left-10 max-h-[42vh] md:max-h-none">
        <div className="border-b border-sky-200/10 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onBackToContinent}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:bg-sky-400/20 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>{continent.name}</span>
            </button>
            <button
              onClick={onBackToGlobe}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Globe2 className="h-3 w-3" />
              <span>Globe</span>
            </button>
          </div>

          <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-sky-400">
            Country Focus · {continent.name}
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium text-white">
            {country.name}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{country.tagline}</p>

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-[11px]">
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400">
                Capital
              </span>
              <span className="font-medium text-slate-100">{country.capital}</span>
            </div>
            <div>
              <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400">
                Best Season
              </span>
              <span className="font-medium text-sky-200">{country.bestSeason}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <p className="px-1 font-mono text-[10px] uppercase tracking-widest text-sky-300/80">
            Destinations in {country.name} ({countryDestinations.length})
          </p>

          {countryDestinations.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
              <Compass className="mx-auto mb-2 h-6 w-6 text-sky-400/50" />
              <p className="text-xs font-medium text-slate-300">
                Cartographic Sector Mapped
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                This country’s vector boundaries are active; select a neighboring featured country in {continent.name} for full documentary stories.
              </p>
            </div>
          ) : (
            countryDestinations.map((dest) => {
              const isSelected = hoveredDestId === dest.id;
              return (
                <button
                  key={dest.id}
                  onMouseEnter={() => setHoveredDestId(dest.id)}
                  onClick={() => onSelectDestination(dest)}
                  className={`group flex w-full gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-sky-300/60 bg-sky-400/15 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                      : 'border-white/5 bg-white/[0.03] hover:border-sky-300/35'
                  }`}
                >
                  <ProgressiveImage
                    src={dest.thumbnailImage}
                    alt={dest.name}
                    className="h-20 w-24 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                      <Mountain className="h-3 w-3 shrink-0" />
                      <span className="truncate">{dest.primaryCategory}</span>
                    </div>
                    <h3 className="mt-0.5 truncate text-sm font-semibold text-white group-hover:text-sky-200">
                      {dest.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300">
                      {dest.shortIntro}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Bottom-Right Floating Active Destination Preview Card */}
      <AnimatePresence>
        {activeHoverDest && (
          <motion.div
            key={activeHoverDest.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-auto absolute bottom-6 right-6 z-20 hidden lg:flex w-80 items-center gap-3.5 rounded-2xl glass-panel p-3"
          >
            <ProgressiveImage
              src={activeHoverDest.thumbnailImage}
              alt={activeHoverDest.name}
              className="h-20 w-24 shrink-0 rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 font-mono text-[10px] text-sky-300">
                <MapPin className="h-3 w-3" />
                <span>{activeHoverDest.region}</span>
              </div>
              <h4 className="truncate text-sm font-semibold text-white">
                {activeHoverDest.name}
              </h4>
              <button
                onClick={() => onSelectDestination(activeHoverDest)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-3 py-1 text-[11px] font-semibold text-slate-950 transition-transform hover:scale-105"
              >
                <span>Open Preview</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
