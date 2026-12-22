import { useCallback, useEffect, useRef, useState } from 'react';
import { geoCentroid } from 'd3-geo';
import { getCountryFeatureById } from './utils/cartography';
import { Navbar } from './components/Navbar';
import { Homepage } from './components/Homepage';
import { GlobeView } from './components/GlobeView';
import { SolarSystem } from './components/SolarSystem';
import { AnimatePresence, motion } from 'framer-motion';
import { PlaceStory } from './components/Explore';
import { ContinentShow, CountryShow } from './components/Showcase';
import { wipe } from './utils/wipe';
import { SearchOverlay } from './components/SearchOverlay';
import { FEATURED_COUNTRIES, getContinentById } from './data/geography';
import { getDestinationBySlug } from './data/destinationsIndex';
import type {
  ContinentId,
  CountryMeta,
  DestinationSummary,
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
  const [globeFocusContinent, setGlobeFocusContinent] = useState<ContinentId | null>(null);
  const [globeFocusDestination, setGlobeFocusDestination] = useState<DestinationSummary | null>(null);
  const [space, setSpace] = useState(false);
  const [fromSpace, setFromSpace] = useState(false);
  const [folio, setFolio] = useState<[string, string?] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSeed, setSearchSeed] = useState('');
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
      wipe('split', () => commit(next));
    },
    [commit]
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname));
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
    setGlobeFocusContinent(null);
    setGlobeFocusDestination(null);
    if (routeRef.current.viewLevel === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate({ viewLevel: 'home', continentId: null, country: null, destination: null });
  };

  const handleEnterGlobe = (focusContinent?: ContinentId, focusDest?: DestinationSummary) => {
    setGlobeFocusContinent(focusContinent ?? null);
    setGlobeFocusDestination(focusDest ?? null);
    navigate({
      viewLevel: 'globe',
      continentId: focusContinent ?? null,
      country: null,
      destination: null,
    });
  };

  const handleSelectContinent = (continentId: ContinentId) => {
    navigate({ viewLevel: 'continent', continentId, country: null, destination: null });
  };

  const handleSelectCountry = (country: CountryMeta) => {
    navigate({ viewLevel: 'country', continentId: country.continentId, country, destination: null });
  };

  /** Open the presentation for a destination (from anywhere). */
  const handleOpenDestination = (dest: DestinationSummary) => {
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
    <div className="min-h-screen bg-white text-ink">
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

      <>
        {underlying.viewLevel === 'home' && (
          <Homepage
            key="view-home"
            onEnterGlobe={(c, d) => wipe(c ? 'split' : 'circle', () => handleEnterGlobe(c, d))}
            onOpenSearch={(q = '') => {
              setSearchSeed(q);
              setSearchOpen(true);
            }}
            onPreviewDestination={(d) => wipe('bars', () => handleOpenDestination(d))}
          />
        )}

        {underlying.viewLevel === 'globe' && (
          <div className="relative h-screen bg-black">
            <AnimatePresence initial={false}>
              <motion.div key={space ? 'space' : 'earth'} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
                {space ? (
                  <SolarSystem onExit={() => { setFromSpace(true); setSpace(false); }} />
                ) : (
                  <GlobeView fromSpace={fromSpace} onSolar={() => setSpace(true)} focusContinent={globeFocusContinent} focusDestination={globeFocusDestination} onOpenRegionMap={handleOpenRegionMap} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {underlying.viewLevel === 'continent' && underlying.continentId && (
          <ContinentShow
            key={underlying.continentId}
            id={underlying.continentId}
            onPick={(c) => handleOpenRegionMap({ kind: 'country', countryId: c.ccn3, countryName: c.name.common, continentId: underlying.continentId } as any)}
            onBack={() => handleEnterGlobe(underlying.continentId ?? undefined)}
          />
        )}

        {underlying.viewLevel === 'country' && underlying.country && (
          <CountryShow key={underlying.country.id} id={underlying.country.id} name={underlying.country.name} onBack={() => handleSelectContinent(underlying.country!.continentId)} />
        )}
      </>

      {route.viewLevel === 'destination' && route.destination && (
        <PlaceStory name={route.destination.name} country={route.destination.country} dir={route.destination.slug} onBack={handleCloseDestination} />
      )}
      {folio && <CountryShow key={folio.join()} name={folio[0]} first={folio[1]} onBack={() => setFolio(null)} />}

      <SearchOverlay
        isOpen={searchOpen}
        onSelectPlace={(c, pl) => { setSearchOpen(false); wipe('circle', () => setFolio([c, pl])); }}
        initialQuery={searchSeed}
        onClose={() => setSearchOpen(false)}
        onSelectDestination={handleOpenDestination}
        onSelectContinent={(cid) => handleEnterGlobe(cid)}
      />

    </div>
  );
}

export default App;
