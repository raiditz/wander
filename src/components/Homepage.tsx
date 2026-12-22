import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, animate, motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from 'framer-motion';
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
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, 100, { duration: 2.6, ease: 'easeInOut', onUpdate: setN, onComplete: onDone });
    return () => c.stop();
  }, [onDone]);
  const level = 270 - n * 2.5;
  const text = <text x="500" y="230" textAnchor="middle" fontSize="270" fontWeight="800" textLength="940" lengthAdjust="spacingAndGlyphs">wander</text>;
  return (
    <motion.div exit={{ y: '-100%' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.18, 1] }} className="fixed inset-0 z-[200] flex items-center justify-center bg-[#041a2b]">
      <svg viewBox="0 0 1000 300" className="w-[88vw]" role="img" aria-label="Loading Wander">
        <clipPath id="word">{text}</clipPath>
        <g fill="none" stroke="#7cc4ff" strokeOpacity="0.45">{text}</g>
        <g clipPath="url(#word)">
          <motion.path d={`M-400 ${level} q100 -22 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 V320 H-400Z`} fill="#7cc4ff" animate={{ x: [0, 400] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }} />
        </g>
      </svg>
      <span className="absolute bottom-6 right-8 text-7xl font-bold tabular-nums text-[#dbeefe]">{String(Math.round(n)).padStart(3, '0')}%</span>
    </motion.div>
  );
};

const SERIF = "[font-family:'Playfair_Display',Georgia,serif]";

/* Huge editorial words drifting at different depths behind each chapter */
const Depth: React.FC<{ word: string }> = ({ word }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(p, [0, 1], ['25%', '-35%']);
  const y = useTransform(p, [0, 1], [260, -260]);
  const s = useTransform(p, [0, 0.5, 1], [0.7, 1.1, 1.4]);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.span style={{ x, scale: s }} className={`${SERIF} absolute top-[12%] whitespace-nowrap text-[26vw] italic leading-none text-[#7cc4ff]/15`}>{word}</motion.span>
      <motion.span style={{ y }} className="absolute bottom-[8%] left-[8%] h-40 w-40 rounded-full border border-[#7cc4ff]/30" />
      <motion.span style={{ y: x }} className="absolute right-0 top-1/2 h-px w-[60vw] bg-[#7cc4ff]/30" />
    </div>
  );
};

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => (
  <section data-globe="0,0.04,0.34" className="relative flex h-screen flex-col justify-end overflow-hidden px-6 pb-10 sm:px-14">
    <motion.h1 aria-label="Wander" className="absolute inset-x-0 top-[24vh] flex justify-center text-[31vw] font-bold leading-[0.8] tracking-[-0.07em] text-[#dbeefe]">
      {'wander'.split('').map((c, i) => (
        <motion.span key={i} aria-hidden initial={{ y: '70%', opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={{ duration: 1.3, delay: i * 0.07, ease: EASE }}>{c}</motion.span>
      ))}
    </motion.h1>
    <div className="relative z-20 flex flex-wrap items-end justify-between gap-4 [text-shadow:0_2px_20px_#041a2b]">
      <p className="text-3xl font-bold leading-tight sm:text-4xl">Places you’ll remember.<br /><span className="text-[#7cc4ff]">Routes you’ll understand.</span></p>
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
    <section data-globe="0.36,0,0.26" className="relative px-6 py-[30vh] sm:px-14">
      <Depth word="wonder" />
      <p ref={ref} className="[font-family:'Playfair_Display',Georgia,serif] relative z-20 max-w-3xl text-[clamp(2rem,4.6vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.035em]">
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
    <div className="overflow-hidden border-y border-white/15 py-6 text-[#7cc4ff]" aria-hidden>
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
        <section key={id} data-globe={`${left ? 0.34 : -0.34},0.02,0.37`} data-face={`${d.coords.lat},${d.coords.lng}`} className={`relative flex min-h-[130vh] items-center px-6 sm:px-14 ${left ? '' : 'justify-end'}`}>
          <Depth word={d.name.split(' ')[0]} />
          <motion.div initial={{ opacity: 0, y: 90 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.6 }} transition={{ duration: 0.9, ease: EASE }} className="relative z-20 max-w-md [text-shadow:0_2px_20px_#041a2b]">
            <h2 className={`${SERIF} text-6xl font-bold leading-[0.95] tracking-[-0.02em] sm:text-8xl`}>{title}</h2>
            <p className="mt-6 text-2xl font-semibold text-[#7cc4ff]">{d.name}, {d.country}</p>
            <p className="mt-3 text-lg text-white/80">{text}</p>
            <button onClick={() => onOpen(d)} className={`${BTN} mt-8 bg-[#7cc4ff] text-[#062236] [text-shadow:none]`}>Open guide</button>
          </motion.div>
        </section>
      );
    })}
  </>
);

const Continents: React.FC<{ onEnter: (id: ContinentId) => void }> = ({ onEnter }) => (
  <section data-globe="-0.36,0,0.18" className="px-6 py-[20vh] sm:px-14">
    <h2 className="relative z-20 mb-12 text-2xl font-semibold">Pick a continent</h2>
    {CONTINENTS.map((c) => (
      <motion.button key={c.id} onClick={() => onEnter(c.id)} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}
        className="group relative z-20 block w-full overflow-hidden border-t border-white/20 py-6 text-left">
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-[#1b6fb0] transition-transform duration-500 group-hover:scale-y-100 group-focus-visible:scale-y-100" />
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
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&display=swap');`}</style>
      <main data-nav-dark className="relative overflow-x-clip bg-[linear-gradient(180deg,#041a2b_0%,#062a42_25%,#0a3d6e_50%,#082f5e_72%,#041a2b_100%)] text-white">
        <AnimatePresence>{!ready && <Preloader onDone={finish} />}</AnimatePresence>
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
              <button onClick={() => onEnterGlobe()} className={`${BTN} bg-[#7cc4ff] text-[#062236]`}>Explore the globe</button>
              <button onClick={() => onOpenSearch()} className={`${BTN} border border-white/40 bg-[#041a2b]/60`}>Search places</button>
            </div>
          </div>
          <motion.div initial={{ y: '60%' }} whileInView={{ y: '8%' }} transition={{ duration: 1.4, ease: EASE }} className="text-[31vw] font-bold leading-[0.8] tracking-[-0.07em] text-[#dbeefe]">wander</motion.div>
        </footer>
      </main>
    </MotionConfig>
  );
};
