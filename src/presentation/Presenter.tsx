import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Grid2x2, Maximize2, Minimize2, Pause, Play, X } from 'lucide-react';
import './deck.css';

export type SlideTheme = 'light' | 'fog' | 'ink' | 'image';

export interface SlideDef {
  id: string;
  title: string;
  theme: SlideTheme;
  /** Optional image for the overview grid */
  thumb?: string;
  render: () => React.ReactNode;
}

interface PresenterProps {
  slides: SlideDef[];
  deckTitle: string;
  loading?: boolean;
  onClose: () => void;
  closeLabel?: string;
}

const WIPE = [0.76, 0, 0.18, 1] as const;

const variants = {
  enter: (dir: number) => ({
    clipPath: dir >= 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
    zIndex: 2,
  }),
  center: {
    clipPath: 'inset(0 0 0 0%)',
    x: 0,
    zIndex: 2,
    transition: { duration: 0.9, ease: WIPE },
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? '-14%' : '14%',
    zIndex: 1,
    transition: { duration: 0.9, ease: WIPE },
  }),
};

export const Presenter: React.FC<PresenterProps> = ({ slides, deckTitle, loading, onClose, closeLabel = 'Close' }) => {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [overview, setOverview] = useState(false);
  const [auto, setAuto] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [usedKeys, setUsedKeys] = useState(false);
  const lock = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const count = slides.length;
  const safeIndex = Math.min(index, count - 1);
  const slide = slides[safeIndex];

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(count - 1, to));
      if (next === safeIndex) return;
      const now = performance.now();
      if (now - lock.current < 650) return; // let the wipe finish
      lock.current = now;
      setDir(next > safeIndex ? 1 : -1);
      setIndex(next);
      setUsedKeys(true);
    },
    [count, safeIndex]
  );

  const next = useCallback(() => go(safeIndex + 1), [go, safeIndex]);
  const prev = useCallback(() => go(safeIndex - 1), [go, safeIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          next();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          prev();
          break;
        case 'Home':
          go(0);
          break;
        case 'End':
          go(count - 1);
          break;
        case 'Escape':
          if (overview) setOverview(false);
          else onClose();
          break;
        case 'g':
        case 'G':
          setOverview((o) => !o);
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 'p':
        case 'P':
          setAuto((a) => !a);
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, prev, go, count, overview, onClose]);

  // Autoplay
  useEffect(() => {
    if (!auto) return;
    if (safeIndex >= count - 1) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(next, 8500);
    return () => window.clearTimeout(t);
  }, [auto, safeIndex, count, next]);

  // Lock page scroll behind the deck
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  }

  const theme = slide?.theme ?? 'light';
  const chromeTheme = theme === 'ink' || theme === 'image' ? 'dark' : 'light';
  const progress = count > 1 ? (safeIndex + 1) / count : 1;
  const pad = useMemo(() => String(count).padStart(2, '0'), [count]);

  if (!slide) return null;

  return (
    <motion.div
      className="deck"
      data-theme={chromeTheme}
      role="dialog"
      aria-label={`${deckTitle} presentation`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          if (dx < 0) next();
          else prev();
        }
      }}
    >
      {/* Slides */}
      <div className="absolute inset-0">
        <AnimatePresence initial={false} custom={dir} mode="sync">
          <motion.section
            key={slide.id}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className={`slide slide--${theme}`}
            aria-label={slide.title}
          >
            {slide.render()}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* Top progress line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px]" style={{ background: 'var(--cline)' }}>
        <motion.div
          className="h-full"
          style={{ background: 'var(--color-cobalt)', transformOrigin: '0 50%' }}
          animate={{ scaleX: progress }}
          transition={{ duration: 0.9, ease: WIPE }}
        />
      </div>

      {/* Top bar */}
      <div className="deck-fade-t pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-4 pb-3 pt-4 sm:px-7 sm:pb-0 sm:pt-6" style={{ color: 'var(--cfg)' }}>
        <div className="pointer-events-auto flex min-w-0 items-center gap-3">
          <span className="text-[15px] font-bold tracking-tight">wander</span>
          <span className="h-4 w-px" style={{ background: 'var(--cline)' }} />
          <span className="hidden max-w-[40vw] truncate text-[13px] sm:inline" style={{ color: 'var(--cmuted)' }}>
            {deckTitle}
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={slide.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="hidden truncate text-[13px] font-medium md:inline"
            >
              {slide.title}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button className="deck-btn" onClick={() => setOverview(true)} aria-label="Show all slides" title="All slides (G)">
            <Grid2x2 className="h-4 w-4" />
            <span className="hidden md:inline">All slides</span>
          </button>
          <button
            className="deck-btn hidden sm:inline-flex"
            onClick={() => setAuto((a) => !a)}
            aria-label={auto ? 'Pause autoplay' : 'Autoplay'}
            title="Autoplay (P)"
          >
            {auto ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            className="deck-btn hidden sm:inline-flex"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            title="Fullscreen (F)"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button className="deck-btn deck-btn--solid" onClick={onClose} aria-label={closeLabel}>
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">{closeLabel}</span>
          </button>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="deck-fade-b pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 px-4 pb-4 pt-6 sm:px-7 sm:pb-6 sm:pt-0" style={{ color: 'var(--cfg)' }}>
        <div className="pointer-events-auto tnum flex items-baseline gap-2 text-[13px]">
          <span className="text-lg font-semibold">{String(safeIndex + 1).padStart(2, '0')}</span>
          <span style={{ color: 'var(--cmuted)' }}>/ {pad}</span>
          {loading && <span className="ml-3 animate-pulse text-xs" style={{ color: 'var(--cmuted)' }}>Loading the rest…</span>}
        </div>

        <div className="pointer-events-auto hidden items-center gap-1.5 md:flex" role="tablist" aria-label="Slides">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => go(i)}
              role="tab"
              aria-selected={i === safeIndex}
              aria-label={`Go to slide ${i + 1}: ${s.title}`}
              className="group flex h-6 items-center"
            >
              <span
                className="block h-[3px] rounded-full transition-all duration-500"
                style={{
                  width: i === safeIndex ? 34 : 14,
                  background: i === safeIndex ? 'var(--cfg)' : 'var(--cline)',
                }}
              />
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <AnimatePresence>
            {!usedKeys && (
              <motion.span
                exit={{ opacity: 0 }}
                className="mr-2 hidden text-xs lg:inline"
                style={{ color: 'var(--cmuted)' }}
              >
                Use ← → keys, or swipe
              </motion.span>
            )}
          </AnimatePresence>
          <button className="deck-btn" onClick={prev} disabled={safeIndex === 0} aria-label="Previous slide">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button className="deck-btn deck-btn--solid" onClick={next} disabled={safeIndex === count - 1} aria-label="Next slide">
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Slide sorter / overview */}
      <AnimatePresence>
        {overview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-30 overflow-y-auto bg-[#f3f5f9] px-5 pb-16 pt-20 text-ink sm:px-10"
          >
            <div className="mx-auto max-w-6xl">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold tracking-tight">{deckTitle}</h2>
                <button
                  onClick={() => setOverview(false)}
                  className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-white"
                >
                  <X className="h-4 w-4" /> Back to slide
                </button>
              </div>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {slides.map((s, i) => (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.5 }}
                    onClick={() => {
                      setOverview(false);
                      go(i);
                    }}
                    className={`group text-left ${i === safeIndex ? 'ring-2 ring-cobalt ring-offset-4 ring-offset-[#f3f5f9]' : ''} rounded-2xl`}
                  >
                    <div
                      className={`relative aspect-video overflow-hidden rounded-2xl border border-mist ${
                        s.theme === 'ink' || s.theme === 'image' ? 'bg-ink' : s.theme === 'fog' ? 'bg-fog' : 'bg-white'
                      }`}
                    >
                      {s.thumb && (
                        <img
                          src={s.thumb}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                          onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
                        />
                      )}
                      <div
                        className={`absolute inset-0 flex items-end p-4 ${
                          s.thumb ? 'bg-gradient-to-t from-black/60 to-transparent' : ''
                        }`}
                      >
                        <span
                          className={`text-lg font-semibold leading-tight tracking-tight ${
                            s.thumb || s.theme === 'ink' || s.theme === 'image' ? 'text-white' : 'text-ink'
                          }`}
                        >
                          {s.title}
                        </span>
                      </div>
                    </div>
                    <div className="tnum mt-2 text-sm text-slate">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
