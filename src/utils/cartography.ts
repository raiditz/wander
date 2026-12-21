import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldData from 'world-atlas/countries-110m.json';
import { geoBounds, geoCentroid, geoContains, geoEquirectangular, geoPath } from 'd3-geo';
import type { ContinentId } from '../types/wander';
import { getContinentForCountryId } from '../data/geography';

export interface CountryProperties {
  name: string;
}

export type CountryFeature = Feature<Geometry, CountryProperties> & {
  id?: string | number;
};

let cachedCountries: CountryFeature[] | null = null;

export function getWorldCountryFeatures(): CountryFeature[] {
  if (cachedCountries) return cachedCountries;
  const topology = worldData as unknown as Topology<{
    countries: GeometryCollection<CountryProperties>;
  }>;
  const fc = feature(topology, topology.objects.countries) as FeatureCollection<
    Geometry,
    CountryProperties
  >;
  cachedCountries = fc.features as CountryFeature[];
  return cachedCountries;
}

export function getCountryFeaturesForContinent(continentId: ContinentId): CountryFeature[] {
  return getWorldCountryFeatures().filter((f) => {
    const id = f.id != null ? String(f.id) : '';
    return getContinentForCountryId(id) === continentId;
  });
}

export function getCountryFeatureById(countryId: string): CountryFeature | undefined {
  return getWorldCountryFeatures().find((f) => String(f.id) === String(countryId));
}

/**
 * Convert geographic latitude & longitude (degrees) to Three.js SphereGeometry coordinates.
 * Matches standard Three.js SphereGeometry UV mapping:
 *  u = (lng + 180) / 360
 *  phi = (90 - lat) * PI / 180
 *  theta = (lng + 180) * PI / 180
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius = 1
): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

/**
 * Inverse of latLngToVector3 for a point on (or direction from) the globe centre.
 */
export function vector3ToLatLng(x: number, y: number, z: number): { lat: number; lng: number } {
  const r = Math.sqrt(x * x + y * y + z * z) || 1;
  const lat = (Math.asin(y / r) * 180) / Math.PI;
  let lng = (Math.atan2(z, -x) * 180) / Math.PI - 180;
  if (lng < -180) lng += 360;
  if (lng > 180) lng -= 360;
  return { lat, lng };
}

/* ------------------------------------------------------------------ */
/* Country picking                                                      */
/* ------------------------------------------------------------------ */

interface IndexedCountry {
  feature: CountryFeature;
  id: string;
  name: string;
  west: number;
  south: number;
  east: number;
  north: number;
  area: number;
}

let countryIndex: IndexedCountry[] | null = null;

function getCountryIndex(): IndexedCountry[] {
  if (countryIndex) return countryIndex;
  countryIndex = getWorldCountryFeatures().map((feature) => {
    const [[west, south], [east, north]] = geoBounds(feature);
    const spanLng = west <= east ? east - west : 360 - west + east;
    return {
      feature,
      id: feature.id != null ? String(feature.id) : '',
      name: feature.properties?.name ?? 'Unknown',
      west,
      south,
      east,
      north,
      area: spanLng * (north - south),
    };
  });
  // Test small countries first so enclaves (Lesotho, Vatican...) win over their hosts
  countryIndex.sort((a, b) => a.area - b.area);
  return countryIndex;
}

export interface PickedCountry {
  id: string;
  name: string;
  feature: CountryFeature;
}

