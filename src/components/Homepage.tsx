import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, animate, motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'framer-motion';
import Lenis from 'lenis';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';
import { CONTINENTS } from '../data/geography';
import type { ContinentId, DestinationSummary } from '../types/wander';
import { JourneyGlobe } from './JourneyGlobe';

interface HomepageProps {
  onEnterGlobe: (focusContinent?: ContinentId, focusDestination?: DestinationSummary) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onPreviewDestination: (destination: DestinationSummary) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const byId = (id: string) => DESTINATIONS_INDEX.find((d) => d.id === id) ?? DESTINATIONS_INDEX[0];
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

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => (
  <section data-globe="0,0.04,0.34" className="relative flex h-screen flex-col justify-end overflow-hidden px-6 pb-10 sm:px-14">
    <motion.h1 aria-label="Wander" className="absolute inset-x-0 top-[24vh] flex justify-center text-[31vw] font-bold leading-[0.8] tracking-[-0.07em] text-[#d8f6ec]">
      {'wander'.split('').map((c, i) => (
        <motion.span key={i} aria-hidden initial={{ y: '70%', opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={{ duration: 1.3, delay: i * 0.07, ease: EASE }}>{c}</motion.span>
      ))}
    </motion.h1>
    <div className="relative z-20 flex flex-wrap items-end justify-between gap-4 [text-shadow:0_2px_20px_#041a2b]">
      <p className="text-3xl font-bold leading-tight sm:text-4xl">Places you’ll remember.<br /><span className="text-[#8ee0b8]">Routes you’ll understand.</span></p>
      <p className="text-white/70">Scroll to set off</p>
    </div>
  </section>
);

const Word: React.FC<{ p: MotionValue<number>; i: number; n: number; children: string }> = ({ p, i, n, children }) => {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.12, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
};

const Statement: React.FC = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = 'A good trip starts long before the airport. It starts when one place catches your eye, and you keep scrolling to see what is around the corner.'.split(' ');
  return (
    <section data-globe="0.29,0,0.26" className="px-6 py-[30vh] sm:px-14">
      <p ref={ref} className="relative z-20 max-w-3xl text-[clamp(2rem,4.6vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.035em]">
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
    <div className="overflow-hidden border-y border-white/15 py-6 text-[#8ee0b8]" aria-hidden>
      <motion.div style={{ x }} className="flex w-max whitespace-pre text-4xl font-bold sm:text-6xl"><span>{text}</span><span>{text}</span></motion.div>
    </div>
  );
};

const STOPS = [
  ['santorini', 'Sail the blue', 'Whitewashed villages sit on the rim of a flooded volcano. Come for the evening light over the water.'],
  ['banff', 'Climb the green', 'Pine forest, glacier-fed lakes and long mountain roads. Every bend opens another valley.'],
  ['great-barrier-reef', 'Dive under', 'A living reef off north-east Australia, best met with a mask, a boat and a free day.'],
  ['kyoto', 'Slow down', 'Temple gardens, quiet lanes and old wooden houses. A city made for walking.'],
];

const Chapters: React.FC<{ onOpen: (d: DestinationSummary) => void }> = ({ onOpen }) => (
  <>
    {STOPS.map(([id, title, text], i) => {
      const d = byId(id);
      const left = i % 2 === 0;
      return (
        <section key={id} data-globe={`${left ? 0.24 : -0.24},0.02,0.37`} data-face={`${d.coords.lat},${d.coords.lng}`} className={`flex min-h-[130vh] items-center px-6 sm:px-14 ${left ? '' : 'justify-end'}`}>
          <motion.div initial={{ opacity: 0, y: 90 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.6 }} transition={{ duration: 0.9, ease: EASE }} className="relative z-20 max-w-md [text-shadow:0_2px_20px_#041a2b]">
            <h2 className="text-6xl font-bold leading-[0.95] tracking-[-0.05em] sm:text-8xl">{title}</h2>
            <p className="mt-6 text-2xl font-semibold text-[#8ee0b8]">{d.name}, {d.country}</p>
            <p className="mt-3 text-lg text-white/80">{text}</p>
            <button onClick={() => onOpen(d)} className={`${BTN} mt-8 bg-[#8ee0b8] text-[#062236] [text-shadow:none]`}>Open guide</button>
          </motion.div>
        </section>
      );
    })}
  </>
);

const Continents: React.FC<{ onEnter: (id: ContinentId) => void }> = ({ onEnter }) => (
  <section data-globe="0.3,0,0.2" className="px-6 py-[20vh] sm:px-14">
    <h2 className="relative z-20 mb-12 text-2xl font-semibold">Pick a continent</h2>
    {CONTINENTS.map((c) => (
      <motion.button key={c.id} onClick={() => onEnter(c.id)} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}
        className="group relative z-20 block w-full overflow-hidden border-t border-white/20 py-6 text-left">
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#1f7a5a] transition-transform duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100" />
        <span className="relative block text-[clamp(2.4rem,7vw,6.5rem)] font-bold leading-none tracking-[-0.045em] transition-all duration-500 group-hover:translate-x-6">{c.name}</span>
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
      <main data-nav-dark className="relative overflow-x-clip bg-[linear-gradient(180deg,#041a2b_0%,#062a42_25%,#07414a_50%,#0b4638_72%,#041a2b_100%)] text-white">
        {!ready && <Preloader onDone={finish} />}
        <JourneyGlobe />
        <Hero ready={ready} />
        <Statement />
        <Ribbon />
        <Chapters onOpen={onPreviewDestination} />
        <Continents onEnter={(id) => onEnterGlobe(id)} />
        <footer data-globe="0,0.1,0.29" className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-28 text-center">
          <div className="relative z-20 px-6">
            <h2 className="text-[clamp(3rem,8vw,7rem)] font-bold leading-none tracking-[-0.05em] [text-shadow:0_2px_24px_#041a2b]">Where to next?</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button onClick={() => onEnterGlobe()} className={`${BTN} bg-[#8ee0b8] text-[#062236]`}>Explore the globe</button>
              <button onClick={() => onOpenSearch()} className={`${BTN} border border-white/40 bg-[#041a2b]/60`}>Search places</button>
            </div>
          </div>
          <motion.div initial={{ y: '60%' }} whileInView={{ y: '8%' }} transition={{ duration: 1.4, ease: EASE }} className="text-[31vw] font-bold leading-[0.8] tracking-[-0.07em] text-[#d8f6ec]">wander</motion.div>
        </footer>
      </main>
    </MotionConfig>
  );
};
