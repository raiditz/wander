import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Globe2, Map as MapIcon, Navigation, Plane, RotateCcw, Train, X } from 'lucide-react';
import { loadDestinationDetail } from '../data/loadDestination';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';
import { getContinentById } from '../data/geography';
import type { DestinationDetail, DestinationSummary, MonthlyClimate } from '../types/wander';
import { getCountryFitTarget } from '../utils/cartography';
import { sized } from '../utils/images';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { LocatorMap } from './LocatorMap';
import { Presenter, type SlideDef } from './Presenter';
import { BASE_DELAY, CountUp, EASE, ImageReveal, MaskText, Reveal, firstSentences } from './primitives';

interface DestinationDeckProps {
  destination: DestinationSummary;
  onClose: () => void;
  onOpenGlobe: (destination: DestinationSummary) => void;
  onOpenCountryMap: (destination: DestinationSummary) => void;
  onOpenDestination: (destination: DestinationSummary) => void;
}

const u = (n: number) => `calc(var(--u) * ${n})`;

function formatCoords(lat: number, lng: number) {
  return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'W'}`;
}

/* ------------------------------------------------------------------ */
/* Climate chart                                                        */
/* ------------------------------------------------------------------ */
const ClimateChart: React.FC<{ monthly: MonthlyClimate[] }> = ({ monthly }) => {
  const [active, setActive] = useState<number | null>(null);
  const min = Math.min(...monthly.map((m) => m.lowC)) - 5;
  const max = Math.max(...monthly.map((m) => m.highC)) + 5;
  const CH = 250;
  const maxRain = Math.max(...monthly.map((m) => m.rainDays), 1);

  return (
    <div className="w-full">
      <div className="relative" style={{ height: u(21) }}>
        <svg viewBox={`0 0 ${monthly.length * 60} ${CH + 56}`} className="h-full w-full" preserveAspectRatio="none" aria-hidden>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1={0} x2={monthly.length * 60} y1={CH * g} y2={CH * g} stroke="#e3e8f0" strokeDasharray="3 5" />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-end justify-between" style={{ paddingBottom: '5.5%' }}>
          {monthly.map((m, i) => {
            const top = ((max - m.highC) / (max - min)) * 100;
            const bottom = ((m.lowC - min) / (max - min)) * 100;
            const isActive = active === i;
            return (
              <div
                key={m.month}
                className="relative flex h-full flex-1 flex-col items-center"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <div className="relative w-full flex-1">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.9, delay: BASE_DELAY + 0.35 + i * 0.045, ease: EASE }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      width: '46%',
                      maxWidth: 30,
                      translate: '-50% 0',
                      top: `${top}%`,
                      bottom: `${bottom}%`,
                      transformOrigin: '50% 100%',
                      borderRadius: 999,
                      background: isActive
                        ? 'linear-gradient(180deg,#1e50ff,#6f93ff)'
                        : 'linear-gradient(180deg,#ffb21e,#ffd98a)',
                      transition: 'background .25s',
                    }}
                  />
                  <span
                    className="tnum absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold"
                    style={{ top: `calc(${top}% - 20px)` }}
                  >
                    {m.highC}°
                  </span>
                  <span
                    className="tnum absolute left-1/2 -translate-x-1/2 text-[11px] text-slate"
                    style={{ bottom: `calc(${bottom}% - 20px)` }}
                  >
                    {m.lowC}°
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-6 flex justify-between">
        {monthly.map((m) => (
          <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[12px] font-medium">{m.month}</span>
            <span className="flex h-7 items-end gap-[2px]" title={`${m.rainDays} rain days`}>
              <span
                className="block w-2 rounded-full bg-cobalt/70"
                style={{ height: `${Math.max(4, (m.rainDays / maxRain) * 26)}px` }}
              />
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-5 text-[12px] text-slate">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-beacon" /> Daily low to high (°C)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cobalt/70" /> Rain days
        </span>
        <span className="tnum ml-auto font-medium text-ink">
          {active !== null ? `${monthly[active].month}: ${monthly[active].rainDays} rain days` : ''}
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* The deck                                                             */
/* ------------------------------------------------------------------ */
export const DestinationDeck: React.FC<DestinationDeckProps> = ({
  destination,
  onClose,
  onOpenGlobe,
  onOpenCountryMap,
  onOpenDestination,
}) => {
  const [detail, setDetail] = useState<DestinationDetail | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; caption: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDetail(null);
    loadDestinationDetail(destination.slug).then((d) => {
      if (!cancelled) setDetail(d);
    });
    return () => {
      cancelled = true;
    };
  }, [destination.slug]);

  const related = useMemo(
    () =>
      DESTINATIONS_INDEX.filter((d) => d.continentId === destination.continentId && d.id !== destination.id).slice(0, 3),
    [destination]
  );

  const fitTarget = useMemo(() => getCountryFitTarget(destination.countryId), [destination.countryId]);

  const slides = useMemo<SlideDef[]>(() => {
    const d = destination;
    const heroSrc = sized(d.heroImage, 1920);

    const title: SlideDef = {
      id: 'title',
      title: 'Introduction',
      theme: 'image',
      thumb: sized(d.heroImage, 500),
      render: () => (
        <>
          <div className="absolute inset-0">
            <ProgressiveImage
              src={heroSrc}
              fallbackSrc={d.heroImage}
              alt={d.name}
              tone="dark"
              priority
              className="h-full w-full"
              imgClassName="kenburns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050b16] via-[#050b16]/45 to-[#050b16]/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050b16]/70 via-transparent to-transparent" />
          </div>
          <div className="slide-inner" style={{ justifyContent: 'flex-end' }}>
            <Reveal delay={0.05}>
              <p className="t-small" style={{ color: 'rgba(255,255,255,.82)' }}>
                {d.country}, {d.region}
              </p>
            </Reveal>
            <MaskText
              text={d.name}
              className="t-display"
              delay={0.12}
              style={{ marginTop: u(1.2), maxWidth: u(86) }}
            />
            <Reveal delay={0.7}>
              <p className="t-lead" style={{ marginTop: u(2.2), maxWidth: u(52), fontStyle: 'italic', color: 'rgba(255,255,255,.92)' }}>
                {detail ? `“${detail.editorialQuote}”` : d.shortIntro}
              </p>
            </Reveal>
            <Reveal delay={0.9}>
              <div className="t-small" style={{ marginTop: u(3), display: 'flex', flexWrap: 'wrap', gap: u(4) }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,.6)' }}>Position</div>
                  <div className="tnum" style={{ fontWeight: 600 }}>
                    {formatCoords(d.coords.lat, d.coords.lng)}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,.6)' }}>Elevation</div>
                  <div style={{ fontWeight: 600 }}>{d.elevation}</div>
                </div>
                {detail && (
                  <div>
                    <div style={{ color: 'rgba(255,255,255,.6)' }}>Plan for</div>
                    <div style={{ fontWeight: 600 }}>{detail.suggestedItinerary.duration}</div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </>
      ),
    };

    if (!detail) return [title];

    const g = detail.geographicalOverview;
    const h = detail.historyAndCulture;
    const gallery = detail.gallery;

    const overview: SlideDef = {
      id: 'overview',
      title: 'Geography',
      theme: 'light',
      thumb: sized(gallery[0]?.url ?? d.heroImage, 500),
      render: () => (
        <div className="slide-inner">
          <div className="cols-2">
            <div>
              <MaskText text={g.headline} as="h2" className="t-h1" style={{ fontSize: `min(${u(3.7)}, 8.4vw)` }} />
              <Reveal delay={0.35}>
                <p className="t-body" style={{ marginTop: u(2.2), maxWidth: u(48) }}>
                  {firstSentences(g.paragraphs.join(' '), 3)}
                </p>
              </Reveal>
              <div className="rule" style={{ marginTop: u(2.6), marginBottom: u(2.2) }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: u(2.4) }}>
                {[
                  { label: 'Scale', value: g.areaOrScale },
                  { label: 'Landscape', value: g.biome },
                  { label: 'Elevation', value: d.elevation, count: true },
                ].map((s, i) => (
                  <Reveal key={s.label} delay={0.55 + i * 0.1}>
                    <div className="t-small t-muted">{s.label}</div>
                    <div className="t-h3" style={{ marginTop: 4 }}>
                      {s.count ? <CountUp value={s.value} delay={0.6} /> : s.value}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <ImageReveal from="bottom" className="media-frame" style={{ aspectRatio: '4 / 4.2' }}>
              <ProgressiveImage
                src={sized(gallery[0]?.url ?? d.heroImage, 1280)}
                fallbackSrc={gallery[0]?.url ?? d.heroImage}
                alt={gallery[0]?.caption ?? d.name}
                className="h-full w-full"
              />
            </ImageReveal>
          </div>
        </div>
      ),
    };

    const locator: SlideDef = {
      id: 'map',
      title: 'On the map',
      theme: 'fog',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2 cols-2--even">
            <div>
              <MaskText text={`${d.name} on the map`} as="h2" className="t-h1" />
              <Reveal delay={0.4}>
                <div className="t-big-num" style={{ marginTop: u(3.2), fontSize: `min(${u(3.4)}, 9vw)` }}>
                  {formatCoords(d.coords.lat, d.coords.lng)}
                </div>
                <p className="t-body" style={{ marginTop: u(1.6), maxWidth: u(40) }}>
                  {d.region}, {d.country}. The nearest main gateway is {detail.howToReach.nearestHub}.
                </p>
              </Reveal>
              <Reveal delay={0.6}>
                <div style={{ display: 'flex', gap: 12, marginTop: u(2.6), flexWrap: 'wrap' }}>
                  <button className="slide-cta" onClick={() => onOpenGlobe(d)}>
                    <Globe2 className="h-4 w-4" /> See it on the globe
                  </button>
                  <button className="slide-cta slide-cta--ghost" onClick={() => onOpenCountryMap(d)}>
                    <MapIcon className="h-4 w-4" /> {d.country} map
                  </button>
                </div>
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
                highlightIds={[d.countryId]}
                pins={[{ lat: d.coords.lat, lng: d.coords.lng, label: d.name, primary: true }]}
                ariaLabel={`Map showing ${d.name} in ${d.country}`}
              />
            </motion.div>
          </div>
        </div>
      ),
    };

    const history: SlideDef = {
      id: 'history',
      title: 'History and culture',
      theme: 'light',
      thumb: sized(h.image, 500),
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.9fr 1.1fr' }}>
            <ImageReveal from="left" className="media-frame" style={{ aspectRatio: '4 / 4.6' }}>
              <ProgressiveImage
                src={sized(h.image, 1280)}
                fallbackSrc={h.image}
                alt={h.headline}
                className="h-full w-full"
              />
            </ImageReveal>
            <div>
              <Reveal delay={0.1}>
                <p className="t-h3" style={{ color: 'var(--color-cobalt)' }}>
                  {h.era}
                </p>
              </Reveal>
              <MaskText
                text={h.headline}
                as="h2"
                className="t-h1"
                delay={0.15}
                style={{ marginTop: u(1.2), fontSize: `min(${u(3.5)}, 8.2vw)` }}
              />
              <Reveal delay={0.55}>
                <p className="t-body" style={{ marginTop: u(2.2), maxWidth: u(46) }}>
                  {firstSentences(h.paragraphs.join(' '), 3)}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      ),
    };

    const facts: SlideDef = {
      id: 'facts',
      title: 'Worth knowing',
      theme: 'ink',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.8fr 1.2fr', alignItems: 'start' }}>
            <div>
              <MaskText text="Things worth knowing" as="h2" className="t-h1" />
              <Reveal delay={0.4}>
                <p className="t-body t-muted" style={{ marginTop: u(2), maxWidth: u(28) }}>
                  {d.name}, in {detail.interestingFacts.length} short facts.
                </p>
              </Reveal>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {detail.interestingFacts.slice(0, 5).map((f, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: BASE_DELAY + 0.2 + i * 0.13, ease: EASE }}
                  style={{ borderTop: '1px solid var(--line)', padding: `${u(1.5)} 0` }}
                >
                  <p className="t-lead" style={{ fontSize: `max(${u(1.55)}, 17px)` }}>
                    {f}
                  </p>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      ),
    };

    const highlights: SlideDef = {
      id: 'highlights',
      title: 'What to see',
      theme: 'light',
      thumb: sized(detail.majorAttractions[0]?.image ?? d.heroImage, 500),
      render: () => (
        <div className="slide-inner">
          <MaskText text="What to see" as="h2" className="t-h1" />
          <div className="cols-3" style={{ marginTop: u(3) }}>
            {detail.majorAttractions.slice(0, 3).map((a, i) => (
              <div key={a.title}>
                <ImageReveal from="bottom" delay={0.1 + i * 0.12} className="media-frame" style={{ aspectRatio: '16 / 11' }}>
                  <ProgressiveImage
                    src={sized(a.image, 960)}
                    fallbackSrc={a.image}
                    alt={a.title}
                    className="h-full w-full"
                  />
                </ImageReveal>
                <Reveal delay={0.45 + i * 0.12}>
                  <p className="t-small t-muted" style={{ marginTop: u(1.4) }}>
                    {a.subtitle}
                  </p>
                  <h3 className="t-h2" style={{ marginTop: 4, fontSize: `max(${u(1.9)}, 19px)` }}>
                    {a.title}
                  </h3>
                  <p className="t-body" style={{ marginTop: u(0.9), fontSize: `max(${u(1.12)}, 15px)` }}>
                    {firstSentences(a.description, 2)}
                  </p>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      ),
    };

    const climate: SlideDef = {
      id: 'climate',
      title: 'Best time to visit',
      theme: 'fog',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.8fr 1.2fr' }}>
            <div>
              <MaskText text="Best time to visit" as="h2" className="t-h1" />
              <Reveal delay={0.35}>
                <p className="t-body" style={{ marginTop: u(2), maxWidth: u(36) }}>
                  {firstSentences(detail.bestTimeToVisit.summary, 2)}
                </p>
              </Reveal>
              <div style={{ marginTop: u(2.4) }}>
                {[
                  { label: 'Peak', value: detail.bestTimeToVisit.peakMonths, color: '#1e50ff' },
                  { label: 'Shoulder', value: detail.bestTimeToVisit.shoulderMonths, color: '#8ea9ff' },
                  { label: 'Quiet', value: detail.bestTimeToVisit.quietMonths, color: '#cbd5e8' },
                ].map((r, i) => (
                  <Reveal key={r.label} delay={0.5 + i * 0.1}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `${u(8)} 1fr`,
                        alignItems: 'baseline',
                        padding: `${u(0.9)} 0`,
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span className="t-small" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                        <span style={{ width: 10, height: 10, borderRadius: 99, background: r.color }} />
                        {r.label}
                      </span>
                      <span className="t-small">{r.value}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: BASE_DELAY + 0.1, ease: EASE }}
              style={{
                background: '#fff',
                borderRadius: u(1.6),
                padding: `${u(2.2)} ${u(2.4)}`,
                boxShadow: '0 30px 60px -34px rgba(12,27,51,.3)',
              }}
            >
              <div className="t-h3">{detail.weatherAndClimate.climateType}</div>
              <p className="t-small t-muted" style={{ marginTop: 4, marginBottom: u(1.6), maxWidth: u(52) }}>
                {firstSentences(detail.weatherAndClimate.summary, 1)}
              </p>
              <ClimateChart monthly={detail.weatherAndClimate.monthly} />
            </motion.div>
          </div>
        </div>
      ),
    };

    const reach: SlideDef = {
      id: 'reach',
      title: 'Getting there',
      theme: 'light',
      render: () => {
        const modes = [
          { icon: <Plane className="h-5 w-5" />, label: 'By air', text: detail.howToReach.air },
          { icon: <Train className="h-5 w-5" />, label: 'Overland and sea', text: detail.howToReach.overland },
          { icon: <Navigation className="h-5 w-5" />, label: 'Once you are there', text: detail.howToReach.localTransit },
        ];
        return (
          <div className="slide-inner">
            <MaskText text="Getting there" as="h2" className="t-h1" />
            <Reveal delay={0.3}>
              <p className="t-lead" style={{ marginTop: u(1.4) }}>
                Main gateway: <strong style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{detail.howToReach.nearestHub}</strong>
              </p>
            </Reveal>
            <div className="cols-3" style={{ marginTop: u(4), position: 'relative' }}>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.4, delay: BASE_DELAY + 0.4, ease: EASE }}
                className="hidden md:block"
                style={{
                  position: 'absolute',
                  top: u(2.3),
                  left: u(2.3),
                  right: u(2.3),
                  borderTop: '2px dashed #b9c6de',
                  transformOrigin: '0 50%',
                }}
              />
              {modes.map((m, i) => (
                <Reveal key={m.label} delay={0.5 + i * 0.15}>
                  <div
                    style={{
                      position: 'relative',
                      width: u(4.6),
                      height: u(4.6),
                      minWidth: 44,
                      minHeight: 44,
                      borderRadius: 99,
                      background: '#e8efff',
                      color: 'var(--color-cobalt)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 0 8px #fff',
                    }}
                  >
                    {m.icon}
                  </div>
                  <h3 className="t-h3" style={{ marginTop: u(1.6) }}>
                    {m.label}
                  </h3>
                  <p className="t-body" style={{ marginTop: u(0.8), fontSize: `max(${u(1.15)}, 15px)` }}>
                    {firstSentences(m.text, 2)}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        );
      },
    };

    const days = detail.suggestedItinerary.days;
    const itinerary: SlideDef = {
      id: 'itinerary',
      title: 'Suggested plan',
      theme: 'fog',
      render: () => (
        <div className="slide-inner">
          <MaskText text={`A plan for ${detail.suggestedItinerary.duration.toLowerCase()}`} as="h2" className="t-h1" />
          <div style={{ position: 'relative', marginTop: u(4.5) }}>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.6, delay: BASE_DELAY + 0.3, ease: EASE }}
              style={{ height: 2, background: 'var(--color-cobalt)', transformOrigin: '0 50%' }}
            />
            <div
              className="itinerary-grid"
              style={{ display: 'grid', gridTemplateColumns: `repeat(${days.length}, minmax(0,1fr))`, gap: u(2.4) }}
            >
              {days.map((day, i) => (
                <Reveal key={day.day} delay={0.5 + i * 0.22}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      background: '#fff',
                      border: '3px solid var(--color-cobalt)',
                      marginTop: -8,
                    }}
                  />
                  <p className="t-small" style={{ marginTop: u(1.6), color: 'var(--color-cobalt)', fontWeight: 600 }}>
                    {day.day}
                  </p>
                  <h3 className="t-h2" style={{ marginTop: 4, fontSize: `max(${u(1.8)}, 19px)` }}>
                    {day.title}
                  </h3>
                  <p className="t-body" style={{ marginTop: u(0.9), fontSize: `max(${u(1.1)}, 15px)` }}>
                    {firstSentences(day.summary, 3)}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      ),
    };

    const tips: SlideDef = {
      id: 'tips',
      title: 'Before you go',
      theme: 'light',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.8fr 1.2fr', alignItems: 'start' }}>
            <MaskText text="Before you go" as="h2" className="t-h1" />
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {detail.travelTips.slice(0, 5).map((tip, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: BASE_DELAY + 0.2 + i * 0.12, ease: EASE }}
                  style={{
                    display: 'flex',
                    gap: u(1.4),
                    alignItems: 'flex-start',
                    padding: `${u(1.3)} 0`,
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span
                    style={{
                      flex: '0 0 auto',
                      width: u(2.4),
                      height: u(2.4),
                      minWidth: 26,
                      minHeight: 26,
                      borderRadius: 99,
                      background: 'var(--color-cobalt)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: 2,
                    }}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                  <p className="t-lead" style={{ fontSize: `max(${u(1.4)}, 16.5px)` }}>
                    {tip}
                  </p>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      ),
    };

    const galleryDeck: SlideDef = {
      id: 'gallery',
      title: 'Gallery',
      theme: 'ink',
      thumb: sized(gallery[1]?.url ?? gallery[0]?.url ?? d.heroImage, 500),
      render: () => (
        <div className="slide-inner" style={{ paddingTop: u(7.5) }}>
          <div
            className="gallery-grid"
            style={{
              display: 'grid',
              gap: u(1.4),
              height: '100%',
              maxHeight: u(42),
              gridTemplateColumns: gallery.length > 1 ? '1.5fr 1fr' : '1fr',
              gridTemplateRows: gallery.length > 2 ? '1fr 1fr' : '1fr',
            }}
          >
            {gallery.slice(0, 3).map((p, i) => (
              <ImageReveal
                key={p.url}
                from={i === 0 ? 'left' : 'right'}
                delay={0.08 + i * 0.14}
                className="media-frame"
                style={{ gridRow: i === 0 && gallery.length > 2 ? 'span 2' : undefined, minHeight: 0 }}
              >
                <button
                  onClick={() => setLightbox({ url: p.url, caption: p.caption })}
                  className="group relative block h-full w-full text-left"
                  aria-label={`Enlarge: ${p.caption}`}
                >
                  <ProgressiveImage
                    src={sized(p.url, i === 0 ? 1280 : 960)}
                    fallbackSrc={p.url}
                    alt={p.caption}
                    tone="dark"
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
                    <p className="t-small">{p.caption}</p>
                  </div>
                </button>
              </ImageReveal>
            ))}
          </div>
        </div>
      ),
    };

    const next: SlideDef = {
      id: 'next',
      title: 'Keep exploring',
      theme: 'light',
      render: () => (
        <div className="slide-inner">
          <div className="cols-2" style={{ gridTemplateColumns: '0.9fr 1.1fr' }}>
            <div>
              <MaskText text="Where to next?" as="h2" className="t-h1" />
              <Reveal delay={0.4}>
                <p className="t-body" style={{ marginTop: u(2), maxWidth: u(34) }}>
                  Open another place in {getContinentById(destination.continentId).name}, or head back to the globe.
                </p>
                <div style={{ display: 'flex', gap: 12, marginTop: u(2.6), flexWrap: 'wrap' }}>
                  <button className="slide-cta" onClick={() => onOpenGlobe(d)}>
                    <Globe2 className="h-4 w-4" /> Back to the globe
                  </button>
                  <button className="slide-cta slide-cta--ghost" onClick={() => onOpenCountryMap(d)}>
                    <RotateCcw className="h-4 w-4" /> {d.country} map
                  </button>
                </div>
              </Reveal>
            </div>
            <div style={{ display: 'grid', gap: u(1.2) }}>
              {related.map((r, i) => (
                <motion.button
                  key={r.id}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: BASE_DELAY + 0.2 + i * 0.14, ease: EASE }}
                  onClick={() => onOpenDestination(r)}
                  className="group flex items-center gap-4 rounded-2xl border border-mist bg-white p-3 text-left transition hover:border-ink"
                  style={{ gap: u(1.6) }}
                >
                  <ProgressiveImage
                    src={sized(r.heroImage, 500)}
                    fallbackSrc={r.thumbnailImage}
                    alt={r.name}
                    className="h-[max(calc(var(--u)*6.2),64px)] w-[max(calc(var(--u)*9),92px)] shrink-0 rounded-xl"
                    imgClassName="transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="t-h3 block truncate">{r.name}</span>
                    <span className="t-small t-muted block truncate">
                      {r.country} · {r.elevation}
                    </span>
                  </span>
                  <span className="t-small flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-cobalt">
                    →
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      ),
    };

    return [title, overview, locator, history, facts, highlights, climate, reach, itinerary, tips, galleryDeck, next];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destination, detail, related, fitTarget]);

  return (
    <>
      <Presenter
        slides={slides}
        deckTitle={destination.name}
        loading={!detail}
        onClose={onClose}
        closeLabel="Close"
      />
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#03060f]/95 p-4 backdrop-blur-md sm:p-10"
          >
            <button
              onClick={() => setLightbox(null)}
              aria-label="Close image"
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.caption}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80vh] max-w-full rounded-2xl object-contain"
            />
            <p className="mt-4 text-center text-sm text-white/80">{lightbox.caption}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
