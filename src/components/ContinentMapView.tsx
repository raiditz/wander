import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { ArrowLeft, ArrowRight, Globe2, Compass } from 'lucide-react';
import { CONTINENTS, FEATURED_COUNTRIES } from '../data/geography';
import { getDestinationsByContinent, getDestinationsByCountryId } from '../data/destinationsIndex';
import type { ContinentId, CountryMeta, DestinationSummary } from '../types/wander';
import {
  getCountryFeaturesForContinent,
  getWorldCountryFeatures,
} from '../utils/cartography';

interface ContinentMapViewProps {
  continentId: ContinentId;
  onSelectCountry: (country: CountryMeta) => void;
  onSelectDestination: (destination: DestinationSummary) => void;
  onBackToGlobe: () => void;
}

const VIEW_W = 1100;
const VIEW_H = 680;

// Clean continental bounding boxes [minLng, minLat, maxLng, maxLat]
const CONTINENT_BOUNDS: Record<ContinentId, [[number, number], [number, number]]> = {
  europe: [[-26, 34], [34, 71]],
  asia: [[26, 2], [146, 55]],
  'north-america': [[-165, 14], [-52, 72]],
  'south-america': [[-84, -56], [-34, 13]],
  africa: [[-20, -36], [52, 38]],
  oceania: [[110, -48], [180, -8]],
};

