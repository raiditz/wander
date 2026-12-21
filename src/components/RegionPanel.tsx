import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Map as MapIcon, Play, X } from 'lucide-react';
import { CONTINENTS, FEATURED_COUNTRIES, getContinentById } from '../data/geography';
import { getDestinationsByContinent, getDestinationsByCountryId } from '../data/destinationsIndex';
import type { CountryMeta, DestinationSummary, RegionRef } from '../types/wander';
import { sized } from '../utils/images';
import { ProgressiveImage } from './ProgressiveImage';

interface RegionPanelProps {
  region: RegionRef;
  onClose: () => void;
  onPresent: (region: RegionRef) => void;
  onOpenMap: (region: RegionRef) => void;
  onOpenDestination: (destination: DestinationSummary) => void;
}

const Fact: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="min-w-0">
    <dt className="text-xs text-slate">{label}</dt>
    <dd className="mt-0.5 text-sm font-medium leading-snug text-ink">{value}</dd>
  </div>
);

export const RegionPanel: React.FC<RegionPanelProps> = ({
  region,
  onClose,
  onPresent,
  onOpenMap,
  onOpenDestination,
}) => {
  const country: CountryMeta | null =
    region.kind === 'country' && region.countryId ? FEATURED_COUNTRIES[region.countryId] ?? null : null;
  const continent = region.continentId ? getContinentById(region.continentId) : null;

  const title =
    region.kind === 'continent' ? continent?.name ?? 'Region' : country?.name ?? region.countryName ?? 'Region';

  const { places, placesLabel } = useMemo(() => {
    if (region.kind === 'continent' && region.continentId) {
      return { places: getDestinationsByContinent(region.continentId), placesLabel: 'Places to see' };
    }
    if (region.countryId) {
      const inCountry = getDestinationsByCountryId(region.countryId);
      if (inCountry.length > 0) return { places: inCountry, placesLabel: 'Places to see' };
      if (region.continentId) {
        return {
          places: getDestinationsByContinent(region.continentId).slice(0, 4),
          placesLabel: `Nearby in ${getContinentById(region.continentId).name}`,
        };
      }
    }
    return { places: [] as DestinationSummary[], placesLabel: 'Places to see' };
  }, [region]);

  const curated = region.kind === 'continent' || Boolean(country);
  const heroSrc = places[0]?.heroImage ?? continent?.heroImage ?? CONTINENTS[0].heroImage;
  const countryCount = continent
    ? new Set(getDestinationsByContinent(continent.id).map((d) => d.countryId)).size
    : 0;

  const presentLabel = region.kind === 'continent' || country ? `Present ${title}` : `Present ${continent?.name ?? 'region'}`;

  return (
    <motion.aside
      key={`${region.kind}-${region.countryId ?? region.continentId}`}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-30 flex max-h-[64vh] flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] md:inset-x-auto md:bottom-6 md:right-6 md:top-20 md:max-h-none md:w-[380px]"
      aria-label={`${title} summary`}
    >
      <div className="relative h-36 shrink-0 md:h-44">
        <ProgressiveImage
          src={sized(heroSrc, 960)}
          fallbackSrc={heroSrc}
          alt={title}
          className="h-full w-full"
          imgClassName="kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/25" />
        <button
          onClick={onClose}
          aria-label="Close region summary"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink transition hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>
        {continent && region.kind === 'country' && (
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ink">
            {continent.name}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5 pt-4">
        <h2 className="text-[1.75rem] font-semibold leading-tight tracking-tight">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate">
          {region.kind === 'continent'
            ? continent?.tagline
            : country?.tagline ?? 'This country is on the map, but we have not curated places here yet.'}
        </p>

        {country && (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-mist py-4">
            <Fact label="Capital" value={country.capital} />
            <Fact label="Best season" value={country.bestSeason} />
            <Fact label="Language" value={country.language} />
            <Fact label="Currency" value={country.currency} />
          </dl>
        )}

        {region.kind === 'continent' && continent && (
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-mist py-4">
            <Fact label="Places in the atlas" value={String(places.length)} />
            <Fact label="Countries featured" value={String(countryCount)} />
          </dl>
        )}

        {places.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold">{placesLabel}</h3>
            <ul className="mt-2 space-y-1">
              {places.map((d) => (
                <li key={d.id}>
                  <button
                    onClick={() => onOpenDestination(d)}
                    className="group flex w-full items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-fog"
                  >
                    <ProgressiveImage
                      src={sized(d.heroImage, 500)}
                      fallbackSrc={d.thumbnailImage}
                      alt={d.name}
                      className="h-14 w-16 shrink-0 rounded-xl"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{d.name}</span>
                      <span className="block truncate text-xs text-slate">
                        {d.country} · {d.elevation}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate transition group-hover:translate-x-0.5 group-hover:text-cobalt" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-mist bg-white p-3">
        <button
          onClick={() => onPresent(region)}
          disabled={!region.continentId && !curated}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cobalt px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1640d6] disabled:opacity-50"
        >
          <Play className="h-4 w-4 fill-current" />
          <span className="truncate">{presentLabel}</span>
        </button>
        <button
          onClick={() => onOpenMap(region)}
          className="flex items-center gap-2 rounded-full border border-mist px-4 py-3 text-sm font-medium text-ink transition hover:border-ink"
        >
          <MapIcon className="h-4 w-4" />
          <span>Map</span>
        </button>
      </div>
    </motion.aside>
  );
};
