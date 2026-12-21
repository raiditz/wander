import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoCentroid } from 'd3-geo';
import { getCountryFeatureById } from './utils/cartography';
import { Navbar } from './components/Navbar';
import { Homepage } from './components/Homepage';
import { GlobeView } from './components/GlobeView';
import { ContinentMapView } from './components/ContinentMapView';
import { CountryMapView } from './components/CountryMapView';
import { DestinationDeck } from './presentation/DestinationDeck';
import { RegionDeck } from './presentation/RegionDeck';
import { SearchOverlay } from './components/SearchOverlay';
import { FEATURED_COUNTRIES, getContinentById } from './data/geography';
import { getDestinationBySlug } from './data/destinationsIndex';
import type {
  ContinentId,
  CountryMeta,
  DestinationSummary,
  ExplorationMode,
  RegionRef,
  ViewLevel,
} from './types/wander';

interface RouteState {
  viewLevel: ViewLevel;
  continentId: ContinentId | null;
  country: CountryMeta | null;
  destination: DestinationSummary | null;
}

function parsePathname(pathname: string): RouteState {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'explore') {
    return { viewLevel: 'globe', continentId: null, country: null, destination: null };
  }
  if (parts[0] === 'continent' && parts[1]) {
    const c = getContinentById(parts[1] as ContinentId);
    return { viewLevel: 'continent', continentId: c.id, country: null, destination: null };
  }
  if (parts[0] === 'country' && parts[1]) {
    const country = Object.values(FEATURED_COUNTRIES).find(
      (c) => c.slug === parts[1] || c.id === parts[1]
    );
    if (country) {
      return {
        viewLevel: 'country',
        continentId: country.continentId,
        country,
        destination: null,
      };
    }
  }
  if (parts[0] === 'destination' && parts[1]) {
    const dest = getDestinationBySlug(parts[1]);
    if (dest) {
      const country = FEATURED_COUNTRIES[dest.countryId] ?? null;
      return {
        viewLevel: 'destination',
        continentId: dest.continentId,
        country,
        destination: dest,
      };
    }
  }
  return { viewLevel: 'home', continentId: null, country: null, destination: null };
}

