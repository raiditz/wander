import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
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

const NavLink: React.FC<{ onClick: () => void; children: React.ReactNode; current?: boolean }> = ({
  onClick,
  children,
  current,
}) => (
  <button
    onClick={onClick}
    className={`group relative py-1 text-[15px] font-medium transition-opacity ${
      current ? 'opacity-100' : 'opacity-70 hover:opacity-100'
    }`}
  >
    {children}
    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
  </button>
);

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
  const isGlobe = viewLevel === 'globe';
  const headerRef = useRef<HTMLElement>(null);
  const [zones, setZones] = useState({ l: false, c: false, r: false });

  // On the home page the bar sits over both white and dark sections (the Earth porthole,
  // the closing block). Look at what is directly underneath and switch the text colour.
  useEffect(() => {
    if (!isHome) {
      setZones({ l: false, c: false, r: false });
      return;
    }
    let frame = 0;
    const check = () => {
      frame = 0;
      const probe = (x: number) => {
        const stack = document.elementsFromPoint(x, 34);
        const hit = stack.find((el) => !headerRef.current?.contains(el));
        return Boolean(hit?.closest('[data-nav-dark]'));
      };
      const w = window.innerWidth;
      const next = { l: probe(Math.min(90, w / 3)), c: probe(w / 2), r: probe(w - 150) };
      setZones((prev) => (prev.l === next.l && prev.c === next.c && prev.r === next.r ? prev : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isHome]);

  const dark = isGlobe || zones.r;
  const textClass = isGlobe || zones.l ? 'text-white' : 'text-ink';
  const centerClass = isGlobe || zones.c ? 'text-white' : 'text-ink';
  const barClass = !isHome && !isGlobe ? 'glass-light' : '';

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[background,backdrop-filter] duration-300 ${barClass}`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className={`flex min-w-0 items-center gap-6 transition-colors duration-300 ${textClass}`}>
          <button onClick={onGoHome} className="text-[26px] font-bold leading-none tracking-[-0.05em]" aria-label="Wander home">
            wander
          </button>

          {!isHome && (
            <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-sm md:flex">
              <NavLink onClick={onEnterGlobe} current={isGlobe}>
                Earth
              </NavLink>
              {selectedContinent && (
                <>
                  <span className="opacity-40">/</span>
                  <NavLink onClick={() => onSelectContinent(selectedContinent.id)} current={viewLevel === 'continent'}>
                    {selectedContinent.name}
                  </NavLink>
                </>
              )}
              {selectedCountry && (viewLevel === 'country' || viewLevel === 'destination') && (
                <>
                  <span className="opacity-40">/</span>
                  <NavLink onClick={onBackToCountry} current={viewLevel === 'country'}>
                    {selectedCountry.name}
                  </NavLink>
                </>
              )}
              {selectedDestination && viewLevel === 'destination' && (
                <>
                  <span className="opacity-40">/</span>
                  <span className="max-w-[200px] truncate text-[15px] font-medium">{selectedDestination.name}</span>
                </>
              )}
            </nav>
          )}
        </div>

        {isHome && (
          <nav className={`hidden items-center gap-8 transition-colors duration-300 lg:flex ${centerClass}`}>
            <NavLink onClick={() => onScrollToSection('browse')}>Browse</NavLink>
            <NavLink onClick={() => onScrollToSection('journey')}>Wonders</NavLink>
            <NavLink onClick={() => onScrollToSection('continents')}>Continents</NavLink>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSearch}
            aria-label="Search places"
            className={`flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition ${
              dark ? 'glass-dark text-white hover:bg-white/15' : 'glass-light text-ink hover:border-ink/30'
            }`}
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded bg-black/5 px-1.5 py-0.5 text-[11px] text-slate md:inline">/</kbd>
          </button>
          {!isGlobe && (
            <button
              onClick={onEnterGlobe}
              className="h-11 rounded-full bg-cobalt px-5 text-sm font-semibold text-white transition hover:bg-[#1640d6]"
            >
              Open the globe
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
