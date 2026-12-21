import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe2 } from 'lucide-react';
import { CONTINENTS, FEATURED_COUNTRIES, getContinentById } from '../data/geography';
import { getDestinationsByContinent, getDestinationsByCountryId } from '../data/destinationsIndex';
import type { DestinationSummary, RegionRef } from '../types/wander';
import { boxToGeometry, CONTINENT_BOUNDS, getCountryFitTarget } from '../utils/cartography';
import { sized } from '../utils/images';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { LocatorMap } from './LocatorMap';
import { Presenter, type SlideDef } from './Presenter';
import { BASE_DELAY, EASE, ImageReveal, MaskText, Reveal } from './primitives';

interface RegionDeckProps {
  region: RegionRef;
  onClose: () => void;
  onOpenDestination: (destination: DestinationSummary) => void;
  onOpenGlobe: () => void;
}

const u = (n: number) => `calc(var(--u) * ${n})`;

export const RegionDeck: React.FC<RegionDeckProps> = ({ region, onClose, onOpenDestination, onOpenGlobe }) => {
  const slides = useMemo<SlideDef[]>(() => {
    const continent = region.continentId ? getContinentById(region.continentId) : CONTINENTS[0];
    const country = region.kind === 'country' && region.countryId ? FEATURED_COUNTRIES[region.countryId] ?? null : null;
    const isContinent = region.kind === 'continent';
    const name = isContinent ? continent.name : country?.name ?? region.countryName ?? continent.name;

    const inRegion = isContinent
      ? getDestinationsByContinent(continent.id)
      : region.countryId
      ? getDestinationsByCountryId(region.countryId)
      : [];
    const places = inRegion.length > 0 ? inRegion : getDestinationsByContinent(continent.id).slice(0, 4);
    const placesAreLocal = inRegion.length > 0;
    const countryCount = new Set(inRegion.map((d) => d.countryId)).size;

    const heroSrc = places[0]?.heroImage ?? continent.heroImage;
    const tagline = isContinent ? continent.tagline : country?.tagline ?? `On the map, with no curated places yet`;

    const title: SlideDef = {
      id: 'title',
      title: 'Introduction',
      theme: 'image',
      thumb: sized(heroSrc, 500),
      render: () => (
        <>
          <div className="absolute inset-0">
            <ProgressiveImage
              src={sized(heroSrc, 1920)}
              fallbackSrc={heroSrc}
              alt={name}
              tone="dark"
              priority
              className="h-full w-full"
              imgClassName="kenburns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050b16] via-[#050b16]/45 to-[#050b16]/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050b16]/70 via-transparent to-transparent" />
          </div>
          <div className="slide-inner" style={{ justifyContent: 'flex-end' }}>
            <Reveal delay={0.05}>
              <p className="t-small" style={{ color: 'rgba(255,255,255,.82)' }}>
                {isContinent ? 'Continent' : `Country in ${continent.name}`}
              </p>
            </Reveal>
            <MaskText text={name} className="t-display" delay={0.12} style={{ marginTop: u(1.2), maxWidth: u(86) }} />
            <Reveal delay={0.7}>
              <p className="t-lead" style={{ marginTop: u(2.2), maxWidth: u(48), fontStyle: 'italic', color: 'rgba(255,255,255,.92)' }}>
                {tagline}
              </p>
            </Reveal>
            <Reveal delay={0.9}>
              <div className="t-small" style={{ marginTop: u(3), display: 'flex', gap: u(4), flexWrap: 'wrap' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,.6)' }}>Places in this deck</div>
                  <div style={{ fontWeight: 600 }}>{placesAreLocal ? places.length : 0}</div>
                </div>
                {isContinent && (
                  <div>
                    <div style={{ color: 'rgba(255,255,255,.6)' }}>Countries featured</div>
                    <div style={{ fontWeight: 600 }}>{countryCount}</div>
                  </div>
                )}
                {country && (
                  <div>
                    <div style={{ color: 'rgba(255,255,255,.6)' }}>Capital</div>
                    <div style={{ fontWeight: 600 }}>{country.capital}</div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </>
      ),
    };

    const facts = country
      ? [
          { label: 'Capital', value: country.capital },
          { label: 'Best season', value: country.bestSeason },
          { label: 'Language', value: country.language },
          { label: 'Currency', value: country.currency },
        ]
      : isContinent
      ? [
          { label: 'Places in the atlas', value: String(places.length) },
          { label: 'Countries featured', value: String(countryCount) },
        ]
      : [];

    const overview: SlideDef = {
      id: 'overview',
      title: 'At a glance',
      theme: 'light',
      thumb: sized(continent.heroImage, 500),
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '1.1fr 0.9fr' }}>
            <div>
              <MaskText text={isContinent ? `${name} at a glance` : `${name} at a glance`} as="h2" className="t-h1" />
              <Reveal delay={0.35}>
                <p className="t-body" style={{ marginTop: u(2.2), maxWidth: u(48) }}>
                  {isContinent
                    ? continent.description
                    : country
                    ? `${country.tagline}. ${placesAreLocal ? `The atlas features ${places.length} ${places.length === 1 ? 'place' : 'places'} here.` : ''}`
                    : `${name} is on the map, but this atlas has no curated places there yet. These nearby places in ${continent.name} are a good place to start.`}
                </p>
              </Reveal>
              {facts.length > 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
                    gap: `${u(1.8)} ${u(3)}`,
                    marginTop: u(3),
                  }}
                >
                  {facts.map((f, i) => (
                    <Reveal key={f.label} delay={0.5 + i * 0.1}>
                      <div className="rule" style={{ marginBottom: u(1) }} />
                      <div className="t-small t-muted">{f.label}</div>
                      <div className="t-h3" style={{ marginTop: 4 }}>
                        {f.value}
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
            <ImageReveal from="bottom" className="media-frame" style={{ aspectRatio: '4 / 4.4' }}>
              <ProgressiveImage
                src={sized(places[1]?.heroImage ?? heroSrc, 1280)}
                fallbackSrc={places[1]?.heroImage ?? heroSrc}
                alt={name}
                className="h-full w-full"
              />
            </ImageReveal>
          </div>
        </div>
      ),
    };

    const fitTarget = isContinent
      ? boxToGeometry(CONTINENT_BOUNDS[continent.id])
      : region.countryId
      ? getCountryFitTarget(region.countryId)
      : undefined;
    const highlightIds = isContinent ? continent.countryIds : region.countryId ? [region.countryId] : [];

    const map: SlideDef = {
      id: 'map',
      title: 'On the map',
      theme: 'fog',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.75fr 1.25fr' }}>
            <div>
              <MaskText text={`Where in ${name}`} as="h2" className="t-h1" />
              <Reveal delay={0.4}>
                <ul style={{ listStyle: 'none', margin: `${u(2.6)} 0 0`, padding: 0 }}>
                  {places.slice(0, 6).map((p) => (
                    <li
                      key={p.id}
                      className="t-small"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: `${u(0.7)} 0`, borderTop: '1px solid var(--line)' }}
                    >
                      <span style={{ width: 9, height: 9, borderRadius: 99, background: '#ffb21e', flex: '0 0 auto' }} />
                      <span style={{ fontWeight: 600 }}>{p.name}</span>
                      <span className="t-muted" style={{ marginLeft: 'auto' }}>
                        {p.country}
                      </span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: BASE_DELAY, ease: EASE }}
              className="media-frame"
              style={{ aspectRatio: '900 / 620', boxShadow: '0 30px 60px -30px rgba(12,27,51,.35)' }}
            >
              <LocatorMap
                fitTarget={fitTarget}
                highlightIds={highlightIds}
                projection={isContinent ? 'natural' : 'mercator'}
                rotate={isContinent && continent.id === 'oceania' ? -150 : 0}
                padding={isContinent ? 60 : 100}
                pins={places.map((p, i) => ({
                  lat: p.coords.lat,
                  lng: p.coords.lng,
                  label: places.length <= 6 ? p.name : undefined,
                  primary: i === 0 && places.length === 1,
                }))}
                ariaLabel={`Map of ${name} with places to see`}
              />
            </motion.div>
          </div>
        </div>
      ),
    };

    const placeSlides: SlideDef[] = places.slice(0, 6).map((p, i) => ({
      id: `place-${p.id}`,
      title: p.name,
      theme: 'light',
      thumb: sized(p.heroImage, 500),
      render: () => (
        <div className="slide-inner" style={{ paddingTop: u(7), paddingBottom: u(8.5) }}>
          <div className="cols-2 cols-2--even" style={{ alignItems: 'stretch' }}>
            <ImageReveal
              from={i % 2 === 0 ? 'left' : 'right'}
              className="media-frame"
              style={{ minHeight: u(30), order: i % 2 === 0 ? 0 : 1 }}
            >
              <ProgressiveImage
                src={sized(p.heroImage, 1280)}
                fallbackSrc={p.heroImage}
                alt={p.name}
                className="h-full w-full"
              />
            </ImageReveal>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Reveal delay={0.1}>
                <p className="t-small t-muted">
                  {p.country}, {p.region}
                </p>
              </Reveal>
              <MaskText text={p.name} as="h2" className="t-h1" delay={0.12} style={{ marginTop: u(0.8), fontSize: `min(${u(3.8)}, 9vw)` }} />
              <Reveal delay={0.45}>
                <p className="t-body" style={{ marginTop: u(1.8), maxWidth: u(40) }}>
                  {p.shortIntro}
                </p>
              </Reveal>
              <div style={{ marginTop: u(2.4) }}>
                {p.quickFacts.map((f, k) => (
                  <Reveal key={f.label} delay={0.6 + k * 0.1}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `${u(11)} 1fr`,
                        padding: `${u(0.85)} 0`,
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span className="t-small t-muted">{f.label}</span>
                      <span className="t-small" style={{ fontWeight: 600 }}>
                        {f.value}
                      </span>
                    </div>
                  </Reveal>
                ))}
              </div>
              <Reveal delay={1}>
                <div style={{ marginTop: u(2.2) }}>
                  <button className="slide-cta" onClick={() => onOpenDestination(p)}>
                    Open full presentation <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      ),
    }));

    const wrap: SlideDef = {
      id: 'wrap',
      title: 'Keep exploring',
      theme: 'ink',
      render: () => (
        <div className="slide-inner">
          <MaskText text={placesAreLocal ? `More of ${name}` : `Start in ${continent.name}`} as="h2" className="t-h1" />
          <div
            className="cols-3"
            style={{ marginTop: u(3), gridTemplateColumns: `repeat(${Math.min(3, Math.max(1, places.length))}, minmax(0,1fr))` }}
          >
            {places.slice(0, 3).map((p, i) => (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: BASE_DELAY + 0.2 + i * 0.13, ease: EASE }}
                onClick={() => onOpenDestination(p)}
                className="group text-left"
              >
                <div className="media-frame" style={{ aspectRatio: '16 / 11' }}>
                  <ProgressiveImage
                    src={sized(p.heroImage, 960)}
                    fallbackSrc={p.thumbnailImage}
                    alt={p.name}
                    tone="dark"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="t-h3" style={{ marginTop: u(1.2) }}>
                  {p.name}
                </h3>
                <p className="t-small t-muted">{p.country}</p>
              </motion.button>
            ))}
          </div>
          <Reveal delay={0.8}>
            <div style={{ marginTop: u(3) }}>
              <button className="slide-cta" onClick={onOpenGlobe}>
                <Globe2 className="h-4 w-4" /> Back to the globe
              </button>
            </div>
          </Reveal>
        </div>
      ),
    };

    return [title, overview, map, ...placeSlides, wrap];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region]);

  const deckTitle =
    region.kind === 'continent'
      ? getContinentById(region.continentId ?? 'europe').name
      : FEATURED_COUNTRIES[region.countryId ?? '']?.name ?? region.countryName ?? 'Region';

  return <Presenter slides={slides} deckTitle={deckTitle} onClose={onClose} closeLabel="Back to globe" />;
};
