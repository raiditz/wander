import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import {
  ArrowLeft,
  Calendar,
  CloudSun,
  Compass,
  Globe2,
  MapPin,
  Plane,
  Train,
  Navigation,
  Sparkles,
  CheckCircle2,
  Maximize2,
  X,
  ChevronDown,
} from 'lucide-react';
import { loadDestinationDetail } from '../data/loadDestination';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';
import type { DestinationDetail, DestinationSummary } from '../types/wander';
import { getCountryFeatureById, getWorldCountryFeatures } from '../utils/cartography';
import { ProgressiveImage } from './ProgressiveImage';

interface DestinationDetailViewProps {
  destination: DestinationSummary;
  onBackToMap: () => void;
  onEnterGlobeAtDestination: (destination: DestinationSummary) => void;
  onSelectRelatedDestination: (destination: DestinationSummary) => void;
}

export const DestinationDetailView: React.FC<DestinationDetailViewProps> = ({
  destination,
  onBackToMap,
  onEnterGlobeAtDestination,
  onSelectRelatedDestination,
}) => {
  const [detail, setDetail] = useState<DestinationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(
    null
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setLoading(true);
    setActiveDayIndex(0);
    let cancelled = false;
    loadDestinationDetail(destination.slug).then((loaded) => {
      if (!cancelled) {
        setDetail(loaded);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [destination.slug]);

  // Nearby destinations in the same continent for seamless discovery continuation
  const relatedDestinations = useMemo(() => {
    return DESTINATIONS_INDEX.filter(
      (d) => d.continentId === destination.continentId && d.id !== destination.id
    ).slice(0, 3);
  }, [destination.continentId, destination.id]);

  // Embedded Interactive Country Position Map
  const locatorMap = useMemo(() => {
    const W = 680;
    const H = 380;
    const countryFeat = getCountryFeatureById(destination.countryId);
    const allFeats = getWorldCountryFeatures();
    const proj = geoMercator()
      .center([destination.coords.lng, destination.coords.lat])
      .scale(destination.countryId === '840' || destination.countryId === '124' || destination.countryId === '156' || destination.countryId === '036' ? 680 : 1250)
      .translate([W / 2, H / 2]);
    const pathGen = geoPath(proj);
    const point = proj([destination.coords.lng, destination.coords.lat]) || [W / 2, H / 2];
    return { W, H, countryFeat, allFeats, pathGen, point };
  }, [destination.countryId, destination.coords.lat, destination.coords.lng]);

  if (loading || !detail) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#040914] px-6 text-center">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-sky-400/20 border-t-sky-400" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.25em] text-sky-300">
          Loading Documentary · {destination.name}
        </p>
      </div>
    );
  }

  const maxTemp = Math.max(...detail.weatherAndClimate.monthly.map((m) => m.highC), 35);

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-screen bg-[#040914] text-slate-50"
    >
      {/* ================================================================= */}
      {/* 1. OPENING FULL-SCREEN TRAVEL DOCUMENTARY HERO                    */}
      {/* ================================================================= */}
      <section className="relative flex min-h-screen items-end overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-12">
        <div className="absolute inset-0 z-0">
          <ProgressiveImage
            src={detail.heroImage}
            alt={detail.name}
            className="h-full w-full"
            imgClassName="animate-ken-burns"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#040914]/45 to-[#040914]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040914]/85 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 flex flex-wrap items-center gap-3"
          >
            <button
              onClick={onBackToMap}
              className="inline-flex items-center gap-1.5 rounded-full glass-pill px-4 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-300/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {detail.country} Map</span>
            </button>

            <span className="rounded-full glass-pill px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-sky-300">
              {detail.geographicalOverview.coordinatesLabel}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="font-mono text-xs uppercase tracking-[0.28em] text-sky-300"
          >
            {detail.country} · {detail.region}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-4xl font-display text-5xl font-medium leading-[1.02] text-white sm:text-7xl lg:text-[5.5rem]"
          >
            {detail.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.7 }}
            className="mt-4 max-w-2xl font-display text-xl italic text-sky-100/90 sm:text-2xl"
          >
            “{detail.editorialQuote}”
          </motion.p>

          {/* Key Telemetry Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.7 }}
            className="mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            <div className="rounded-2xl glass-pill p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Elevation
              </span>
              <span className="mt-1 block text-sm font-semibold text-white">
                {detail.elevation}
              </span>
            </div>
            <div className="rounded-2xl glass-pill p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Biome
              </span>
              <span className="mt-1 block text-xs font-semibold text-sky-200 line-clamp-2">
                {detail.geographicalOverview.biome}
              </span>
            </div>
            <div className="rounded-2xl glass-pill p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Suggested Stay
              </span>
              <span className="mt-1 block text-sm font-semibold text-white">
                {detail.suggestedItinerary.duration}
              </span>
            </div>
            <div className="rounded-2xl glass-pill p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Climate
              </span>
              <span className="mt-1 block text-xs font-semibold text-sky-200 line-clamp-2">
                {detail.weatherAndClimate.climateType}
              </span>
            </div>
          </motion.div>

          <div className="mt-10 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-slate-400">
            <ChevronDown className="h-4 w-4 animate-bounce text-sky-400" />
            <span>Scroll to explore the documentary</span>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. STICKY STORYTELLING — GEOGRAPHICAL OVERVIEW                    */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
              01 · Geographical Overview
            </p>
            <h2 className="font-display text-4xl font-medium leading-tight text-white sm:text-5xl">
              {detail.geographicalOverview.headline}
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-slate-300">
              {detail.geographicalOverview.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="grid gap-3 pt-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-sky-300/15 bg-[#08152b] p-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                  Scale & Territory
                </span>
                <p className="mt-1 text-sm font-medium text-white">
                  {detail.geographicalOverview.areaOrScale}
                </p>
              </div>
              <div className="rounded-2xl border border-sky-300/15 bg-[#08152b] p-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                  Exact Position
                </span>
                <p className="mt-1 font-mono text-sm font-medium text-sky-200">
                  {detail.geographicalOverview.coordinatesLabel}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Sticky Photographic Frame */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-sky-200/15 shadow-2xl">
              <ProgressiveImage
                src={detail.gallery[0]?.url || detail.heroImage}
                alt={detail.name}
                className="aspect-[4/3] w-full"
              />
              <div className="border-t border-white/10 bg-[#071226] px-5 py-3.5 text-xs text-slate-300">
                {detail.gallery[0]?.caption || detail.shortIntro}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. HISTORY & CULTURAL SIGNIFICANCE                                */}
      {/* ================================================================= */}
      <section className="border-y border-sky-200/10 bg-gradient-to-b from-[#061024] to-[#040914] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 order-2 lg:order-1"
            >
              <div className="overflow-hidden rounded-3xl border border-sky-200/15">
                <ProgressiveImage
                  src={detail.historyAndCulture.image}
                  alt={detail.historyAndCulture.headline}
                  className="aspect-[16/11] w-full"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 order-1 lg:order-2 space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-400/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-sky-300">
                <span>02 · History & Culture</span>
                <span>·</span>
                <span>{detail.historyAndCulture.era}</span>
              </div>
              <h2 className="font-display text-4xl font-medium text-white sm:text-5xl">
                {detail.historyAndCulture.headline}
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-slate-300">
                {detail.historyAndCulture.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. INTERESTING FACTS & HIGHLIGHTS                                 */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
            03 · Field Notes & Distinctions
          </p>
          <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
            Remarkable Facts
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {detail.interestingFacts.map((fact, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-3xl border border-sky-200/12 bg-gradient-to-br from-[#0a1b38]/80 to-[#060f20] p-6"
            >
              <span className="font-mono text-xs font-semibold text-sky-400">
                0{idx + 1}
              </span>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                {fact}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. MAJOR ATTRACTIONS & NEARBY PLACES                              */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
            04 · Major Landmarks & Nearby Sites
          </p>
          <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
            Iconic Perspectives Within Reach
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {detail.majorAttractions.map((spot, idx) => (
            <motion.div
              key={spot.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="group glass-card-hover overflow-hidden rounded-3xl border border-sky-200/12 bg-[#071226]"
            >
              <ProgressiveImage
                src={spot.image}
                alt={spot.title}
                className="h-56 w-full"
                imgClassName="transition-transform duration-700 group-hover:scale-105"
              />
              <div className="p-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                  {spot.subtitle}
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-medium text-white">
                  {spot.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {spot.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. BEST TIME TO VISIT & INTERACTIVE WEATHER CHART                 */}
      {/* ================================================================= */}
      <section className="border-y border-sky-200/10 bg-[#061024] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Season Guidance */}
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-sky-400">
                <Calendar className="h-4 w-4" />
                <span>05 · Seasonal Rhythm & Climate</span>
              </div>
              <h2 className="font-display text-4xl font-medium text-white">
                Best Time to Visit
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {detail.bestTimeToVisit.summary}
              </p>

              <div className="space-y-2.5 pt-2">
                <div className="rounded-2xl border border-sky-300/20 bg-sky-400/10 p-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                    Peak Window
                  </span>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {detail.bestTimeToVisit.peakMonths}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    Shoulder Season
                  </span>
                  <p className="mt-1 text-sm font-medium text-slate-100">
                    {detail.bestTimeToVisit.shoulderMonths}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    Quiet Months
                  </span>
                  <p className="mt-1 text-sm font-medium text-slate-200">
                    {detail.bestTimeToVisit.quietMonths}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 12-Month Climate Bar Chart */}
            <div className="lg:col-span-7 rounded-3xl glass-panel p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <CloudSun className="h-4 w-4 text-sky-400" />
                    <span>{detail.weatherAndClimate.climateType}</span>
                  </div>
                  <span className="font-mono text-[11px] text-sky-300">
                    {hoveredMonth !== null
                      ? `${detail.weatherAndClimate.monthly[hoveredMonth].month}: ${detail.weatherAndClimate.monthly[hoveredMonth].highC}°C / ${detail.weatherAndClimate.monthly[hoveredMonth].lowC}°C · ${detail.weatherAndClimate.monthly[hoveredMonth].rainDays} rain days`
                      : 'Hover any month for temperature & rainfall'}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {detail.weatherAndClimate.summary}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-12 items-end gap-1.5 sm:gap-2.5 h-52 pt-6">
                {detail.weatherAndClimate.monthly.map((m, idx) => {
                  const barHeight = Math.max(18, Math.round((Math.max(m.highC, 2) / maxTemp) * 100));
                  const isActive = hoveredMonth === idx;
                  return (
                    <div
                      key={m.month}
                      onMouseEnter={() => setHoveredMonth(idx)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      className="group flex h-full cursor-pointer flex-col items-center justify-end gap-1.5"
                    >
                      <span
                        className={`font-mono text-[10px] transition-colors ${
                          isActive ? 'text-sky-300 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {m.highC}°
                      </span>
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        <div
                          style={{ height: `${barHeight}%` }}
                          className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${
                            isActive
                              ? 'bg-gradient-to-t from-blue-500 to-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.5)]'
                              : 'bg-gradient-to-t from-sky-900/70 to-sky-500/60 group-hover:from-sky-700 group-hover:to-sky-400'
                          }`}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. HOW TO REACH & SUGGESTED ITINERARY (INTERACTIVE TABS)          */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* How to Reach */}
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
              06 · Arrival & Logistics
            </p>
            <h2 className="font-display text-4xl font-medium text-white">
              How to Reach
            </h2>
            <p className="font-mono text-xs text-sky-200">
              Primary Gateway: {detail.howToReach.nearestHub}
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <Plane className="h-5 w-5 shrink-0 text-sky-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                    By Air
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {detail.howToReach.air}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <Train className="h-5 w-5 shrink-0 text-sky-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                    Overland & Sea
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {detail.howToReach.overland}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <Navigation className="h-5 w-5 shrink-0 text-sky-400 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                    Local Transit
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {detail.howToReach.localTransit}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Suggested Itinerary */}
          <div className="lg:col-span-7 rounded-3xl glass-panel p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
                  Suggested Pace · {detail.suggestedItinerary.duration}
                </p>
                <h3 className="mt-1 font-display text-3xl font-medium text-white">
                  Curated Expedition Itinerary
                </h3>
              </div>
            </div>

            {/* Interactive Day Tabs */}
            <div className="mt-6 flex flex-wrap gap-2">
              {detail.suggestedItinerary.days.map((item, idx) => {
                const active = activeDayIndex === idx;
                return (
                  <button
                    key={item.day}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      active ? 'text-slate-950' : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="itinerary-day-pill"
                        className="absolute inset-0 rounded-full bg-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.4)]"
                      />
                    )}
                    <span className="relative z-10">{item.day}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeDayIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-6 rounded-2xl border border-sky-300/20 bg-[#050d1e]/80 p-6"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-sky-300">
                  {detail.suggestedItinerary.days[activeDayIndex].day}
                </span>
                <h4 className="mt-2 font-display text-2xl font-medium text-white">
                  {detail.suggestedItinerary.days[activeDayIndex].title}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {detail.suggestedItinerary.days[activeDayIndex].summary}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Travel Tips */}
            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Essential Travel Wisdom</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {detail.travelTips.map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl bg-white/[0.025] p-3 text-xs leading-relaxed text-slate-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. HIGH-RESOLUTION PHOTOGRAPHIC GALLERY                           */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
          07 · Visual Dispatch
        </p>
        <h2 className="mt-2 font-display text-4xl font-medium text-white sm:text-5xl">
          Photographic Gallery
        </h2>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {detail.gallery.map((photo, idx) => (
            <button
              key={idx}
              onClick={() => setLightboxImage({ url: photo.url, caption: photo.caption })}
              className={`group relative overflow-hidden rounded-3xl border border-sky-200/15 text-left ${
                idx === 0 && detail.gallery.length >= 3 ? 'md:col-span-2 h-80 sm:h-96' : 'h-80 sm:h-96'
              }`}
            >
              <ProgressiveImage
                src={photo.url}
                alt={photo.caption}
                className="h-full w-full"
                imgClassName="transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-transparent to-transparent opacity-85" />
              <div className="absolute right-4 top-4 rounded-full glass-pill p-2 text-slate-200 opacity-0 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </div>
              <p className="absolute inset-x-5 bottom-5 text-sm font-medium text-white">
                {photo.caption}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 9. INTERACTIVE GEOGRAPHICAL POSITION MAP & CONTINUE JOURNEY       */}
      {/* ================================================================= */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-10">
        <div className="grid gap-8 rounded-[2rem] glass-panel p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-sky-400">
              08 · Geographical Coordinates
            </p>
            <h2 className="font-display text-3xl font-medium text-white sm:text-4xl">
              Positioned on Earth
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {detail.name} sits in {detail.region}, {detail.country}, anchored at{' '}
              <span className="font-mono text-sky-300">
                {detail.geographicalOverview.coordinatesLabel}
              </span>
              . Return directly to the 3D globe or continue into neighboring horizons.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onEnterGlobeAtDestination(detail)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-xs font-semibold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.4)] transition-transform hover:scale-[1.03]"
              >
                <Globe2 className="h-4 w-4" />
                <span>Inspect on 3D Globe</span>
              </button>
              <button
                onClick={onBackToMap}
                className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-white/5 px-5 py-3 text-xs font-semibold text-sky-100 hover:bg-sky-400/15"
              >
                <MapPin className="h-4 w-4 text-sky-300" />
                <span>{detail.country} Map</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-sky-300/20 bg-[#050e21] cartographic-grid">
            <svg
              viewBox={`0 0 ${locatorMap.W} ${locatorMap.H}`}
              className="h-full w-full"
              aria-label={`Geographical locator map of ${detail.name}`}
            >
              {locatorMap.allFeats.map((f, i) => {
                const isHost = f.id && String(f.id) === detail.countryId;
                const d = locatorMap.pathGen(f);
                if (!d) return null;
                return (
                  <path
                    key={f.id ? String(f.id) : i}
                    d={d}
                    fill={isHost ? '#1b4e8f' : '#0a1c3a'}
                    stroke={isHost ? '#7dd3fc' : 'rgba(125,211,252,0.18)'}
                    strokeWidth={isHost ? 1.5 : 0.6}
                  />
                );
              })}

              <g transform={`translate(${locatorMap.point[0]}, ${locatorMap.point[1]})`}>
                <circle r={22} fill="rgba(56, 189, 248, 0.2)" />
                <circle r={11} fill="rgba(56, 189, 248, 0.35)" />
                <circle r={5.5} fill="#FFFFFF" stroke="#38BDF8" strokeWidth={2.5} />
              </g>
            </svg>
          </div>
        </div>

        {/* Continue Journey Across Same Continent */}
        {relatedDestinations.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sky-400">
              <Compass className="h-4 w-4" />
              <span>Nearby Horizons in the Region</span>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {relatedDestinations.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onSelectRelatedDestination(rel)}
                  className="group glass-card-hover relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl border border-sky-200/12 p-5 text-left"
                >
                  <ProgressiveImage
                    src={rel.heroImage}
                    alt={rel.name}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#040914]/45 to-transparent" />
                  <div className="relative z-10">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                      {rel.country}
                    </span>
                    <h4 className="mt-1 font-display text-2xl font-medium text-white group-hover:text-sky-200">
                      {rel.name}
                    </h4>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#020612]/95 p-4 sm:p-8 backdrop-blur-xl"
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full glass-pill text-white"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="mt-4 text-center text-sm text-slate-300">{lightboxImage.caption}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
};
