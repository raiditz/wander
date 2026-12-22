import { COUNTRIES } from './Showcase';
import { PLACES } from '../data/places';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Compass, Globe2, Search, X } from 'lucide-react';
import { searchDestinations } from '../data/destinationsIndex';
import { CONTINENTS, EXPLORATION_MODES } from '../data/geography';
import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';
import { sized } from '../utils/images';
import { ProgressiveImage } from './ProgressiveImage';

interface SearchOverlayProps {
  onSelectPlace: (country: string, place: string) => void;
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectDestination: (destination: DestinationSummary) => void;
  onSelectContinent: (continentId: ContinentId) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  onSelectPlace,
  isOpen,
  initialQuery = '',
  onClose,
  onSelectDestination,
  onSelectContinent,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [mode, setMode] = useState<ExplorationMode>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setQuery(initialQuery), [initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 90);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const continents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CONTINENTS.filter((c) => c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q));
  }, [query]);

  const results = useMemo(() => {
    const matched = searchDestinations(query);
    return mode === 'all' ? matched : matched.filter((d) => d.categories.includes(mode));
  }, [query, mode]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[150] flex items-start justify-center bg-ink/40 px-4 pt-16 backdrop-blur-md sm:pt-24"
          onClick={onClose}
          role="dialog"
          aria-label="Search places"
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center gap-3 border-b border-mist px-5 py-4 sm:px-6">
              <Search className="h-5 w-5 shrink-0 text-slate" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a place, country, continent or kind of landscape"
                className="w-full bg-transparent text-lg placeholder:text-slate/60 focus:outline-none"
              />
              {query && (
                <button onClick={() => setQuery('')} className="rounded-full p-1.5 text-slate hover:bg-fog" aria-label="Clear">
                  <X className="h-4 w-4" />
                </button>
              )}
              <button onClick={onClose} className="rounded-full border border-mist px-3 py-1 text-xs text-slate hover:border-ink hover:text-ink">
                Esc
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-mist px-5 py-3 no-scrollbar">
              {EXPLORATION_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    mode === m.id ? 'bg-ink text-white' : 'bg-fog text-slate hover:text-ink'
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>

            <div className="max-h-[56vh] space-y-5 overflow-y-auto p-4 sm:p-5">
              {query.trim().length > 1 && COUNTRIES.filter((c) => c.name.common.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8).map((c) => (
                <button key={c.cca3} onClick={() => onSelectPlace(c.name.common, '')} className="!mt-1 block w-full rounded-xl px-3 py-2 text-left hover:bg-[#e3f0fb]"><b>{c.flag} {c.name.common}</b> <span className="opacity-60">Country page</span></button>
              ))}
              {query.trim().length > 1 && Object.entries(PLACES).flatMap(([c, [, l]]) => l.map(([, n]) => [c, n])).filter(([c, n]) => `${n} ${c}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 15).map(([c, n]) => (
                <button key={c + n} onClick={() => onSelectPlace(c, n)} className="!mt-1 block w-full rounded-xl px-3 py-2 text-left hover:bg-[#e3f0fb]"><b>{n}</b> <span className="opacity-60">{c}</span></button>
              ))}
              {continents.length > 0 && (
                <div>
                  <p className="mb-2 px-1 text-sm font-semibold">Continents</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {continents.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          onSelectContinent(c.id);
                          onClose();
                        }}
                        className="flex items-center justify-between rounded-2xl bg-cobalt-soft px-4 py-3 text-left transition hover:bg-[#dbe6ff]"
                      >
                        <span className="flex items-center gap-3">
                          <Globe2 className="h-5 w-5 text-cobalt" />
                          <span>
                            <span className="block text-sm font-semibold">{c.name}</span>
                            <span className="line-clamp-1 block text-xs text-slate">{c.tagline}</span>
                          </span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-cobalt" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 px-1 text-sm font-semibold">
                  Places <span className="tnum text-slate">({results.length})</span>
                </p>
                {results.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-center">
                    <Compass className="mb-3 h-8 w-8 text-slate/50" />
                    <p className="text-sm font-medium">Nothing matches “{query}”</p>
                    <p className="mt-1 text-xs text-slate">Try Iceland, Machu Picchu, waterfalls or Alps.</p>
                  </div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {results.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => {
                          onSelectDestination(d);
                          onClose();
                        }}
                        className="group flex items-center gap-3.5 rounded-2xl p-2.5 text-left transition hover:bg-fog"
                      >
                        <ProgressiveImage
                          src={sized(d.heroImage, 500)}
                          fallbackSrc={d.thumbnailImage}
                          alt={d.name}
                          className="h-16 w-20 shrink-0 rounded-xl"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs text-slate">{d.country}</span>
                          <span className="block truncate text-sm font-semibold">{d.name}</span>
                          <span className="line-clamp-1 block text-xs text-slate">{d.shortIntro}</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate transition group-hover:text-cobalt" />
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