export function pickCountry(lat: number, lng: number): PickedCountry | null {
  const list = getCountryIndex();
  for (const c of list) {
    if (lat < c.south || lat > c.north) continue;
    const inLng = c.west <= c.east ? lng >= c.west && lng <= c.east : lng >= c.west || lng <= c.east;
    if (!inLng) continue;
    if (geoContains(c.feature, [lng, lat])) {
      return { id: c.id, name: c.name, feature: c.feature };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Overlay canvases painted onto the 3D Earth                           */
/* ------------------------------------------------------------------ */

/** Hairline country borders (white, premultiplied when uploaded to the GPU). */
export function createBordersCanvas(width = 4096, height = 2048): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);

  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = Math.max(1, width / 3400);
  ctx.lineJoin = 'round';
  for (const f of getWorldCountryFeatures()) {
    if (String(f.id) === '010') continue; // skip Antarctica outline
    ctx.beginPath();
    path(f);
    ctx.stroke();
  }
  return canvas;
}

export interface HighlightPainter {
  canvas: HTMLCanvasElement;
  paint: (selectedIds: string[], hoverId: string | null, emphasiseSelection: boolean) => void;
}

/** A small canvas that is repainted when the hovered / selected region changes. */
export function createHighlightPainter(width = 2048, height = 1024): HighlightPainter {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);

  return {
    canvas,
    paint(selectedIds, hoverId, emphasiseSelection) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const path = geoPath(projection, ctx);
      const features = getWorldCountryFeatures();
      const selected = new Set(selectedIds);

      ctx.lineJoin = 'round';
      for (const f of features) {
        const id = String(f.id);
        if (!selected.has(id)) continue;
        ctx.beginPath();
        path(f);
        ctx.fillStyle = emphasiseSelection ? 'rgba(255,178,30,0.34)' : 'rgba(255,178,30,0.2)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,205,90,0.95)';
        ctx.lineWidth = emphasiseSelection ? 2.4 : 1.6;
        ctx.stroke();
      }

      if (hoverId && !(selected.size === 1 && selected.has(hoverId))) {
        const f = features.find((c) => String(c.id) === hoverId);
        if (f) {
          ctx.beginPath();
          path(f);
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,1)';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
    },
  };
}

/** Where to point the camera for a country, and roughly how close to get. */
export function getCountryFocus(feature: CountryFeature): { lat: number; lng: number; span: number } {
  const [lng, lat] = geoCentroid(feature);
  const [[west, south], [east, north]] = geoBounds(feature);
  const spanLng = west <= east ? east - west : 360 - west + east;
  return { lat, lng, span: Math.min(70, Math.max(spanLng * Math.cos((lat * Math.PI) / 180), north - south)) };
}

/* ------------------------------------------------------------------ */
/* Shared framing helpers for the 2D maps and presentation map slides   */
/* ------------------------------------------------------------------ */

type Box = [[number, number], [number, number]];

/** Clean continental bounding boxes [[minLng, minLat], [maxLng, maxLat]] */
export const CONTINENT_BOUNDS: Record<ContinentId, Box> = {
  europe: [[-26, 34], [34, 71]],
  asia: [[26, 2], [146, 55]],
  'north-america': [[-165, 14], [-52, 72]],
  'south-america': [[-84, -56], [-34, 13]],
  africa: [[-20, -36], [52, 38]],
  oceania: [[110, -48], [180, -8]],
};

/** Custom zoom boxes for wide / archipelagic countries (USA, Fiji, Chile) */
export const COUNTRY_BOUNDS_OVERRIDE: Record<string, Box> = {
  '840': [[-126, 24], [-66, 50]],
  '242': [[176.2, -19.5], [180, -15.5]],
  '152': [[-76, -55], [-66, -18]],
};

export function boxToGeometry(box: Box) {
  const [[minLng, minLat], [maxLng, maxLat]] = box;
  return {
    type: 'LineString' as const,
    coordinates: [
      [minLng, minLat],
      [maxLng, minLat],
      [maxLng, maxLat],
      [minLng, maxLat],
      [minLng, minLat],
    ],
  };
}

/** Geometry a country map should be fitted to (box override, else the country shape). */
export function getCountryFitTarget(countryId: string) {
  const override = COUNTRY_BOUNDS_OVERRIDE[countryId];
  if (override) return boxToGeometry(override);
  return getCountryFeatureById(countryId);
}