function routeToPath(state: RouteState): string {
  if (state.viewLevel === 'globe') return '/explore';
  if (state.viewLevel === 'continent' && state.continentId) {
    return `/continent/${state.continentId}`;
  }
  if (state.viewLevel === 'country' && state.country) {
    return `/country/${state.country.slug}`;
  }
  if (state.viewLevel === 'destination' && state.destination) {
    return `/destination/${state.destination.slug}`;
  }
  return '/';
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parsePathname(window.location.pathname));
  const [activeMode, setActiveMode] = useState<ExplorationMode>('all');
  const [globeFocusContinent, setGlobeFocusContinent] = useState<ContinentId | null>(null);
  const [globeFocusDestination, setGlobeFocusDestination] = useState<DestinationSummary | null>(null);
  const [regionDeck, setRegionDeck] = useState<RegionRef | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSeed, setSearchSeed] = useState('');
  const [curtain, setCurtain] = useState<'idle' | 'cover' | 'reveal'>('idle');
  const routeRef = useRef(route);
  routeRef.current = route;
  /** Where "Close" returns to when a destination deck was opened from elsewhere. */
  const returnTo = useRef<RouteState | null>(null);

  const commit = useCallback((next: RouteState) => {
    setRoute(next);
    const nextPath = routeToPath(next);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0 });
  }, []);

  /** Navigate, sweeping a curtain across the screen for page-level changes. */
  const navigate = useCallback(
    (next: RouteState, withCurtain = true) => {
      if (!withCurtain) {
        commit(next);
        return;
      }
      setCurtain('cover');
      window.setTimeout(() => {
        commit(next);
        setCurtain('reveal');
        window.setTimeout(() => setCurtain('idle'), 750);
      }, 620);
    },
    [commit]
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname));
      setRegionDeck(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // '/' keyboard shortcut opens global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !searchOpen) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const handleGoHome = () => {
    setRegionDeck(null);
    setGlobeFocusContinent(null);
    setGlobeFocusDestination(null);
    if (routeRef.current.viewLevel === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate({ viewLevel: 'home', continentId: null, country: null, destination: null });
  };

  const handleEnterGlobe = (focusContinent?: ContinentId, focusDest?: DestinationSummary, instant = false) => {
    setRegionDeck(null);
    setGlobeFocusContinent(focusContinent ?? null);
    setGlobeFocusDestination(focusDest ?? null);
    navigate({
      viewLevel: 'globe',
      continentId: focusContinent ?? null,
      country: null,
      destination: null,
    }, !instant);
  };

  const handleSelectContinent = (continentId: ContinentId) => {
    setRegionDeck(null);
    navigate({ viewLevel: 'continent', continentId, country: null, destination: null });
  };

  const handleSelectCountry = (country: CountryMeta) => {
    setRegionDeck(null);
    navigate({ viewLevel: 'country', continentId: country.continentId, country, destination: null });
  };

  /** Open the presentation for a destination (from anywhere). */
  const handleOpenDestination = (dest: DestinationSummary) => {
    setRegionDeck(null);
    setSearchOpen(false);
    const current = routeRef.current;
    if (current.viewLevel !== 'destination') returnTo.current = current;
    const country = FEATURED_COUNTRIES[dest.countryId] ?? null;
    navigate(
      { viewLevel: 'destination', continentId: dest.continentId, country, destination: dest },
      false
    );
  };

  const handleCloseDestination = () => {
    const back = returnTo.current;
    returnTo.current = null;
    if (back && back.viewLevel !== 'destination') {
      navigate(back, false);
      return;
    }
    const dest = routeRef.current.destination;
    if (dest) {
      const country = FEATURED_COUNTRIES[dest.countryId];
      if (country) handleSelectCountry(country);
      else handleSelectContinent(dest.continentId);
    } else {
      handleGoHome();
    }
  };

  const handleLocateInCountry = (dest: DestinationSummary) => {
    returnTo.current = null;
    const country = FEATURED_COUNTRIES[dest.countryId];
    if (country) handleSelectCountry(country);
    else handleSelectContinent(dest.continentId);
  };

  /** Country map for any country on the globe, curated or not. */
  const handleOpenRegionMap = (region: RegionRef) => {
    if (region.kind === 'continent' && region.continentId) {
      handleSelectContinent(region.continentId);
      return;
    }
    if (!region.countryId) return;
    const featured = FEATURED_COUNTRIES[region.countryId];
    if (featured) {
      handleSelectCountry(featured);
      return;
    }
    const feat = getCountryFeatureById(region.countryId);
    const [lng, lat] = feat ? geoCentroid(feat) : [0, 0];
    const continentId = region.continentId ?? 'europe';
    handleSelectCountry({
      id: region.countryId,
      slug: (region.countryName ?? 'region').toLowerCase().replace(/\s+/g, '-'),
      name: region.countryName ?? 'Region',
      continentId,
      center: { lat, lng },
      tagline: `A country in ${getContinentById(continentId).name}`,
      capital: 'Not yet curated',
      language: 'Not yet curated',
      currency: 'Not yet curated',
      bestSeason: 'Not yet curated',
    });
  };

  const handleScrollToSection = (sectionId: string) => {
    const go = () => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    if (route.viewLevel !== 'home') {
      handleGoHome();
      window.setTimeout(go, 1500);
    } else {
      go();
    }
  };

  const selectedContinentMeta = route.continentId ? getContinentById(route.continentId) : null;
  // The destination deck sits on top of whatever page it was opened from
  const underlying: RouteState =
    route.viewLevel === 'destination'
      ? returnTo.current ?? {
          viewLevel: route.country ? 'country' : 'continent',
          continentId: route.continentId,
          country: route.country,
          destination: null,
        }
      : route;

  return (
    <div className={`min-h-screen text-ink ${underlying.viewLevel === 'globe' ? 'bg-space' : 'bg-white'}`}>
      <Navbar
        viewLevel={underlying.viewLevel}
        selectedContinent={selectedContinentMeta}
        selectedCountry={route.country}
        selectedDestination={null}
        onGoHome={handleGoHome}
        onEnterGlobe={() => handleEnterGlobe()}
        onSelectContinent={handleSelectContinent}
        onBackToCountry={() => {
          if (route.country) handleSelectCountry(route.country);
          else if (route.continentId) handleSelectContinent(route.continentId);
        }}
        onOpenSearch={() => {
          setSearchSeed('');
          setSearchOpen(true);
        }}
        onScrollToSection={handleScrollToSection}
      />

      <AnimatePresence mode="wait">
        {underlying.viewLevel === 'home' && (
          <Homepage
            key="view-home"
            onEnterGlobe={handleEnterGlobe}
            onOpenSearch={(q = '') => {
              setSearchSeed(q);
              setSearchOpen(true);
            }}
            onPreviewDestination={handleOpenDestination}
          />
        )}

        {underlying.viewLevel === 'globe' && (
          <GlobeView
            key={`view-globe-${globeFocusContinent ?? ''}-${globeFocusDestination?.id ?? ''}`}
            activeMode={activeMode}
            onChangeMode={setActiveMode}
            focusContinent={globeFocusContinent}
            focusDestination={globeFocusDestination}
            onOpenDestination={handleOpenDestination}
            onPresentRegion={setRegionDeck}
            onOpenRegionMap={handleOpenRegionMap}
          />
        )}

        {underlying.viewLevel === 'continent' && underlying.continentId && (
          <ContinentMapView
            key={`view-continent-${underlying.continentId}`}
            continentId={underlying.continentId}
            onSelectCountry={handleSelectCountry}
            onSelectDestination={handleOpenDestination}
            onBackToGlobe={() => handleEnterGlobe(underlying.continentId ?? undefined)}
            onPresentRegion={setRegionDeck}
          />
        )}

        {underlying.viewLevel === 'country' && underlying.country && (
          <CountryMapView
            key={`view-country-${underlying.country.id}`}
            country={underlying.country}
            onSelectDestination={handleOpenDestination}
            onBackToContinent={() => handleSelectContinent(underlying.country!.continentId)}
            onBackToGlobe={() => handleEnterGlobe(underlying.country!.continentId)}
            onPresentRegion={setRegionDeck}
          />
        )}
      </AnimatePresence>

      {/* Presentations */}
      <AnimatePresence>
        {route.viewLevel === 'destination' && route.destination && (
          <DestinationDeck
            key={`deck-${route.destination.slug}`}
            destination={route.destination}
            onClose={handleCloseDestination}
            onOpenGlobe={(dest) => handleEnterGlobe(dest.continentId, dest)}
            onOpenCountryMap={handleLocateInCountry}
            onOpenDestination={handleOpenDestination}
          />
        )}
        {regionDeck && (
          <RegionDeck
            key={`region-${regionDeck.kind}-${regionDeck.countryId ?? regionDeck.continentId}`}
            region={regionDeck}
            onClose={() => setRegionDeck(null)}
            onOpenDestination={handleOpenDestination}
            onOpenGlobe={() => {
              setRegionDeck(null);
              if (routeRef.current.viewLevel !== 'globe') handleEnterGlobe(regionDeck.continentId ?? undefined);
            }}
          />
        )}
      </AnimatePresence>

      <SearchOverlay
        isOpen={searchOpen}
        initialQuery={searchSeed}
        onClose={() => setSearchOpen(false)}
        onSelectDestination={handleOpenDestination}
        onSelectContinent={(cid) => handleEnterGlobe(cid)}
      />

      {/* Page transition: three waves of water */}
      {['#12a594', '#0b6bcb', '#06233d'].map((color, i) => (
        <motion.div
          key={color}
          aria-hidden
          className="fixed inset-x-0 -top-[10vh] flex h-[120vh] items-center justify-center rounded-[50%/8vh] text-[clamp(2rem,6vw,5rem)] font-bold tracking-[-0.05em] text-white"
          style={{ background: color, zIndex: 180 + i, pointerEvents: curtain === 'idle' ? 'none' : 'auto' }}
          initial={false}
          animate={{ y: curtain === 'cover' ? '0%' : curtain === 'reveal' ? '-110%' : '110%' }}
          transition={{
            duration: curtain === 'idle' ? 0 : 0.5,
            delay: curtain === 'idle' ? 0 : (curtain === 'cover' ? i : 2 - i) * 0.06,
            ease: [0.76, 0, 0.18, 1],
          }}
        >
          {i === 2 && 'wander'}
        </motion.div>
      ))}
    </div>
  );
}

export default App;
