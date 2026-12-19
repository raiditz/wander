import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Globe2,
  MapPin,
  Mountain,
  Search,
  Sparkles,
  Waves,
  Landmark,
  Droplets,
  Footprints,
  Navigation,
} from 'lucide-react';
import { DESTINATIONS_INDEX, filterDestinationsByMode } from '../data/destinationsIndex';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { ProgressiveImage } from './ProgressiveImage';

interface HomepageProps {
  onEnterGlobe: (focusContinent?: ContinentId, focusDestination?: DestinationSummary) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onPreviewDestination: (destination: DestinationSummary) => void;
}

const HERO_BACKDROPS = [
  DESTINATIONS_INDEX.find((d) => d.slug === 'santorini')!,
  DESTINATIONS_INDEX.find((d) => d.slug === 'banff')!,
  DESTINATIONS_INDEX.find((d) => d.slug === 'machu-picchu')!,
  DESTINATIONS_INDEX.find((d) => d.slug === 'kirkjufell')!,
  DESTINATIONS_INDEX.find((d) => d.slug === 'milford-sound')!,
];

const MODE_ICON_MAP: Record<ExplorationMode, React.ReactNode> = {
  all: <Compass className="h-3.5 w-3.5" />,
  landmarks: <Landmark className="h-3.5 w-3.5" />,
  mountains: <Mountain className="h-3.5 w-3.5" />,
  hiking: <Footprints className="h-3.5 w-3.5" />,
  waterfalls: <Droplets className="h-3.5 w-3.5" />,
  rivers: <Navigation className="h-3.5 w-3.5" />,
  beaches: <Waves className="h-3.5 w-3.5" />,
  historical: <Sparkles className="h-3.5 w-3.5" />,
};

