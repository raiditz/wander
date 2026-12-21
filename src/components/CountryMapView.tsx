import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { ArrowLeft, ArrowRight, Compass, Globe2, Play } from 'lucide-react';
import { getDestinationsByCountryId } from '../data/destinationsIndex';
import { getContinentById } from '../data/geography';
import type { CountryMeta, DestinationSummary, RegionRef } from '../types/wander';
import { getCountryFeatureById, getCountryFitTarget, getWorldCountryFeatures } from '../utils/cartography';
import { sized } from '../utils/images';
import { ProgressiveImage } from './ProgressiveImage';

interface CountryMapViewProps {
  country: CountryMeta;
  onSelectDestination: (destination: DestinationSummary) => void;
  onBackToContinent: () => void;
  onBackToGlobe: () => void;
  onPresentRegion: (region: RegionRef) => void;
}

const VIEW_W = 1040;
const VIEW_H = 680;

export const CountryMapView: React.FC<CountryMapViewProps> = ({
  country,
  onSelectDestination,
  onBackToContinent,
  onBackToGlobe,
  onPresentRegion,
}) => {
  const continent = useMemo(() => getContinentById(country.continentId), [country.continentId]);
  const destinations = useMemo(() => getDestinationsByCountryId(country.id), [country.id]);
  const [hoveredDestId, setHoveredDestId] = useState<string | null>(destinations[0]?.id ?? null);
  const countryFeature = useMemo(() => getCountryFeatureById(country.id), [country.id]);
  const allFeatures = useMemo(() => getWorldCountryFeatures(), []);

  const { projection, pathGen } = useMemo(() => {
    const proj = geoMercator();
    const target = getCountryFitTarget(country.id);
    if (target) {
      proj.fitExtent(
        [
          [110, 90],
          [VIEW_W - 110, VIEW_H - 90],
        ],
        target
      );
    } else {
      proj.center([country.center.lng, country.center.lat]).scale(1200).translate([VIEW_W / 2, VIEW_H / 2]);
    }
    return { projection: proj, pathGen: geoPath(proj) };
  }, [country.id, country.center]);

  const active = destinations.find((d) => d.id === hoveredDestId) ?? destinations[0] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-screen w-full overflow-hidden bg-fog pt-[68px]"
    >
      <div className="absolute inset-x-0 bottom-0 top-[68px] flex items-center justify-center md:pl-[24rem]">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-full w-full" aria-label={`${country.name} map`}>
          <g opacity={0.7}>
            {allFeatures.map((feat, i) => {
              const id = feat.id != null ? String(feat.id) : `n-${i}`;
              if (id === country.id) return null;
              const d = pathGen(feat);
              return d ? <path key={id} d={d} fill="#e4eaf4" stroke="#fff" strokeWidth={0.9} /> : null;
            })}
          </g>
          {countryFeature && (
            <motion.path
              d={pathGen(countryFeature) ?? undefined}
              fill="#ffffff"
              stroke="#1e50ff"
              strokeWidth={2.4}
              strokeLinejoin="round"
              initial={{ pathLength: 0, fillOpacity: 0 } as never}
              animate={{ pathLength: 1, fillOpacity: 1 } as never}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          {destinations.map((d) => {
            const xy = projection([d.coords.lng, d.coords.lat]);
            if (!xy) return null;
            const hovered = hoveredDestId === d.id;
            return (
              <g
                key={d.id}
                transform={`translate(${xy[0]}, ${xy[1]})`}
                onMouseEnter={() => setHoveredDestId(d.id)}
                onClick={() => onSelectDestination(d)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  r={20}
                  fill="#3ee0b4"
                  className="animate-beacon"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0.45 }}
                />
                <circle r={hovered ? 10 : 8} fill="#3ee0b4" stroke="#fff" strokeWidth={3} style={{ transition: 'r .2s' }} />
                <g transform="translate(16,-4)">
                  <rect
                    y={-14}
                    width={d.name.length * 7.6 + 22}
                    height={28}
                    rx={14}
                    fill={hovered ? '#0c1b33' : '#fff'}
                    stroke="#d5dded"
                  />
                  <text
                    x={11}
                    y={5}
                    fontSize={13}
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
        </svg>
      </div>

      <aside className="absolute bottom-4 left-4 top-[84px] z-20 flex w-[calc(100%-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-30px_rgba(12,27,51,0.35)] max-md:max-h-[44vh] sm:left-6">
        <div className="border-b border-mist p-5">
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate">
            <button onClick={onBackToContinent} className="inline-flex items-center gap-1.5 transition hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> {continent.name}
            </button>
            <button onClick={onBackToGlobe} className="inline-flex items-center gap-1.5 transition hover:text-ink">
              <Globe2 className="h-4 w-4" /> Globe
            </button>
          </div>
          <h1 className="mt-4 text-[2.6rem] font-bold leading-none tracking-[-0.05em]">{country.name}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate">{country.tagline}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-mist pt-4 text-sm">
            <div>
              <dt className="text-xs text-slate">Capital</dt>
              <dd className="font-medium">{country.capital}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate">Best season</dt>
              <dd className="font-medium">{country.bestSeason}</dd>
            </div>
          </dl>
          <button
            onClick={() =>
              onPresentRegion({ kind: 'country', continentId: country.continentId, countryId: country.id, countryName: country.name })
            }
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1640d6]"
          >
            <Play className="h-4 w-4 fill-current" /> Present {country.name}
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-2 px-1 text-sm font-semibold">
            Places in {country.name} <span className="tnum text-slate">({destinations.length})</span>
          </p>
          {destinations.length === 0 ? (
            <div className="rounded-2xl bg-fog p-5 text-center">
              <Compass className="mx-auto mb-2 h-6 w-6 text-slate" />
              <p className="text-sm font-medium">No curated places here yet</p>
              <p className="mt-1 text-xs text-slate">Try a neighbouring country in {continent.name}.</p>
            </div>
          ) : (
            destinations.map((d) => (
              <button
                key={d.id}
                onMouseEnter={() => setHoveredDestId(d.id)}
                onClick={() => onSelectDestination(d)}
                className={`group flex w-full gap-3 rounded-2xl p-2 text-left transition ${
                  hoveredDestId === d.id ? 'bg-cobalt-soft' : 'hover:bg-fog'
                }`}
              >
                <ProgressiveImage
                  src={sized(d.heroImage, 500)}
                  fallbackSrc={d.thumbnailImage}
                  alt={d.name}
                  className="h-16 w-20 shrink-0 rounded-xl"
                />
                <span className="min-w-0 flex-1 py-0.5">
                  <span className="block truncate text-sm font-semibold">{d.name}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-slate">{d.shortIntro}</span>
                </span>
              </button>
            ))
          )}
        </div>
      </aside>

      <AnimatePresence mode="wait">
        {active && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-6 right-6 z-20 hidden w-80 items-center gap-3.5 rounded-3xl bg-white p-3 shadow-[0_30px_70px_-30px_rgba(12,27,51,0.4)] lg:flex"
          >
            <ProgressiveImage
              src={sized(active.heroImage, 500)}
              fallbackSrc={active.thumbnailImage}
              alt={active.name}
              className="h-20 w-24 shrink-0 rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-slate">{active.region}</p>
              <h4 className="truncate text-sm font-semibold">{active.name}</h4>
              <button
                onClick={() => onSelectDestination(active)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-cobalt"
              >
                Present <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
