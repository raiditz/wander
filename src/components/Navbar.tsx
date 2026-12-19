import React from 'react';
import { Compass, Globe2, Search, ChevronRight } from 'lucide-react';
import type { ContinentMeta, CountryMeta, DestinationSummary, ViewLevel } from '../types/wander';

interface NavbarProps {
  viewLevel: ViewLevel;
  selectedContinent: ContinentMeta | null;
  selectedCountry: CountryMeta | null;
  selectedDestination: DestinationSummary | null;
  onGoHome: () => void;
  onEnterGlobe: () => void;
  onSelectContinent: (id: ContinentMeta['id']) => void;
  onBackToCountry: () => void;
  onOpenSearch: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewLevel,
  selectedContinent,
  selectedCountry,
  selectedDestination,
  onGoHome,
  onEnterGlobe,
  onSelectContinent,
  onBackToCountry,
  onOpenSearch,
  onScrollToSection,
}) => {
  const isHome = viewLevel === 'home';

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10 pointer-events-none">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Brand + Dynamic Geographical Breadcrumb */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 rounded-full glass-pill px-3 py-2 sm:px-4">
          <button
            onClick={onGoHome}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-400/15 border border-sky-300/30 text-sky-300 transition-transform duration-500 group-hover:rotate-45">
              <Compass className="h-4 w-4" />
            </span>
            <span className="font-sans text-sm font-semibold tracking-[0.26em] text-white uppercase">
              Wander
            </span>
          </button>

          {!isHome && (
            <nav
              aria-label="Geographical breadcrumb"
              className="hidden md:flex items-center gap-1.5 border-l border-sky-200/15 pl-3 text-xs text-slate-300"
            >
              <button
                onClick={onEnterGlobe}
                className={`rounded-full px-2.5 py-1 transition-colors hover:text-white ${
                  viewLevel === 'globe' ? 'bg-sky-400/20 text-sky-200 font-medium' : 'text-slate-400'
                }`}
              >
                Earth
              </button>

              {selectedContinent && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  <button
                    onClick={() => onSelectContinent(selectedContinent.id)}
                    className={`rounded-full px-2.5 py-1 transition-colors hover:text-white ${
                      viewLevel === 'continent'
                        ? 'bg-sky-400/20 text-sky-200 font-medium'
                        : 'text-slate-300'
                    }`}
                  >
                    {selectedContinent.name}
                  </button>
                </>
              )}

              {selectedCountry && (viewLevel === 'country' || viewLevel === 'destination') && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  <button
                    onClick={onBackToCountry}
                    className={`rounded-full px-2.5 py-1 transition-colors hover:text-white ${
                      viewLevel === 'country'
                        ? 'bg-sky-400/20 text-sky-200 font-medium'
                        : 'text-slate-300'
                    }`}
                  >
                    {selectedCountry.name}
                  </button>
                </>
              )}

              {selectedDestination && viewLevel === 'destination' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                  <span className="rounded-full bg-sky-400/20 px-2.5 py-1 font-medium text-sky-200 max-w-[180px] truncate">
                    {selectedDestination.name}
                  </span>
                </>
              )}
            </nav>
          )}
        </div>

        {/* Center Navigation Links (Homepage only) */}
        {isHome && (
          <nav className="pointer-events-auto hidden lg:flex items-center gap-1 rounded-full glass-pill px-2 py-1.5 text-xs font-medium text-slate-300">
            <button
              onClick={() => onScrollToSection('featured-horizons')}
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-white/5 hover:text-white"
            >
              Horizons
            </button>
            <button
              onClick={() => onScrollToSection('natural-wonders')}
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-white/5 hover:text-white"
            >
              Wonders
            </button>
            <button
              onClick={() => onScrollToSection('continents-showcase')}
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-white/5 hover:text-white"
            >
              Continents
            </button>
          </nav>
        )}

        {/* Right Actions: Search + Explore Globe */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-full glass-pill px-3.5 py-2 text-xs font-medium text-slate-200 transition-all hover:border-sky-300/40 hover:text-white"
            aria-label="Search destinations"
          >
            <Search className="h-3.5 w-3.5 text-sky-300" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              /
            </kbd>
          </button>

          {viewLevel !== 'globe' && (
            <button
              onClick={onEnterGlobe}
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.4)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_34px_rgba(56,189,248,0.65)]"
            >
              <Globe2 className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-12" />
              <span>{isHome ? 'Explore the Globe' : '3D Globe'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
