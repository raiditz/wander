import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, animate, motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'framer-motion';
import Lenis from 'lenis';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';
import { CONTINENTS } from '../data/geography';
import type { ContinentId, DestinationSummary } from '../types/wander';
import { sized } from '../utils/images';

interface HomepageProps {
  onEnterGlobe: (focusContinent?: ContinentId, focusDestination?: DestinationSummary) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onPreviewDestination: (destination: DestinationSummary) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const find = (id: string) => DESTINATIONS_INDEX.find((d) => d.id === id) ?? DESTINATIONS_INDEX[0];
const BTN = 'rounded-full px-7 py-4 text-base font-semibold transition duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4';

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

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const clip = useTransform(p, [0, 0.75], ['inset(58% 22% 4% 22% round 240px)', 'inset(0% 0% 0% 0% round 0px)']);
  const scale = useTransform(p, [0, 1], [1.3, 1]);
  const up = useTransform(p, [0, 0.6], [0, -220]);
  const fade = useTransform(p, [0, 0.45], [1, 0]);
  const late = useTransform(p, [0.65, 0.9], [0, 1]);
  return (
    <section ref={ref} className="relative h-[260vh] bg-[#e4f3f6]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.h1 style={{ y: up, opacity: fade }} className="px-4 pt-[14vh] text-center text-[clamp(3.2rem,11vw,11rem)] font-bold leading-[0.9] tracking-[-0.055em] text-[#08283b]">
          {['Go where the', 'map turns blue'].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" initial={{ y: '110%' }} animate={ready ? { y: 0 } : undefined} transition={{ duration: 1.2, delay: i * 0.12, ease: EASE }}>{line}</motion.span>
            </span>
          ))}
        </motion.h1>
        <motion.div style={{ clipPath: clip }} className="absolute inset-0">
          <motion.img style={{ scale }} src={sized(find('santorini').heroImage, 1920)} alt="Santorini caldera" className="h-full w-full object-cover" />
          <motion.div style={{ opacity: late }} className="absolute inset-0 flex items-end bg-gradient-to-t from-[#08283b]/85 to-transparent p-6 sm:p-14">
            <p className="max-w-2xl text-3xl font-semibold leading-tight text-white sm:text-5xl">Coasts, peaks and old cities, ready for your next trip.</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

const Word: React.FC<{ p: MotionValue<number>; i: number; n: number; children: string }> = ({ p, i, n, children }) => {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.12, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
};

const Statement: React.FC = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = 'A good trip starts long before the airport. It starts when one place catches your eye, and you keep scrolling to see what is around the corner.'.split(' ');
  return (
    <section className="bg-[#08283b] px-6 py-[22vh] text-[#dff3ee]">
      <p ref={ref} className="mx-auto max-w-6xl text-[clamp(2rem,5.5vw,5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
        {words.map((w, i) => <Word key={i} p={scrollYProgress} i={i} n={words.length}>{w}</Word>)}
      </p>
    </section>
  );
};

/* Ribbon drifts on its own and speeds up or reverses with scrolling */
const Ribbon: React.FC = () => {
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const base = useMotionValue(0);
  const dir = useRef(-1);
  useAnimationFrame((_, dt) => {
    const s = v.get();
    if (s) dir.current = s > 0 ? -1 : 1;
    base.set((base.get() + dir.current * (dt / 1000) * (2 + Math.abs(s) / 150)) % 50);
  });
  const x = useTransform(base, (b) => `${b > 0 ? b - 50 : b}%`);
  const text = DESTINATIONS_INDEX.slice(0, 8).map((d) => d.name).join('  ✦  ') + '  ✦  ';
  return (
    <div className="overflow-hidden bg-[#9fd8bf] py-6 text-[#08283b]" aria-hidden>
      <motion.div style={{ x }} className="flex w-max whitespace-pre text-4xl font-bold sm:text-6xl"><span>{text}</span><span>{text}</span></motion.div>
    </div>
  );
};

