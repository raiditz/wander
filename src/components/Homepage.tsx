import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { DESTINATIONS_INDEX, filterDestinationsByMode } from '../data/destinationsIndex';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { sized } from '../utils/images';
import { HeroEarth, heroGeometry } from './HeroEarth';
import { ProgressiveImage } from './ProgressiveImage';

interface HomepageProps {
  onEnterGlobe: (focusContinent?: ContinentId, focusDestination?: DestinationSummary) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onPreviewDestination: (destination: DestinationSummary) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Preloader: percentage counter, then the curtain splits open          */
/* ------------------------------------------------------------------ */
const Preloader: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let timer = 0;
    const controls = animate(0, 100, {
      duration: 1.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        setLeaving(true);
        timer = window.setTimeout(onDone, 1000);
      },
    });
    return () => {
      controls.stop();
      window.clearTimeout(timer);
    };
  }, [onDone]);

  const lat = (24 + count * 0.12).toFixed(2);
  const lng = (-20 + count * 0.9).toFixed(2);

  return (
    <div className="fixed inset-0 z-[200]" aria-hidden>
      {[0, 1].map((half) => (
        <motion.div
          key={half}
          initial={{ y: 0 }}
          animate={{ y: leaving ? (half === 0 ? '-101%' : '101%') : 0 }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.18, 1] }}
          className="absolute inset-x-0 bg-ink"
          style={{ top: half === 0 ? 0 : '50%', height: '50%' }}
        />
      ))}
      <motion.div
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.35 }}
        className="absolute inset-0 flex flex-col justify-between p-6 text-white sm:p-10"
      >
        <div className="flex items-start justify-between">
          <span className="text-[26px] font-bold leading-none tracking-[-0.05em]">wander</span>
          <span className="tnum text-right text-sm text-white/60">
            {lat}°N
            <br />
            {lng}°E
          </span>
        </div>
        <div>
          <div className="tnum text-[clamp(5rem,22vw,18rem)] font-bold leading-[0.8] tracking-[-0.06em]">
            {String(count).padStart(3, '0')}
            <span className="align-top text-[0.3em] text-white/50">%</span>
          </div>
          <div className="mt-6 h-px w-full bg-white/20">
            <div className="h-full bg-white" style={{ width: `${count}%` }} />
          </div>
          <p className="mt-3 text-sm text-white/60">Warming up the planet…</p>
        </div>
      </motion.div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                        */
/* ------------------------------------------------------------------ */
const Line: React.FC<{ children: React.ReactNode; delay: number; show: boolean; className?: string }> = ({
  children,
  delay,
  show,
  className = '',
}) => (
  <span className={`-mb-[0.12em] block overflow-hidden pb-[0.12em] ${className}`}>
    <motion.span
      className="block"
      initial={{ y: '115%' }}
      animate={{ y: show ? '0%' : '115%' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.span>
  </span>
);

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now.toISOString().slice(11, 19);
}

const SectionIndex: React.FC<{ n: string; label: string }> = ({ n, label }) => (
  <p className="flex items-center gap-3 text-sm font-medium text-slate">
    <span className="tnum text-ink">({n})</span>
    <span>{label}</span>
  </p>
);

/** Scroll-triggered mask-up for big headings further down the page. */
const BigHeading: React.FC<{ lines: string[]; className?: string }> = ({ lines, className = '' }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <h2 ref={ref} className={`font-bold leading-[0.95] tracking-[-0.05em] ${className}`}>
      {lines.map((l, i) => (
        <Line key={l} show={inView} delay={i * 0.12}>
          {l}
        </Line>
      ))}
    </h2>
  );
};