export const ContinentMapView: React.FC<ContinentMapViewProps> = ({
  continentId,
  onSelectCountry,
  onSelectDestination,
  onBackToGlobe,
}) => {
  const continent = useMemo(
    () => CONTINENTS.find((c) => c.id === continentId) ?? CONTINENTS[0],
    [continentId]
  );

  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null);
  const [hoveredDestId, setHoveredDestId] = useState<string | null>(null);

  const continentDestinations = useMemo(
    () => getDestinationsByContinent(continentId),
    [continentId]
  );

  const continentFeatures = useMemo(
    () => getCountryFeaturesForContinent(continentId),
    [continentId]
  );

  const allFeatures = useMemo(() => getWorldCountryFeatures(), []);

  // Build crisp Natural Earth projection centered & fitted to the continent bounds
  const { projection, pathGen } = useMemo(() => {
    const [[minLng, minLat], [maxLng, maxLat]] = CONTINENT_BOUNDS[continentId];
    const boundsGeo = {
      type: 'LineString' as const,
      coordinates: [
        [minLng, minLat],
        [maxLng, minLat],
        [maxLng, maxLat],
        [minLng, maxLat],
        [minLng, minLat],
      ],
    };

    const proj = geoNaturalEarth1()
      .rotate([continentId === 'oceania' ? -150 : 0, 0])
      .fitExtent(
        [
          [70, 70],
          [VIEW_W - 70, VIEW_H - 70],
        ],
        boundsGeo
      );
    return { projection: proj, pathGen: geoPath(proj) };
  }, [continentId]);

  // Curated featured countries in this continent + remaining countries from TopoJSON
  const curatedCountries = useMemo(() => {
    return Object.values(FEATURED_COUNTRIES).filter(
      (c) => c.continentId === continentId
    );
  }, [continentId]);

  const otherCountryList = useMemo(() => {
    const featuredIds = new Set(curatedCountries.map((c) => c.id));
    return continentFeatures
      .filter((f) => f.id && !featuredIds.has(String(f.id)))
      .map((f) => ({
        id: String(f.id),
        name: f.properties?.name || 'Territory',
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 14);
  }, [continentFeatures, curatedCountries]);

  const handleCountryActivate = (countryId: string, fallbackName?: string) => {
    const featured = FEATURED_COUNTRIES[countryId];
    if (featured) {
      onSelectCountry(featured);
      return;
    }
    const feat = continentFeatures.find((f) => String(f.id) === countryId);
    const centroid = feat ? pathGen.centroid(feat) : [VIEW_W / 2, VIEW_H / 2];
    const inverted = projection.invert?.([centroid[0], centroid[1]]) ?? [
      continent.center.lng,
      continent.center.lat,
    ];
    onSelectCountry({
      id: countryId,
      slug: (fallbackName || 'region').toLowerCase().replace(/\s+/g, '-'),
      name: fallbackName || feat?.properties?.name || 'Region',
      continentId,
      center: { lat: inverted[1], lng: inverted[0] },
      tagline: `Cartographic sector of ${continent.name}`,
      capital: 'Regional Center',
      language: 'Local',
      currency: 'Local',
      bestSeason: 'Year-round',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_55%_45%,#0f2750_0%,#061124_62%,#040914_100%)]"
    >
      <div className="pointer-events-none absolute inset-0 cartographic-grid opacity-45" />

      {/* Main 2D Geographical Map SVG */}
      <div className="absolute inset-0 flex items-center justify-center md:pl-72">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-full w-full max-h-screen object-contain"
          aria-label={`${continent.name} geographical map`}
        >
          <defs>
            <filter id="azure-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="continent-land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#163e73" />
              <stop offset="100%" stopColor="#0f2b52" />
            </linearGradient>
            <linearGradient id="country-highlight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.42" />
            </linearGradient>
          </defs>

          {/* Surrounding landmasses muted for geographical context */}
          <g className="opacity-30">
            {allFeatures.map((feat, idx) => {
              const id = feat.id != null ? String(feat.id) : `bg-${idx}`;
              if (continent.countryIds.includes(id)) return null;
              const d = pathGen(feat);
              if (!d) return null;
              return (
                <path
                  key={id}
                  d={d}
                  fill="#091833"
                  stroke="rgba(125, 211, 252, 0.12)"
                  strokeWidth={0.6}
                />
              );
            })}
          </g>

          {/* Active Continent Countries */}
          <g>
            {continentFeatures.map((feat, idx) => {
              const id = feat.id != null ? String(feat.id) : `c-${idx}`;
              const d = pathGen(feat);
              if (!d) return null;
              const isHovered = hoveredCountryId === id;
              const isFeatured = Boolean(FEATURED_COUNTRIES[id]);

              return (
                <path
                  key={id}
                  d={d}
                  onMouseEnter={() => setHoveredCountryId(id)}
                  onMouseLeave={() => setHoveredCountryId(null)}
                  onClick={() => handleCountryActivate(id, feat.properties?.name)}
                  fill={
                    isHovered
                      ? 'url(#country-highlight)'
                      : isFeatured
                      ? '#1a4a85'
                      : 'url(#continent-land)'
                  }
                  stroke={
                    isHovered
                      ? '#7dd3fc'
                      : isFeatured
                      ? 'rgba(125, 211, 252, 0.65)'
                      : 'rgba(125, 211, 252, 0.28)'
                  }
                  strokeWidth={isHovered ? 2.1 : isFeatured ? 1.15 : 0.75}
                  filter={isHovered ? 'url(#azure-glow)' : undefined}
                  className="cursor-pointer transition-all duration-200"
                />
              );
            })}
          </g>

          {/* Destination Markers inside the Continent */}
          <g>
            {continentDestinations.map((dest) => {
              const coords = projection([dest.coords.lng, dest.coords.lat]);
              if (!coords) return null;
              const [cx, cy] = coords;
              const isHovered = hoveredDestId === dest.id;

              return (
                <g
                  key={dest.id}
                  transform={`translate(${cx}, ${cy})`}
                  onMouseEnter={() => {
                    setHoveredDestId(dest.id);
                    setHoveredCountryId(dest.countryId);
                  }}
                  onMouseLeave={() => {
                    setHoveredDestId(null);
                    setHoveredCountryId(null);
                  }}
                  onClick={() => onSelectDestination(dest)}
                  className="cursor-pointer"
                >
                  <circle
                    r={isHovered ? 16 : 11}
                    fill="rgba(56, 189, 248, 0.18)"
                    className="transition-all duration-300"
                  />
                  <circle
                    r={isHovered ? 6 : 4.5}
                    fill="#38BDF8"
                    stroke="#FFFFFF"
                    strokeWidth={1.6}
                  />
                  <g transform="translate(10, -8)">
                    <rect
                      x={0}
                      y={-11}
                      width={dest.name.length * 6.5 + 18}
                      height={22}
                      rx={11}
                      fill={isHovered ? '#38BDF8' : 'rgba(6, 14, 31, 0.84)'}
                      stroke="rgba(125, 211, 252, 0.4)"
                      strokeWidth={0.8}
                    />
                    <text
                      x={9}
                      y={3.5}
                      fontSize={10.5}
                      fontWeight={600}
                      fill={isHovered ? '#040914' : '#E0F2FE'}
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

      {/* Floating Left Panel — Continent Details & Countries List */}
      <aside className="pointer-events-auto absolute left-4 top-22 bottom-5 z-20 flex w-[calc(100%-2rem)] max-w-xs flex-col overflow-hidden rounded-3xl glass-panel sm:left-6 lg:left-10 max-h-[38vh] md:max-h-none">
        <div className="border-b border-sky-200/10 p-5">
          <button
            onClick={onBackToGlobe}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:bg-sky-400/20 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to 3D Globe</span>
          </button>

          <div className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-sky-400">
            <Globe2 className="h-3.5 w-3.5" />
            <span>Continental Atlas</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-medium text-white sm:text-4xl">
            {continent.name}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-3">
            {continent.description}
          </p>
        </div>

        {/* Scrollable Country Directory */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-widest text-sky-300/80">
              Featured Countries ({curatedCountries.length})
            </p>
            <div className="space-y-1.5">
              {curatedCountries.map((country) => {
                const isHovered = hoveredCountryId === country.id;
                const destCount = getDestinationsByCountryId(country.id).length;
                return (
                  <button
                    key={country.id}
                    onMouseEnter={() => setHoveredCountryId(country.id)}
                    onMouseLeave={() => setHoveredCountryId(null)}
                    onClick={() => onSelectCountry(country)}
                    className={`group flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                      isHovered
                        ? 'border-sky-300/60 bg-sky-400/20 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                        : 'border-white/5 bg-white/[0.03] text-slate-200 hover:border-sky-300/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{country.name}</span>
                      </div>
                      <p className="truncate text-[11px] text-slate-400">{country.tagline}</p>
                    </div>
                    <div className="ml-2 flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-sky-400/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        {destCount}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-sky-300 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {otherCountryList.length > 0 && (
            <div>
              <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                Other Borders in Sector
              </p>
              <div className="flex flex-wrap gap-1.5">
                {otherCountryList.map((c) => {
                  const isHovered = hoveredCountryId === c.id;
                  return (
                    <button
                      key={c.id}
                      onMouseEnter={() => setHoveredCountryId(c.id)}
                      onMouseLeave={() => setHoveredCountryId(null)}
                      onClick={() => handleCountryActivate(c.id, c.name)}
                      className={`rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                        isHovered
                          ? 'bg-sky-400/25 text-sky-100 border border-sky-300/50'
                          : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:text-slate-200'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Bottom Right Quick Map Hint */}
      <div className="pointer-events-none absolute bottom-5 right-6 hidden lg:flex items-center gap-2 rounded-full glass-pill px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-sky-200/80">
        <Compass className="h-3.5 w-3.5 text-sky-400" />
        <span>Hover country to highlight · Select pin or country to zoom closer</span>
      </div>
    </motion.div>
  );
};