const STOPS = [
  ['santorini', 'Blue water, white walls'], ['amalfi-coast', 'Cliff roads by the sea'], ['great-barrier-reef', 'A world under the surface'],
  ['milford-sound', 'Green walls, quiet water'], ['banff', 'Glacier lakes and pine'], ['kyoto', 'Temples among the leaves'],
];

const Gallery: React.FC<{ onOpen: (d: DestinationSummary) => void }> = ({ onOpen }) => {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const measure = () => setDist(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const smooth = useSpring(p, { stiffness: 120, damping: 30, mass: 0.3 });
  const x = useTransform(smooth, (v) => -v * dist);
  const bg = useTransform(p, [0, 0.5, 1], ['#0f5e8c', '#0e6f78', '#1f7a5a']);
  const drift = useTransform(smooth, [0, 1], ['-7%', '7%']);
  return (
    <motion.section ref={ref} style={{ height: `calc(100vh + ${dist}px)`, backgroundColor: bg }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden text-white">
        <h2 className="mb-8 px-6 text-4xl font-bold tracking-[-0.04em] sm:px-14 sm:text-6xl">From sea to forest</h2>
        <motion.div ref={track} style={{ x }} className="flex w-max gap-8 px-6 sm:px-14">
          {STOPS.map(([id, line]) => {
            const d = find(id);
            return (
              <button key={id} onClick={() => onOpen(d)} className="group w-[78vw] shrink-0 text-left sm:w-[46vw] lg:w-[36vw]">
                <div className="h-[52vh] overflow-hidden rounded-t-full rounded-b-3xl">
                  <motion.div style={{ x: drift, scale: 1.18 }} className="h-full">
                    <img src={sized(d.heroImage, 1280)} alt={d.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  </motion.div>
                </div>
                <h3 className="mt-5 text-3xl font-bold">{d.name}</h3>
                <p className="mt-1 text-white/75">{line}, {d.country}</p>
              </button>
            );
          })}
        </motion.div>
      </div>
    </motion.section>
  );
};

const Continents: React.FC<{ onEnter: (id: ContinentId) => void }> = ({ onEnter }) => (
  <section className="bg-[#eef7f5] px-6 py-28 text-[#08283b] sm:px-14">
    <h2 className="mb-12 text-2xl font-semibold">Pick a continent</h2>
    {CONTINENTS.map((c) => (
      <motion.button key={c.id} onClick={() => onEnter(c.id)} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}
        className="group relative block w-full overflow-hidden border-t border-[#08283b]/20 py-6 text-left">
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#1f7a5a] transition-transform duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100" />
        <span className="relative block text-[clamp(2.4rem,7vw,6.5rem)] font-bold leading-none tracking-[-0.045em] transition-all duration-500 group-hover:translate-x-6 group-hover:text-white group-focus-visible:text-white">{c.name}</span>
      </motion.button>
    ))}
  </section>
);

export const Homepage: React.FC<HomepageProps> = ({ onEnterGlobe, onOpenSearch, onPreviewDestination }) => {
  const [ready, setReady] = useState(false);
  const finish = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.085 });
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <main>
        {!ready && <Preloader onDone={finish} />}
        <Hero ready={ready} />
        <Statement />
        <Ribbon />
        <Gallery onOpen={onPreviewDestination} />
        <Continents onEnter={(id) => onEnterGlobe(id)} />
        <footer className="overflow-hidden bg-[#08283b] pt-28 text-center text-white">
          <h2 className="px-6 text-[clamp(3rem,9vw,8rem)] font-bold leading-none tracking-[-0.05em]">Where to next?</h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4 px-6">
            <button onClick={() => onEnterGlobe()} className={`${BTN} bg-[#9fd8bf] text-[#08283b]`}>Explore the globe</button>
            <button onClick={() => onOpenSearch()} className={`${BTN} border border-white/40`}>Search places</button>
          </div>
          <motion.div initial={{ y: '60%' }} whileInView={{ y: '12%' }} transition={{ duration: 1.4, ease: EASE }} className="mt-16 text-[29vw] font-bold leading-[0.75] tracking-[-0.07em] text-[#1d6f96]">wander</motion.div>
        </footer>
      </main>
    </MotionConfig>
  );
};
