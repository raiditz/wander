import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldData from 'world-atlas/countries-110m.json';
import { geoEquirectangular, geoPath } from 'd3-geo';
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
 * Generates a crisp, high-resolution equirectangular Earth texture canvas
 * directly from Natural Earth TopoJSON geometry — zero external texture dependencies,
 * mathematically aligned to Three.js SphereGeometry UVs and 2D d3-geo maps.
 */
export function createEarthTextureCanvas(
  highlightedContinent: ContinentId | null = null,
  width = 2048,
  height = 1024
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Deep ocean bathymetry gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#040b1a');
  oceanGrad.addColorStop(0.25, '#071734');
  oceanGrad.addColorStop(0.5, '#0a214a');
  oceanGrad.addColorStop(0.75, '#071734');
  oceanGrad.addColorStop(1, '#040b1a');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle bathymetric radial depth glow near mid-latitudes
  const radial = ctx.createRadialGradient(
    width * 0.52,
    height * 0.52,
    height * 0.05,
    width * 0.52,
    height * 0.52,
    width * 0.55
  );
  radial.addColorStop(0, 'rgba(29, 85, 153, 0.22)');
  radial.addColorStop(1, 'rgba(4, 9, 20, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle equirectangular graticule grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
  ctx.lineWidth = 1;
  for (let lon = -165; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Equator highlight
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();

  // 3. Project countries onto canvas using d3-geo equirectangular
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);

  const countries = getWorldCountryFeatures();

  // Soft coastal aura behind landmasses
  ctx.save();
  ctx.shadowColor = 'rgba(56, 189, 248, 0.35)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#0e284d';
  for (const country of countries) {
    ctx.beginPath();
    path(country);
    ctx.fill();
  }
  ctx.restore();

  // Individual country fills + borders
  for (const country of countries) {
    const id = country.id != null ? String(country.id) : '';
    const continent = getContinentForCountryId(id);
    const isHighlighted = highlightedContinent && continent === highlightedContinent;

    ctx.beginPath();
    path(country);

    if (id === '010') {
      // Antarctica muted polar shelf
      ctx.fillStyle = '#0c1f3c';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    } else if (isHighlighted) {
      ctx.fillStyle = '#1b4f8c';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
    } else {
      ctx.fillStyle = highlightedContinent ? '#0c2142' : '#12315c';
      ctx.strokeStyle = highlightedContinent
        ? 'rgba(56, 189, 248, 0.18)'
        : 'rgba(125, 211, 252, 0.34)';
    }

    ctx.fill();
    ctx.lineWidth = isHighlighted ? 1.4 : 0.85;
    ctx.stroke();
  }

  return canvas;
}
