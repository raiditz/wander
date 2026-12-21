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
  type MotionValue,
} from 'framer-motion';
import Lenis from 'lenis';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { DESTINATIONS_INDEX, filterDestinationsByMode } from '../data/destinationsIndex';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { sized } from '../utils/images';
import { ScrollGlobe } from './ScrollGlobe';
import { ProgressiveImage } from './ProgressiveImage';

interface HomepageProps {
  onEnterGlobe: (focusContinent?: ContinentId, focusDestination?: DestinationSummary, instant?: boolean) => void;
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

const SectionIndex: React.FC<{ n: string; label: string }> = ({ n, label }) => (
  <p className="flex items-center gap-3 text-sm font-medium text-slate">
    <span className="tnum text-ink">({n})</span>
    <span>{label}</span>
  </p>
);

/** Scroll-triggered mask-up for big headings further down the page. */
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
  const list = filterDestinationsByMode(DESTINATIONS_INDEX, mode).slice(0, 8);
  return (
    <section id="browse" className="bg-ink px-5 py-28 text-white sm:px-8 sm:py-40" data-nav-dark>
      <div className="mx-auto max-w-[1100px]">
        <h2 className="text-[clamp(2.8rem,7vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.05em]">Where to today?</h2>
        <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto">
          {EXPLORATION_MODES.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={mode === m.id} className="relative shrink-0 rounded-full border border-white/20 px-5 py-2.5 text-[15px]">
              {mode === m.id && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-cobalt" />}
              <span className="relative">{m.shortLabel}</span>
            </button>
          ))}
        </div>
        <motion.ul key={mode} className="mt-10" initial="off" animate="on" transition={{ staggerChildren: 0.05 }}>
          {list.map((d) => (
            <motion.li key={d.id} variants={{ off: { opacity: 0, y: 18 }, on: { opacity: 1, y: 0 } }}>
              <button onClick={() => onOpen(d)} className="group flex w-full items-baseline gap-4 py-5 text-left">
                <span className="text-[clamp(1.3rem,2.6vw,2.2rem)] font-semibold tracking-[-0.03em] transition group-hover:text-beacon">{d.name}</span>
                <span className="min-w-6 flex-1 border-b border-dotted border-white/30" />
                <span className="text-white/65">{d.country}</span>
              </button>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Journey: pinned section that scrolls sideways                        */
/* ------------------------------------------------------------------ */
const HOURS = [
  { t: '07', title: 'Morning mist', find: 'Kyoto', bg: '#0b6bcb' },
  { t: '12', title: 'High noon', find: 'Santorini', bg: '#0a7f8c' },
  { t: '18', title: 'Golden hour', find: 'Victoria Falls', bg: '#12497f' },
  { t: '22', title: 'After dark', find: 'Machu Picchu', bg: '#06233d' },
];
/* Vertical scroll drives a sideways day: one full screen per hour */
const Journey: React.FC<{ onOpen: (d: DestinationSummary) => void }> = ({ onOpen }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.0001 });
  const x = useTransform(p, [0.04, 0.96], ['0vw', `-${(HOURS.length - 1) * 100}vw`]);
  return (
    <section id="journey" ref={ref} data-nav-dark className="relative text-white" style={{ height: `${HOURS.length * 110}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div style={{ x }} className="flex h-full">
          {HOURS.map((h) => {
            const d = DESTINATIONS_INDEX.find((v) => v.name.includes(h.find));
            return (
              d && (
                <article key={h.t} className="grid h-full w-screen shrink-0 content-center items-center gap-8 px-6 pt-16 md:grid-cols-2 md:px-[8vw]" style={{ background: h.bg }}>
                  <div>
                    <p className="tnum text-[clamp(5rem,18vw,17rem)] font-bold leading-[0.8] tracking-[-0.07em]">{h.t}</p>
                    <h3 className="mt-6 text-[clamp(2rem,4vw,3.8rem)] font-bold tracking-[-0.045em]">{h.title}</h3>
                    <p className="mt-3 max-w-md font-serif text-lg text-white/80">{d.shortIntro}</p>
                    <button onClick={() => onOpen(d)} className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">Present {d.name}</button>
                  </div>
                  <ProgressiveImage src={sized(d.heroImage, 1280)} fallbackSrc={d.thumbnailImage} alt={d.name} className="relative h-[28vh] overflow-hidden rounded-3xl md:h-[64vh]" />
                </article>
              )
            );
          })}
        </motion.div>
        <motion.div className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-beacon" style={{ scaleX: p }} />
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

/* Words light up as you scroll past them */
const Word: React.FC<{ p: MotionValue<number>; i: number; n: number; children: string }> = ({ p, i, n, children }) => {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.14, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
};
const Manifesto: React.FC = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });
  const words = 'A map tells you where. We want you to know why: how the land rose, who settled it, when the rains come and how you get there.'.split(' ');
  return (
    <section className="bg-fog px-5 py-32 sm:px-8 sm:py-48">
      <p ref={ref} className="mx-auto max-w-[1100px] text-[clamp(2rem,4.6vw,4.4rem)] font-semibold leading-[1.1] tracking-[-0.04em]">
        {words.map((w, i) => (
          <Word key={i} p={scrollYProgress} i={i} n={words.length}>{w}</Word>
        ))}
      </p>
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
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(heroRef, { margin: '200px 0px 200px 0px' });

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
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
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

  // Hold the page still while the intro plays
  useEffect(() => {
    if (introDone) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [introDone]);

  const quick = ['Machu Picchu', 'Kyoto', 'Petra', 'Victoria Falls'].map((label) =>
    DESTINATIONS_INDEX.find((d) => d.name.toLowerCase().includes(label.toLowerCase()))
  );

  return (
    <div className="relative bg-white text-ink">
      {!introDone && <Preloader onDone={finishIntro} />}

      <div ref={heroRef}>
      <ScrollGlobe
        active={heroInView && introDone}
        onOpen={onPreviewDestination}
        onEnter={() => onEnterGlobe(undefined, undefined, true)}
        intro={
          <>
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
                <p className="font-serif text-[clamp(1.1rem,1.5vw,1.4rem)] leading-snug text-white/75">
                  Spin a real 3D globe, click a country, and watch it open as a presentation: geography, history,
                  climate and how to get there.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onOpenSearch(heroSearch);
                  }}
                  className="mt-7 flex items-center text-ink rounded-full border border-mist bg-white p-1.5 pl-5 shadow-[0_12px_40px_-20px_rgba(12,27,51,0.35)] transition focus-within:border-ink"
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

                <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-white">
                  <span className="text-white/70">Jump to</span>
                  {quick.map(
                    (d) =>
                      d && (
                        <button
                          key={d.id}
                          onClick={() => onPreviewDestination(d)}
                          className="rounded-full border border-white/25 px-3.5 py-1.5 font-medium transition hover:border-white"
                        >
                          {d.name.split(' & ')[0]}
                        </button>
                      )
                  )}
                </div>
              </motion.div>
          </>
        }
      />

      </div>
      <Manifesto />
      <Ticker />
      <Journey onOpen={onPreviewDestination} />
      <Browse onOpen={onPreviewDestination} />
      <Ticker />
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