/* ------------------------------------------------------------------ */
/* Marquee ticker                                                       */
/* ------------------------------------------------------------------ */
const Ticker: React.FC = () => {
  const names = DESTINATIONS_INDEX.map((d) => d.name.split(' & ')[0].split(' (')[0]);
  const row = (
    <div className="flex shrink-0 items-center">
      {names.map((n, i) => (
        <span key={`${n}-${i}`} className="flex items-center">
          <span className="px-6 text-[clamp(2.2rem,6vw,5.5rem)] font-bold tracking-[-0.045em]">{n}</span>
          <span className="h-3 w-3 rounded-full bg-cobalt" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-y border-mist bg-white py-7" aria-hidden>
      <div className="animate-marquee flex w-max">
        {row}
        {row}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Browse: scroller of destination cards                                */
/* ------------------------------------------------------------------ */
const Browse: React.FC<{ onOpen: (d: DestinationSummary) => void }> = ({ onOpen }) => {
  const [mode, setMode] = useState<ExplorationMode>('all');
  const scroller = useRef<HTMLDivElement>(null);
  const items = useMemo(() => filterDestinationsByMode(DESTINATIONS_INDEX, mode), [mode]);

  const scrollBy = (dir: number) => scroller.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });

  return (
    <section id="browse" className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8">
        <SectionIndex n="01" label="Browse the atlas" />
        <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <BigHeading lines={['Start with', 'what you like.']} className="text-[clamp(2.8rem,7.5vw,7rem)]" />
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollBy(-1)}
              aria-label="Scroll left"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-mist transition hover:border-ink"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              aria-label="Scroll right"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white transition hover:bg-cobalt"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative mt-10 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {EXPLORATION_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className="relative shrink-0 rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors"
                style={{ color: active ? '#fff' : undefined }}
              >
                {active ? (
                  <motion.span
                    layoutId="browse-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                ) : (
                  <span className="absolute inset-0 rounded-full border border-mist" />
                )}
                <span className="relative">{m.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={scroller}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scroll-padding-inline:max(1.25rem,calc((100vw-1480px)/2+2rem))] sm:px-8 xl:px-[max(2rem,calc((100vw-1480px)/2+2rem))]"
      >
        <AnimatePresence mode="popLayout">
          {items.map((d, i) => (
            <motion.button
              layout
              key={d.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.55, delay: i * 0.03, ease: EASE }}
              onClick={() => onOpen(d)}
              className="group relative aspect-[3/4] w-[min(78vw,360px)] shrink-0 snap-start overflow-hidden rounded-[28px] bg-fog text-left"
            >
              <ProgressiveImage
                src={sized(d.heroImage, 960)}
                fallbackSrc={d.thumbnailImage}
                alt={d.name}
                className="absolute inset-0 h-full w-full"
                imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium capitalize text-ink backdrop-blur">
                {d.primaryCategory}
              </span>
              <span className="absolute right-4 top-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <ArrowUpRight className="h-5 w-5" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-sm text-white/75">{d.country}</p>
                <h3 className="mt-1 text-[1.65rem] font-semibold leading-[1.05] tracking-[-0.03em]">{d.name}</h3>
                <p className="mt-2 line-clamp-2 max-h-0 overflow-hidden text-sm leading-snug text-white/80 opacity-0 transition-all duration-500 group-hover:max-h-16 group-hover:opacity-100">
                  {d.shortIntro}
                </p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Journey: pinned section that scrolls sideways                        */
/* ------------------------------------------------------------------ */
const Journey: React.FC<{ onOpen: (d: DestinationSummary) => void }> = ({ onOpen }) => {
  const wonders = useMemo(() => DESTINATIONS_INDEX.filter((d) => d.wonder).slice(0, 6), []);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  const [pinned, setPinned] = useState(() => window.innerWidth >= 900);
  const [vh, setVh] = useState(() => window.innerHeight);

  useEffect(() => {
    const measure = () => {
      setPinned(window.innerWidth >= 900);
      setVh(window.innerHeight);
      if (trackRef.current) {
        setShift(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
      }
    };
    measure();
    const t = window.setTimeout(measure, 400);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [wonders.length]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -shift]);
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative bg-fog"
      style={pinned ? { height: shift + vh } : undefined}
    >
      <div className={pinned ? 'sticky top-0 flex h-screen flex-col overflow-hidden' : 'py-24'}>
        <div className="mx-auto w-full max-w-[1480px] px-5 pt-24 sm:px-8 lg:pt-28">
          <div className="flex items-end justify-between gap-6">
            <div>
              <SectionIndex n="02" label="Wonders" />
              <h2 className="mt-4 text-[clamp(2.4rem,5.4vw,5rem)] font-bold leading-[0.95] tracking-[-0.05em]">
                Six places that stop
                <br />
                people mid-sentence.
              </h2>
            </div>
            <p className="hidden text-sm text-slate lg:block">
              {pinned ? 'Keep scrolling, it moves sideways' : 'Swipe sideways'}
            </p>
          </div>
        </div>

        <div className={pinned ? 'relative mt-8 flex flex-1 items-center' : 'mt-10 overflow-x-auto no-scrollbar'}>
          <motion.div
            ref={trackRef}
            style={pinned ? { x } : undefined}
            className="flex gap-6 px-5 sm:px-8 xl:pl-[max(2rem,calc((100vw-1480px)/2+2rem))] xl:pr-24"
          >
            {wonders.map((d, i) => (
              <article
                key={d.id}
                className="group relative grid h-[min(54vh,520px)] w-[min(86vw,980px)] shrink-0 grid-cols-12 overflow-hidden rounded-[32px] bg-white max-md:h-auto max-md:grid-cols-1"
              >
                <div className="relative col-span-7 overflow-hidden max-md:h-64">
                  <ProgressiveImage
                    src={sized(d.heroImage, 1280)}
                    fallbackSrc={d.thumbnailImage}
                    alt={d.name}
                    className="absolute inset-0 h-full w-full"
                    imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                  />
                </div>
                <div className="col-span-5 flex flex-col justify-between p-8 max-md:gap-8">
                  <div className="flex items-start justify-between">
                    <span className="tnum text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-none tracking-[-0.06em] text-cobalt">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="rounded-full bg-fog px-3 py-1 text-xs font-medium capitalize text-slate">
                      {d.primaryCategory}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-slate">
                      {d.country}, {d.region}
                    </p>
                    <h3 className="mt-2 text-[clamp(1.8rem,3vw,2.7rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
                      {d.name}
                    </h3>
                    <p className="mt-3 line-clamp-3 font-serif text-[17px] leading-snug text-slate">{d.shortIntro}</p>
                    <button
                      onClick={() => onOpen(d)}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-cobalt"
                    >
                      Present this place <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
            <div className="w-6 shrink-0 md:w-24" />
          </motion.div>
        </div>

        {pinned && (
          <div className="mx-auto mb-10 w-full max-w-[1480px] px-8">
            <div className="h-[3px] w-full rounded-full bg-mist">
              <motion.div className="h-full origin-left rounded-full bg-cobalt" style={{ scaleX: bar }} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Continent index with cursor-following preview                        */
/* ------------------------------------------------------------------ */
const ContinentIndex: React.FC<{ onEnter: (id: ContinentId) => void }> = ({ onEnter }) => {
  const [hovered, setHovered] = useState<ContinentId | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 26 });
  const sy = useSpring(my, { stiffness: 220, damping: 26 });
  const hoveredMeta = CONTINENTS.find((c) => c.id === hovered);

  return (
    <section
      id="continents"
      className="relative bg-white py-24 sm:py-32"
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8">
        <SectionIndex n="03" label="Enter by continent" />
        <ul className="mt-10 border-t border-ink">
          {CONTINENTS.map((c) => {
            const count = DESTINATIONS_INDEX.filter((d) => d.continentId === c.id).length;
            const active = hovered === c.id;
            return (
              <li key={c.id} className="border-b border-mist">
                <button
                  onClick={() => onEnter(c.id)}
                  onMouseEnter={() => setHovered(c.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(c.id)}
                  onBlur={() => setHovered(null)}
                  className="group flex w-full items-center justify-between gap-6 py-5 text-left sm:py-7"
                >
                  <span
                    className="text-[clamp(2.6rem,8.5vw,8rem)] font-bold leading-[0.95] tracking-[-0.055em] transition-all duration-500"
                    style={{
                      transform: active ? 'translateX(2vw)' : 'none',
                      color: hovered && !active ? '#c3cddd' : undefined,
                    }}
                  >
                    {c.name}
                  </span>
                  <span className="flex shrink-0 items-center gap-5">
                    <span className="tnum hidden text-right text-sm text-slate sm:block">
                      {count} {count === 1 ? 'place' : 'places'}
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-mist transition group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-white sm:h-14 sm:w-14">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Cursor-following preview (desktop) */}
      <AnimatePresence>
        {hoveredMeta && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="pointer-events-none fixed left-0 top-0 z-30 hidden h-[260px] w-[200px] overflow-hidden rounded-3xl shadow-[0_30px_60px_-20px_rgba(12,27,51,0.5)] lg:block"
            style={{ x: sx, y: sy, translateX: '-50%', translateY: '-55%' }}
          >
            <AnimatePresence mode="popLayout">
              <motion.img
                key={hoveredMeta.id}
                src={sized(hoveredMeta.heroImage, 500)}
                alt=""
                initial={{ opacity: 0, scale: 1.2 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Homepage                                                             */
/* ------------------------------------------------------------------ */
export const Homepage: React.FC<HomepageProps> = ({ onEnterGlobe, onOpenSearch, onPreviewDestination }) => {
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [introDone, setIntroDone] = useState(() => {
    try {
      return reduceMotion || sessionStorage.getItem('wander-intro') === '1';
    } catch {
      return true;
    }
  });
  const [heroSearch, setHeroSearch] = useState('');
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const heroRef = useRef<HTMLElement>(null);
  const heroInView = useInView(heroRef, { margin: '200px 0px 200px 0px' });
  const clock = useClock();

  const finishIntro = useMemo(
    () => () => {
      try {
        sessionStorage.setItem('wander-intro', '1');
      } catch {
        /* ignore */
      }
      setIntroDone(true);
    },
    []
  );

  // Smooth scrolling
  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reduceMotion]);

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Hold the page still while the intro plays
  useEffect(() => {
    if (introDone) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [introDone]);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end end'] });

  const clip = useTransform(scrollYProgress, (p) => {
    const g = heroGeometry(size.w, size.h, p);
    return `circle(${g.r.toFixed(1)}px at ${g.cx.toFixed(1)}px ${g.cy.toFixed(1)}px)`;
  });
  const ringTransform = useTransform(scrollYProgress, (p) => {
    const g = heroGeometry(size.w, size.h, p);
    const R = g.r + 18;
    return `translate(${(g.cx - R).toFixed(1)}px, ${(g.cy - R).toFixed(1)}px)`;
  });
  const ringSize = useTransform(scrollYProgress, (p) => heroGeometry(size.w, size.h, p).r * 2 + 36);
  const ringOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.22], [0, -60]);
  const ctaOpacity = useTransform(scrollYProgress, [0.74, 0.92], [0, 1]);
  const ctaY = useTransform(scrollYProgress, [0.74, 0.92], [30, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const ctaEvents = useTransform(scrollYProgress, (p) => (p > 0.85 ? 'auto' : 'none'));

  const quick = ['Machu Picchu', 'Kyoto', 'Petra', 'Victoria Falls'].map((label) =>
    DESTINATIONS_INDEX.find((d) => d.name.toLowerCase().includes(label.toLowerCase()))
  );

  return (
    <div className="relative bg-white text-ink">
      {!introDone && <Preloader onDone={finishIntro} />}

      {/* ============================ HERO ============================ */}
      <section ref={heroRef} className="relative" style={{ height: '280vh' }}>
        <div className="sticky top-0 h-screen overflow-hidden bg-white">
          {/* Ring around the porthole */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 rounded-full border border-ink/15"
            style={{ transform: ringTransform, width: ringSize, height: ringSize, opacity: ringOpacity }}
          />

          {/* The Earth porthole */}
          <motion.div
            data-nav-dark
            className="absolute inset-0"
            style={{
              clipPath: clip,
              WebkitClipPath: clip,
              background: 'radial-gradient(ellipse at 50% 45%, #0c1d42 0%, #060d20 50%, #02040b 100%)',
            }}
          >
            <HeroEarth progress={scrollYProgress} active={heroInView && introDone} />
          </motion.div>

          {/* Headline block */}
          <motion.div
            style={{ opacity: textOpacity, y: textY }}
            className="pointer-events-none absolute inset-0 flex flex-col justify-center px-5 pt-16 sm:px-8"
          >
            <div className="pointer-events-auto mx-auto w-full max-w-[1480px] max-md:-mt-[28vh]">
              <h1 className="text-[clamp(3.3rem,8.4vw,9.5rem)] font-bold leading-[0.9] tracking-[-0.06em]">
                <Line show={introDone} delay={0.05}>
                  Pick a place
                </Line>
                <Line show={introDone} delay={0.17}>
                  <span className="font-serif font-light italic tracking-[-0.045em]">on Earth.</span>
                </Line>
              </h1>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 24 }}
                transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
                className="mt-8 max-w-[34rem]"
              >
                <p className="font-serif text-[clamp(1.1rem,1.5vw,1.4rem)] leading-snug text-slate">
                  Spin a real 3D globe, click a country, and watch it open as a presentation: geography, history,
                  climate and how to get there.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onOpenSearch(heroSearch);
                  }}
                  className="mt-7 flex items-center rounded-full border border-mist bg-white p-1.5 pl-5 shadow-[0_12px_40px_-20px_rgba(12,27,51,0.35)] transition focus-within:border-ink"
                >
                  <Search className="h-4 w-4 shrink-0 text-slate" />
                  <input
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Try Kyoto, waterfalls or Iceland"
                    aria-label="Search places"
                    className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] placeholder:text-slate/70 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-cobalt"
                  >
                    Search
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-slate">Jump to</span>
                  {quick.map(
                    (d) =>
                      d && (
                        <button
                          key={d.id}
                          onClick={() => onPreviewDestination(d)}
                          className="rounded-full border border-mist px-3.5 py-1.5 font-medium transition hover:border-ink"
                        >
                          {d.name.split(' & ')[0]}
                        </button>
                      )
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Live line, bottom (clock + counts) */}
          <motion.div
            style={{ opacity: hintOpacity }}
            className="tnum pointer-events-none absolute inset-x-0 bottom-6 mx-auto flex max-w-[1480px] items-center justify-between px-5 text-[13px] text-slate sm:px-8"
          >
            <span>
              UTC {clock} · {DESTINATIONS_INDEX.length} places · {CONTINENTS.length} continents
            </span>
            <span className="flex items-center gap-2">
              Scroll
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-block"
              >
                ↓
              </motion.span>
            </span>
          </motion.div>

          {/* Final call to action once the Earth fills the screen */}
          <motion.div
            style={{ opacity: ctaOpacity, y: ctaY, pointerEvents: ctaEvents }}
            className="absolute inset-x-0 bottom-[9vh] flex flex-col items-center px-5 text-center text-white"
          >
            <p className="text-[clamp(1.8rem,4vw,3.6rem)] font-bold leading-[1] tracking-[-0.045em]">
              Choose any country to begin.
            </p>
            <button
              onClick={() => onEnterGlobe()}
              className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-base font-semibold text-ink transition hover:bg-cobalt hover:text-white"
            >
              Open the globe <ArrowRight className="h-5 w-5" />
            </button>
          </motion.div>
        </div>
      </section>

      <Ticker />
      <Browse onOpen={onPreviewDestination} />
      <Journey onOpen={onPreviewDestination} />
      <ContinentIndex onEnter={(id) => onEnterGlobe(id)} />

      {/* ============================ CLOSING ============================ */}
      <section data-nav-dark className="bg-ink px-5 pb-10 pt-28 text-white sm:px-8 sm:pt-40">
        <div className="mx-auto max-w-[1480px]">
          <button onClick={() => onEnterGlobe()} className="group block text-left">
            <span className="block text-[clamp(3.6rem,15vw,17rem)] font-bold leading-[0.86] tracking-[-0.065em] transition-transform duration-700 group-hover:translate-x-[1.2vw]">
              Spin the
              <br />
              <span className="font-serif font-light italic tracking-[-0.05em]">Earth.</span>
            </span>
            <span className="mt-10 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-base font-semibold text-ink transition group-hover:bg-cobalt group-hover:text-white">
              Open the globe <ArrowRight className="h-5 w-5" />
            </span>
          </button>

          <footer className="mt-24 flex flex-col justify-between gap-4 border-t border-white/15 pt-6 text-sm text-white/60 sm:flex-row">
            <p>
              Wander. An interactive atlas of {DESTINATIONS_INDEX.length} places across {CONTINENTS.length} continents.
            </p>
            <p>Earth imagery: NASA Blue Marble. Borders: Natural Earth.</p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-left text-white transition hover:text-white/70 sm:text-right"
            >
              Back to top ↑
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
};
