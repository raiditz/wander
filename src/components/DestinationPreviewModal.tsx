import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Globe2, MapPin, Mountain, X } from 'lucide-react';
import type { DestinationSummary } from '../types/wander';
import { ProgressiveImage } from './ProgressiveImage';

interface DestinationPreviewModalProps {
  destination: DestinationSummary | null;
  onClose: () => void;
  onExploreDestination: (destination: DestinationSummary) => void;
  onLocateInCountry: (destination: DestinationSummary) => void;
}

export const DestinationPreviewModal: React.FC<DestinationPreviewModalProps> = ({
  destination,
  onClose,
  onExploreDestination,
  onLocateInCountry,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && destination) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [destination, onClose]);

  return (
    <AnimatePresence>
      {destination && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#020612]/90 p-4 sm:p-6 lg:p-10 backdrop-blur-xl"
          onClick={onClose}
        >
          {/* Full-screen Cinematic Backdrop Reveal */}
          <motion.div
            initial={{ scale: 1.09, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.52 }}
            exit={{ scale: 1.04, opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <img
              src={destination.heroImage}
              alt={destination.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#040914] via-[#040914]/65 to-[#040914]/80" />
          </motion.div>

          {/* Main Floating Preview Stage */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[2rem] glass-panel lg:grid-cols-12"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full glass-pill text-slate-200 transition-colors hover:border-sky-300/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Visual Frame */}
            <div className="relative h-64 sm:h-80 lg:col-span-6 lg:h-[520px] overflow-hidden">
              <ProgressiveImage
                src={destination.heroImage}
                alt={destination.name}
                className="h-full w-full"
                imgClassName="animate-ken-burns"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060e1f] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#071124]/90" />

              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                <span className="rounded-full glass-pill px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-sky-200">
                  {destination.coords.lat.toFixed(3)}°, {destination.coords.lng.toFixed(3)}°
                </span>
                <span className="rounded-full glass-pill px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-slate-200">
                  {destination.elevation}
                </span>
              </div>
            </div>

            {/* Right Floating Information Panel */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sky-400"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>
                    {destination.country} · {destination.region}
                  </span>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16, duration: 0.5 }}
                  className="mt-2 font-display text-4xl font-medium leading-tight text-white sm:text-5xl"
                >
                  {destination.name}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22, duration: 0.5 }}
                  className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base"
                >
                  {destination.shortIntro}
                </motion.p>

                {/* Category Tags */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {destination.categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1 text-[11px] font-medium capitalize text-sky-200"
                    >
                      <Mountain className="h-3 w-3" />
                      {cat}
                    </span>
                  ))}
                </div>

                {/* Quick Geographical Facts */}
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {destination.quickFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {fact.label}
                      </span>
                      <span className="mt-1 block text-xs font-semibold text-white">
                        {fact.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  onClick={() => onExploreDestination(destination)}
                  className="group flex flex-1 items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_32px_rgba(56,189,248,0.45)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_45px_rgba(56,189,248,0.7)]"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Destination</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  onClick={() => {
                    onLocateInCountry(destination);
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 rounded-full border border-sky-300/25 bg-white/5 px-5 py-3.5 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-400/15 hover:text-white"
                >
                  <Globe2 className="h-4 w-4 text-sky-300" />
                  <span>Country Map</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
