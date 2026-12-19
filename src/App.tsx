import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Homepage } from './components/Homepage';
import { GlobeView } from './components/GlobeView';
import { ContinentMapView } from './components/ContinentMapView';
import { CountryMapView } from './components/CountryMapView';
import { DestinationPreviewModal } from './components/DestinationPreviewModal';
import { DestinationDetailView } from './components/DestinationDetailView';
import { SearchOverlay } from './components/SearchOverlay';
import { FEATURED_COUNTRIES, getContinentById } from './data/geography';
import { getDestinationBySlug } from './data/destinationsIndex';
import type {
  ContinentId,
  CountryMeta,
  DestinationSummary,
  ExplorationMode,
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
  const [route, setRoute] = useState<RouteState>(() =>
    parsePathname(window.location.pathname)
  );
  const [activeMode, setActiveMode] = useState<ExplorationMode>('all');
  const [globeFocusContinent, setGlobeFocusContinent] = useState<ContinentId | null>(null);
  const [globeFocusDestination, setGlobeFocusDestination] =
    useState<DestinationSummary | null>(null);
  const [previewDestination, setPreviewDestination] = useState<DestinationSummary | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSeed, setSearchSeed] = useState('');

  const navigate = useCallback((next: RouteState) => {
    setRoute(next);
    const nextPath = routeToPath(next);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(next, '', nextPath);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname(window.location.pathname));
      setPreviewDestination(null);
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
    setPreviewDestination(null);
    setGlobeFocusContinent(null);
    setGlobeFocusDestination(null);
    navigate({ viewLevel: 'home', continentId: null, country: null, destination: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterGlobe = (
    focusContinent?: ContinentId,
    focusDest?: DestinationSummary
  ) => {
    setPreviewDestination(null);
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
    setPreviewDestination(null);
    navigate({
      viewLevel: 'continent',
      continentId,
      country: null,
      destination: null,
    });
  };

  const handleSelectCountry = (country: CountryMeta) => {
    setPreviewDestination(null);
    navigate({
      viewLevel: 'country',
      continentId: country.continentId,
      country,
      destination: null,
    });
  };

  const handleExploreDestination = (dest: DestinationSummary) => {
    setPreviewDestination(null);
    const country = FEATURED_COUNTRIES[dest.countryId] ?? null;
    navigate({
      viewLevel: 'destination',
      continentId: dest.continentId,
      country,
      destination: dest,
    });
  };

  const handleLocateInCountry = (dest: DestinationSummary) => {
    const country = FEATURED_COUNTRIES[dest.countryId];
    if (country) {
      handleSelectCountry(country);
    } else {
      handleSelectContinent(dest.continentId);
    }
  };

  const handleScrollToSection = (sectionId: string) => {
    if (route.viewLevel !== 'home') {
      handleGoHome();
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectedContinentMeta = route.continentId
    ? getContinentById(route.continentId)
    : null;

  return (
    <div className="min-h-screen bg-[#040914] text-slate-50">
      <Navbar
        viewLevel={route.viewLevel}
        selectedContinent={selectedContinentMeta}
        selectedCountry={route.country}
        selectedDestination={route.destination}
        onGoHome={handleGoHome}
        onEnterGlobe={() => handleEnterGlobe()}
        onSelectContinent={handleSelectContinent}
        onBackToCountry={() => {
          if (route.country) {
            handleSelectCountry(route.country);
          } else if (route.continentId) {
            handleSelectContinent(route.continentId);
          }
        }}
        onOpenSearch={() => {
          setSearchSeed('');
          setSearchOpen(true);
        }}
        onScrollToSection={handleScrollToSection}
      />

      <AnimatePresence mode="wait">
        {route.viewLevel === 'home' && (
          <Homepage
            key="view-home"
            onEnterGlobe={handleEnterGlobe}
            onOpenSearch={(q = '') => {
              setSearchSeed(q);
              setSearchOpen(true);
            }}
            onPreviewDestination={(dest) => setPreviewDestination(dest)}
          />
        )}

        {route.viewLevel === 'globe' && (
          <GlobeView
            key="view-globe"
            activeMode={activeMode}
            onChangeMode={setActiveMode}
            focusContinent={globeFocusContinent}
            focusDestination={globeFocusDestination}
            onSelectContinent={handleSelectContinent}
            onSelectDestination={(dest) => setPreviewDestination(dest)}
            onBackHome={handleGoHome}
          />
        )}

        {route.viewLevel === 'continent' && route.continentId && (
          <ContinentMapView
            key={`view-continent-${route.continentId}`}
            continentId={route.continentId}
            onSelectCountry={handleSelectCountry}
            onSelectDestination={(dest) => setPreviewDestination(dest)}
            onBackToGlobe={() => handleEnterGlobe(route.continentId ?? undefined)}
          />
        )}

        {route.viewLevel === 'country' && route.country && (
          <CountryMapView
            key={`view-country-${route.country.id}`}
            country={route.country}
            onSelectDestination={(dest) => setPreviewDestination(dest)}
            onBackToContinent={() => handleSelectContinent(route.country!.continentId)}
            onBackToGlobe={() => handleEnterGlobe(route.country!.continentId)}
          />
        )}

        {route.viewLevel === 'destination' && route.destination && (
          <DestinationDetailView
            key={`view-destination-${route.destination.slug}`}
            destination={route.destination}
            onBackToMap={() => handleLocateInCountry(route.destination!)}
            onEnterGlobeAtDestination={(dest) =>
              handleEnterGlobe(dest.continentId, dest)
            }
            onSelectRelatedDestination={(dest) => handleExploreDestination(dest)}
          />
        )}
      </AnimatePresence>

      {/* Destination Preview Modal (Consistent Discovery Entry) */}
      <DestinationPreviewModal
        destination={previewDestination}
        onClose={() => setPreviewDestination(null)}
        onExploreDestination={handleExploreDestination}
        onLocateInCountry={handleLocateInCountry}
      />

      {/* Global Search Overlay */}
      <SearchOverlay
        isOpen={searchOpen}
        initialQuery={searchSeed}
        onClose={() => setSearchOpen(false)}
        onSelectDestination={(dest) => setPreviewDestination(dest)}
        onSelectContinent={(cid) => handleEnterGlobe(cid)}
      />
    </div>
  );
}

export default App;