export const Homepage: React.FC<HomepageProps> = ({
  onEnterGlobe,
  onOpenSearch,
  onPreviewDestination,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroSearch, setHeroSearch] = useState('');
  const [activeMode, setActiveMode] = useState<ExplorationMode>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, 6800);
    return () => clearInterval(interval);
  }, []);

  const activeHero = HERO_BACKDROPS[heroIndex];

  const filteredDestinations = useMemo(() => {
    return filterDestinationsByMode(DESTINATIONS_INDEX, activeMode).slice(0, 6);
  }, [activeMode]);

  const wonders = useMemo(
    () => DESTINATIONS_INDEX.filter((d) => d.wonder).slice(0, 6),
    []
  );

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenSearch(heroSearch);
  };

  return (
    <div className="relative min-h-screen bg-[#040914] text-slate-50">
      {/* ================================================================= */}
      {/* 1. HERO SECTION — ENTRANCE TO THE WORLD                           */}
      {/* ================================================================= */}
      <section className="relative flex min-h-[96vh] items-center justify-center overflow-hidden px-4 pt-24 pb-20 sm:px-6 lg:px-12">
        {/* Cinematic Crossfading Landscape Backdrops */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="sync">
            <motion.div
              key={activeHero.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <img
                src={activeHero.heroImage}
                alt={activeHero.name}
                className="h-full w-full object-cover animate-ken-burns"
              />
            </motion.div>
          </AnimatePresence>

          {/* Midnight Navy Atmospheric Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#040914]/75 via-[#061126]/45 to-[#040914]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040914]/80 via-transparent to-[#040914]/65" />
          <div className="absolute inset-0 cartographic-grid opacity-30 mix-blend-screen pointer-events-none" />
        </div>

        {/* Center Hero Composition */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full glass-pill px-4 py-1.5"
          >
            <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_10px_#38BDF8]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-sky-200">
              Interactive 3D Digital Atlas · 6 Continents · 20 Horizons
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-white sm:text-7xl lg:text-[5.25rem]"
          >
            The Earth, Told as an{' '}
            <span className="italic text-gradient-ice font-normal">
              Unfolding Journey
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg"
          >
            Spin the living globe, glide seamlessly from continental coastlines into
            country sanctuaries, and step inside Earth’s most extraordinary places.
          </motion.p>

          {/* Central Destination Search Bar + Explore the Globe CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex w-full max-w-2xl flex-col items-center gap-4 sm:flex-row"
          >
            <form
              onSubmit={handleHeroSearchSubmit}
              className="group relative flex w-full flex-1 items-center rounded-full glass-panel p-1.5 pl-5 transition-all focus-within:border-sky-400/55 focus-within:shadow-[0_0_40px_rgba(56,189,248,0.2)]"
            >
              <Search className="h-4 w-4 shrink-0 text-sky-300" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                onFocus={() => {
                  if (heroSearch.trim().length > 0) onOpenSearch(heroSearch);
                }}
                placeholder="Search Santorini, Banff, waterfalls, Alps..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-400 hover:text-slate-950"
              >
                Discover
              </button>
            </form>

            <button
              onClick={() => onEnterGlobe()}
              className="group relative flex w-full sm:w-auto shrink-0 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_rgba(56,189,248,0.45)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_55px_rgba(56,189,248,0.7)]"
            >
              <Globe2 className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              <span>Explore the Globe</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </motion.div>

          {/* Subtle Quick Jump Chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Quick Coordinates:
            </span>
            {['Machu Picchu', 'Kyoto', 'Kirkjufell', 'Petra', 'Victoria Falls'].map((label) => {
              const target = DESTINATIONS_INDEX.find((d) =>
                d.name.toLowerCase().includes(label.toLowerCase())
              );
              if (!target) return null;
              return (
                <button
                  key={target.id}
                  onClick={() => onPreviewDestination(target)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-200 transition-all hover:border-sky-300/45 hover:bg-sky-400/15 hover:text-white"
                >
                  {label}
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Bottom-Right Live Backdrop Telemetry Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="absolute bottom-6 right-4 z-10 hidden sm:flex items-center gap-3 rounded-2xl glass-pill p-2.5 pr-4 lg:bottom-10 lg:right-10"
        >
          <button
            onClick={() => onPreviewDestination(activeHero)}
            className="flex items-center gap-3 text-left group"
          >
            <ProgressiveImage
              src={activeHero.thumbnailImage}
              alt={activeHero.name}
              className="h-12 w-16 rounded-xl"
              priority
            />
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-sky-300">
                <span>
                  {activeHero.coords.lat.toFixed(2)}°, {activeHero.coords.lng.toFixed(2)}°
                </span>
              </div>
              <div className="text-xs font-semibold text-white group-hover:text-sky-200 transition-colors">
                {activeHero.name}
              </div>
              <div className="text-[11px] text-slate-400">{activeHero.country}</div>
            </div>
          </button>

          <div className="ml-2 flex flex-col gap-1">
            {HERO_BACKDROPS.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setHeroIndex(idx)}
                aria-label={`Show ${item.name}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === heroIndex ? 'w-5 bg-sky-400' : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </motion.div>
      </section>

      {/* ================================================================= */}
      {/* 2. FEATURED HORIZONS — INTERACTIVE CATEGORY TABS                  */}
      {/* ================================================================= */}
      <section
        id="featured-horizons"
        className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
              01 · Curated Exploration Modes
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
              Discover by Geographical Character
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Filter destinations by terrain and heritage—or enter the interactive globe to
            inspect every marker spatially across continents.
          </p>
        </div>

        {/* Interactive Sliding Pill Tabs (inspired by modern showcase sites) */}
        <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
          {EXPLORATION_MODES.map((mode) => {
            const isActive = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="home-mode-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-sky-300 to-blue-400 shadow-[0_0_24px_rgba(56,189,248,0.45)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {MODE_ICON_MAP[mode.id]}
                  <span>{mode.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Destination Cards Grid */}
        <motion.div
          layout
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredDestinations.map((dest, idx) => (
              <motion.article
                layout
                key={dest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                onClick={() => onPreviewDestination(dest)}
                className="group glass-card-hover relative flex h-[430px] cursor-pointer flex-col justify-end overflow-hidden rounded-3xl border border-sky-200/12 bg-[#071124]"
              >
                <ProgressiveImage
                  src={dest.heroImage}
                  alt={dest.name}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#040914]/45 to-transparent transition-opacity duration-500 group-hover:opacity-95" />

                {/* Top Floating Telemetry */}
                <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-2">
                  <span className="rounded-full glass-pill px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-sky-200">
                    {dest.primaryCategory}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEnterGlobe(dest.continentId, dest);
                    }}
                    title="Locate on 3D Globe"
                    className="flex items-center gap-1.5 rounded-full glass-pill px-3 py-1 text-[11px] font-medium text-slate-200 opacity-90 transition-all hover:border-sky-300/60 hover:bg-sky-400/20 hover:text-white"
                  >
                    <Globe2 className="h-3 w-3 text-sky-300" />
                    <span>Locate</span>
                  </button>
                </div>

                {/* Card Content */}
                <div className="relative z-10 p-6">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-sky-300">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      {dest.country} · {dest.elevation}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-3xl font-medium text-white transition-colors group-hover:text-sky-200">
                    {dest.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
                    {dest.shortIntro}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-sky-300 opacity-85 transition-all group-hover:translate-x-1 group-hover:opacity-100">
                    <span>Preview Destination</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ================================================================= */}
      {/* 3. REMARKABLE NATURAL WONDERS — EDITORIAL SHOWCASE                */}
      {/* ================================================================= */}
      <section
        id="natural-wonders"
        className="relative border-y border-sky-200/10 bg-gradient-to-b from-[#050d1e] via-[#07152e] to-[#040914] py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
                02 · Extraordinary Earth
              </p>
              <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
                Remarkable Natural & Cultural Wonders
              </h2>
            </div>
            <button
              onClick={() => onEnterGlobe()}
              className="inline-flex items-center gap-2 self-start rounded-full border border-sky-300/30 bg-sky-400/10 px-5 py-2.5 text-xs font-semibold text-sky-200 transition-all hover:bg-sky-400/20 hover:text-white"
            >
              <span>View All 20 on Earth</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            {wonders.map((wonder, i) => {
              const spanClass =
                i === 0 || i === 5
                  ? 'lg:col-span-7 h-[360px] sm:h-[420px]'
                  : 'lg:col-span-5 h-[360px] sm:h-[420px]';
              return (
                <motion.div
                  key={wonder.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: (i % 2) * 0.1 }}
                  onClick={() => onPreviewDestination(wonder)}
                  className={`group glass-card-hover relative cursor-pointer overflow-hidden rounded-3xl border border-sky-200/12 ${spanClass}`}
                >
                  <ProgressiveImage
                    src={wonder.heroImage}
                    alt={wonder.name}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#040914]/35 to-transparent" />

                  <div className="absolute inset-x-6 bottom-6 z-10 flex items-end justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-sky-300">
                        {wonder.region} · {wonder.country}
                      </span>
                      <h3 className="mt-1 font-display text-3xl font-medium text-white sm:text-4xl">
                        {wonder.name}
                      </h3>
                      <p className="mt-2 max-w-lg text-sm text-slate-300 line-clamp-2">
                        {wonder.shortIntro}
                      </p>
                    </div>
                    <span className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-300/30 bg-sky-400/15 text-sky-200 transition-all duration-300 group-hover:scale-110 group-hover:bg-sky-400 group-hover:text-slate-950">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. CONTINENTS SHOWCASE — FLY DIRECTLY TO A REGION                 */}
      {/* ================================================================= */}
      <section
        id="continents-showcase"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
            03 · Regional Atlas
          </p>
          <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
            Enter by Continent
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Select any landmass to rotate the 3D globe directly to its coordinates and
            transition into its interactive cartographic map.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CONTINENTS.map((continent, idx) => {
            const count = DESTINATIONS_INDEX.filter(
              (d) => d.continentId === continent.id
            ).length;
            return (
              <motion.button
                key={continent.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                onClick={() => onEnterGlobe(continent.id)}
                className="group glass-card-hover relative flex h-72 flex-col justify-between overflow-hidden rounded-3xl border border-sky-200/12 p-6 text-left"
              >
                <ProgressiveImage
                  src={continent.heroImage}
                  alt={continent.name}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="opacity-55 transition-all duration-700 group-hover:scale-105 group-hover:opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#061226]/70 to-[#040914]/40" />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="rounded-full glass-pill px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-sky-200">
                    {count} Curated Horizons
                  </span>
                  <Globe2 className="h-5 w-5 text-sky-300/80 transition-transform duration-500 group-hover:rotate-45 group-hover:text-sky-300" />
                </div>

                <div className="relative z-10">
                  <h3 className="font-display text-3xl font-medium text-white">
                    {continent.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-2">
                    {continent.tagline}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 group-hover:translate-x-1 transition-transform">
                    <span>Explore {continent.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. CLOSING INVITATION TO THE GLOBE                                */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-sky-300/20 bg-gradient-to-br from-[#0b1f42] via-[#08152d] to-[#040914] p-10 sm:p-16 text-center">
          <div className="absolute inset-0 cartographic-grid opacity-40 pointer-events-none" />
          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full glass-pill px-4 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-sky-300">
              Ready for Departure
            </span>
            <h2 className="mt-5 font-display text-4xl font-medium text-white sm:text-6xl">
              Step Inside the 3D Earth
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Rotate the globe, filter by peaks, waterfalls, or ancient cities, and zoom
              smoothly from continental borders into each destination’s full documentary.
            </p>
            <button
              onClick={() => onEnterGlobe()}
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-8 py-4 text-sm font-semibold text-slate-950 shadow-[0_0_45px_rgba(56,189,248,0.45)] transition-all duration-300 hover:scale-[1.03]"
            >
              <Globe2 className="h-5 w-5" />
              <span>Launch Interactive Globe</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <footer className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2 text-slate-300">
            <Compass className="h-4 w-4 text-sky-400" />
            <span className="font-semibold tracking-[0.2em] uppercase">Wander</span>
            <span className="text-slate-500">· Interactive World Exploration Platform</span>
          </div>
          <p className="font-mono text-[11px] text-slate-500">
            Natural Earth Vector Cartography · Modular Static Architecture
          </p>
        </footer>
      </section>
    </div>
  );
};
