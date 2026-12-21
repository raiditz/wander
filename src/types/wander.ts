export type ContinentId =
  | 'europe'
  | 'asia'
  | 'north-america'
  | 'south-america'
  | 'africa'
  | 'oceania';

export type ExplorationMode =
  | 'all'
  | 'landmarks'
  | 'mountains'
  | 'hiking'
  | 'waterfalls'
  | 'rivers'
  | 'beaches'
  | 'historical';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ContinentMeta {
  id: ContinentId;
  name: string;
  tagline: string;
  center: Coordinates;
  mapScale: number;
  description: string;
  heroImage: string;
  countryIds: string[]; // Numeric ISO 3166-1 IDs matching world-atlas
}

export interface CountryMeta {
  id: string; // Numeric ISO ID in world-atlas (e.g. "300" for Greece)
  slug: string;
  name: string;
  continentId: ContinentId;
  center: Coordinates;
  tagline: string;
  capital: string;
  language: string;
  currency: string;
  bestSeason: string;
}

/**
 * Lightweight summary loaded upfront for instant global search,
 * homepage cards, and 3D globe / 2D map marker rendering.
 */
export interface DestinationSummary {
  id: string;
  slug: string;
  name: string;
  country: string;
  countryId: string; // Numeric ISO ID matching world-atlas
  continentId: ContinentId;
  region: string;
  coords: Coordinates;
  elevation: string;
  categories: Exclude<ExplorationMode, 'all'>[];
  primaryCategory: Exclude<ExplorationMode, 'all'>;
  shortIntro: string;
  heroImage: string;
  thumbnailImage: string;
  quickFacts: {
    label: string;
    value: string;
  }[];
  featured?: boolean;
  wonder?: boolean;
}

export interface DestinationHighlight {
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

export interface DestinationItineraryDay {
  day: string;
  title: string;
  summary: string;
}

export interface MonthlyClimate {
  month: string;
  highC: number;
  lowC: number;
  rainDays: number;
}

/**
 * Full documentary-level destination module, code-split and lazy-loaded
 * per location so the platform scales seamlessly to hundreds of locations.
 */
export interface DestinationDetail extends DestinationSummary {
  subtitle: string;
  editorialQuote: string;
  geographicalOverview: {
    headline: string;
    paragraphs: string[];
    coordinatesLabel: string;
    biome: string;
    areaOrScale: string;
  };
  historyAndCulture: {
    headline: string;
    era: string;
    paragraphs: string[];
    image: string;
  };
  interestingFacts: string[];
  majorAttractions: DestinationHighlight[];
  bestTimeToVisit: {
    summary: string;
    peakMonths: string;
    shoulderMonths: string;
    quietMonths: string;
  };
  weatherAndClimate: {
    climateType: string;
    summary: string;
    monthly: MonthlyClimate[];
  };
  howToReach: {
    nearestHub: string;
    air: string;
    overland: string;
    localTransit: string;
  };
  suggestedItinerary: {
    duration: string;
    days: DestinationItineraryDay[];
  };
  travelTips: string[];
  gallery: {
    url: string;
    caption: string;
    aspect: 'wide' | 'tall' | 'square';
  }[];
}

export type ViewLevel = 'home' | 'globe' | 'continent' | 'country' | 'destination';

/**
 * A region picked on the globe or a map: either a whole continent or a single
 * country (curated or not). Drives the region panel and the region presentation.
 */
export interface RegionRef {
  kind: 'continent' | 'country';
  continentId: ContinentId | null;
  countryId?: string;
  countryName?: string;
}
