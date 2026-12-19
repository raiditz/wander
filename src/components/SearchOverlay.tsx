import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Search, X, ArrowUpRight, Compass, Globe2 } from 'lucide-react';
import { searchDestinations } from '../data/destinationsIndex';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { ProgressiveImage } from './ProgressiveImage';

interface SearchOverlayProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectDestination: (destination: DestinationSummary) => void;
  onSelectContinent: (continentId: ContinentId) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  onSelectDestination,
  onSelectContinent,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [modeFilter, setModeFilter] = useState<ExplorationMode>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 90);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const matchingContinents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CONTINENTS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  const results = useMemo(() => {
    const matched = searchDestinations(query);
    if (modeFilter === 'all') return matched;
    return matched.filter((d) => d.categories.includes(modeFilter));
  }, [query, modeFilter]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[#020612]/80 px-4 pt-16 sm:pt-24 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-3xl overflow-hidden rounded-3xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-sky-200/10 px-5 py-4 sm:px-6">
              <Search className="h-5 w-5 text-sky-400 shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search countries, mountains, waterfalls, landmarks, or continents..."
                className="w-full bg-transparent text-base text-white placeholder-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Clear query"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-400 hover:border-sky-300/40 hover:text-white"
              >
                ESC
              </button>
            </div>

            {/* Category Quick Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-sky-200/10 px-5 py-3 no-scrollbar">
              {EXPLORATION_MODES.map((m) => {
                const active = modeFilter === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setModeFilter(m.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                      active
                        ? 'bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {m.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Results List */}
            <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5 space-y-4">
              {matchingContinents.length > 0 && (
                <div className="space-y-2">
                  <p className="px-1 font-mono text-[11px] uppercase tracking-widest text-sky-300/70">
                    Continents
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {matchingContinents.map((continent) => (
                      <button
                        key={continent.id}
                        onClick={() => {
                          onSelectContinent(continent.id);
                          onClose();
                        }}
                        className="flex items-center justify-between rounded-2xl border border-sky-300/20 bg-sky-400/10 px-4 py-3 text-left transition-all hover:border-sky-300/50 hover:bg-sky-400/15"
                      >
                        <div className="flex items-center gap-3">
                          <Globe2 className="h-5 w-5 text-sky-300" />
                          <div>
                            <div className="text-sm font-semibold text-white">{continent.name}</div>
                            <div className="text-xs text-slate-300 line-clamp-1">
                              {continent.tagline}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-sky-300 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-sky-300/70">
                    Destinations ({results.length})
                  </p>
                </div>

                {results.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Compass className="mb-3 h-8 w-8 text-sky-400/40" />
                    <p className="text-sm font-medium text-slate-300">
                      No destinations match "{query}"
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try searching for Iceland, Machu Picchu, waterfalls, Alps, or Japan.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {results.map((dest) => (
                      <button
                        key={dest.id}
                        onClick={() => {
                          onSelectDestination(dest);
                          onClose();
                        }}
                        className="group flex items-center gap-3.5 rounded-2xl border border-white/5 bg-white/[0.03] p-2.5 text-left transition-all duration-300 hover:border-sky-300/35 hover:bg-sky-400/[0.08]"
                      >
                        <ProgressiveImage
                          src={dest.thumbnailImage}
                          alt={dest.name}
                          className="h-16 w-20 shrink-0 rounded-xl"
                          imgClassName="group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-sky-300">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{dest.country}</span>
                          </div>
                          <h4 className="truncate text-sm font-semibold text-white group-hover:text-sky-200">
                            {dest.name}
                          </h4>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                            {dest.shortIntro}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-300 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
