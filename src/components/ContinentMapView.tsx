import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { ArrowLeft, ArrowRight, Globe2, Play } from 'lucide-react';
import { CONTINENTS, FEATURED_COUNTRIES } from '../data/geography';
import { getDestinationsByContinent, getDestinationsByCountryId } from '../data/destinationsIndex';
import type { ContinentId, CountryMeta, DestinationSummary, RegionRef } from '../types/wander';
import {
  boxToGeometry,
  CONTINENT_BOUNDS,
  getCountryFeaturesForContinent,
  getWorldCountryFeatures,
} from '../utils/cartography';

interface ContinentMapViewProps {
  continentId: ContinentId;
  onSelectCountry: (country: CountryMeta) => void;
  onSelectDestination: (destination: DestinationSummary) => void;
  onBackToGlobe: () => void;
  onPresentRegion: (region: RegionRef) => void;
}

const VIEW_W = 1100;
const VIEW_H = 680;

export const ContinentMapView: React.FC<ContinentMapViewProps> = ({
  continentId,
  onSelectCountry,
  onSelectDestination,
  onBackToGlobe,
  onPresentRegion,
}) => {
  const continent = useMemo(() => CONTINENTS.find((c) => c.id === continentId) ?? CONTINENTS[0], [continentId]);
  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null);
  const [hoveredDestId, setHoveredDestId] = useState<string | null>(null);

  const destinations = useMemo(() => getDestinationsByContinent(continentId), [continentId]);
  const continentFeatures = useMemo(() => getCountryFeaturesForContinent(continentId), [continentId]);
  const allFeatures = useMemo(() => getWorldCountryFeatures(), []);

  const { projection, pathGen } = useMemo(() => {
    const proj = geoNaturalEarth1()
      .rotate([continentId === 'oceania' ? -150 : 0, 0])
      .fitExtent(
        [
          [70, 70],
          [VIEW_W - 70, VIEW_H - 70],
        ],
        boxToGeometry(CONTINENT_BOUNDS[continentId])
      );
    return { projection: proj, pathGen: geoPath(proj) };
  }, [continentId]);

  const curated = useMemo(
    () => Object.values(FEATURED_COUNTRIES).filter((c) => c.continentId === continentId),
    [continentId]
  );
  const others = useMemo(() => {
    const featured = new Set(curated.map((c) => c.id));
    return continentFeatures
      .filter((f) => f.id && !featured.has(String(f.id)))
      .map((f) => ({ id: String(f.id), name: f.properties?.name || 'Territory' }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 14);
  }, [continentFeatures, curated]);

  const activate = (countryId: string, fallbackName?: string) => {
    const featured = FEATURED_COUNTRIES[countryId];
    if (featured) return onSelectCountry(featured);
    const feat = continentFeatures.find((f) => String(f.id) === countryId);
    const centroid = feat ? pathGen.centroid(feat) : [VIEW_W / 2, VIEW_H / 2];
    const inv = projection.invert?.([centroid[0], centroid[1]]) ?? [continent.center.lng, continent.center.lat];
    onSelectCountry({
      id: countryId,
      slug: (fallbackName || 'region').toLowerCase().replace(/\s+/g, '-'),
      name: fallbackName || feat?.properties?.name || 'Region',
      continentId,
      center: { lat: inv[1], lng: inv[0] },
      tagline: `A country in ${continent.name}`,
      capital: 'Not yet curated',
      language: 'Not yet curated',
      currency: 'Not yet curated',
      bestSeason: 'Not yet curated',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-screen w-full overflow-hidden bg-fog pt-[68px]"
    >
      <div className="absolute inset-x-0 bottom-0 top-[68px] flex items-center justify-center md:pl-[22rem]">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-full w-full" aria-label={`${continent.name} map`}>
          <g opacity={0.55}>
            {allFeatures.map((feat, i) => {
              const id = feat.id != null ? String(feat.id) : `bg-${i}`;
              if (continent.countryIds.includes(id)) return null;
              const d = pathGen(feat);
              return d ? <path key={id} d={d} fill="#e4eaf4" stroke="#fff" strokeWidth={0.8} /> : null;
            })}
          </g>
          <g>
            {continentFeatures.map((feat, i) => {
              const id = feat.id != null ? String(feat.id) : `c-${i}`;
              const d = pathGen(feat);
              if (!d) return null;
              const hovered = hoveredCountryId === id;
              const featured = Boolean(FEATURED_COUNTRIES[id]);
              return (
                <path
                  key={id}
                  d={d}
                  onMouseEnter={() => setHoveredCountryId(id)}
                  onMouseLeave={() => setHoveredCountryId(null)}
                  onClick={() => activate(id, feat.properties?.name)}
                  fill={hovered ? '#1e50ff' : featured ? '#cfdcff' : '#ffffff'}
                  stroke={hovered ? '#1e50ff' : featured ? '#7d9bff' : '#c3cfe3'}
                  strokeWidth={hovered ? 1.8 : 1}
                  style={{ cursor: 'pointer', transition: 'fill .2s, stroke .2s' }}
                />
              );
            })}
          </g>
          <g>
            {destinations.map((d) => {
              const xy = projection([d.coords.lng, d.coords.lat]);
              if (!xy) return null;
              const hovered = hoveredDestId === d.id;
              return (
                <g
                  key={d.id}
                  transform={`translate(${xy[0]}, ${xy[1]})`}
                  onMouseEnter={() => {
                    setHoveredDestId(d.id);
                    setHoveredCountryId(d.countryId);
                  }}
                  onMouseLeave={() => {
                    setHoveredDestId(null);
                    setHoveredCountryId(null);
                  }}
                  onClick={() => onSelectDestination(d)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    r={14}
                    fill="#ffb21e"
                    className="animate-beacon"
                    style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0.45 }}
                  />
                  <circle r={hovered ? 8 : 6} fill="#ffb21e" stroke="#fff" strokeWidth={2.5} style={{ transition: 'r .2s' }} />
                  <g transform="translate(12,-4)" opacity={hovered ? 1 : 0.95}>
                    <rect
                      y={-12}
                      width={d.name.length * 6.8 + 18}
                      height={24}
                      rx={12}
                      fill={hovered ? '#0c1b33' : '#fff'}
                      stroke="#d5dded"
                    />
                    <text
                      x={9}
                      y={4}
                      fontSize={11.5}
                      fontWeight={600}
                      fill={hovered ? '#fff' : '#0c1b33'}
                      fontFamily="Bricolage Grotesque, Helvetica, Arial, sans-serif"
                    >
                      {d.name}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <aside className="absolute bottom-4 left-4 top-[84px] z-20 flex w-[calc(100%-2rem)] max-w-[20rem] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-30px_rgba(12,27,51,0.35)] max-md:max-h-[40vh] sm:left-6 md:max-w-[19.5rem]">
        <div className="border-b border-mist p-5">
          <button
            onClick={onBackToGlobe}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Back to the globe
          </button>
          <h1 className="mt-4 text-[2.4rem] font-bold leading-none tracking-[-0.05em]">{continent.name}</h1>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate">{continent.description}</p>
          <button
            onClick={() => onPresentRegion({ kind: 'continent', continentId })}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1640d6]"
          >
            <Play className="h-4 w-4 fill-current" /> Present {continent.name}
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <div>
            <p className="mb-2 px-1 text-sm font-semibold">Featured countries</p>
            <div className="space-y-1">
              {curated.map((c) => {
                const count = getDestinationsByCountryId(c.id).length;
                return (
                  <button
                    key={c.id}
                    onMouseEnter={() => setHoveredCountryId(c.id)}
                    onMouseLeave={() => setHoveredCountryId(null)}
                    onClick={() => onSelectCountry(c)}
                    className={`group flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition ${
                      hoveredCountryId === c.id ? 'bg-cobalt-soft' : 'hover:bg-fog'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{c.name}</span>
                      <span className="block truncate text-xs text-slate">{c.tagline}</span>
                    </span>
                    <span className="ml-2 flex shrink-0 items-center gap-2 text-xs text-slate">
                      <span className="tnum">{count}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {others.length > 0 && (
            <div>
              <p className="mb-2 px-1 text-sm font-semibold text-slate">Other countries here</p>
              <div className="flex flex-wrap gap-1.5">
                {others.map((c) => (
                  <button
                    key={c.id}
                    onMouseEnter={() => setHoveredCountryId(c.id)}
                    onMouseLeave={() => setHoveredCountryId(null)}
                    onClick={() => activate(c.id, c.name)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      hoveredCountryId === c.id ? 'border-cobalt bg-cobalt-soft text-cobalt' : 'border-mist text-slate hover:border-ink hover:text-ink'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      <div className="pointer-events-none absolute bottom-6 right-6 hidden items-center gap-2 rounded-full glass-light px-4 py-2 text-xs text-slate lg:flex">
        <Globe2 className="h-3.5 w-3.5" /> Hover a country, click a pin or country to go closer
      </div>
    </motion.div>
  );
};
