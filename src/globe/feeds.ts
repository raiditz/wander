import * as sat from 'satellite.js';
import { DESTINATIONS_INDEX } from '../data/destinationsIndex';

export type Pos = { lat: number; lng: number; alt?: number };
export type Mark = Pos & { title: string; note: string; img?: string; tint?: string; country?: string; heading?: number; audio?: string; open?: any; orbit?: number; move?: (t: Date) => Pos | null };
export type Feed = { label: string; color: string; size: number; every: number; on?: boolean; lines?: () => Promise<Pos[]>; load: () => Promise<Mark[]> };

/** Fetch with a local cache, so free rate limits last and an outage shows the last good copy. */
const get = async (url: string, keep = 0): Promise<string> => {
  let old: { t: number; v: string } | null = null;
  try { old = JSON.parse(localStorage.getItem(url) ?? 'null'); } catch { /* no cache */ }
  if (old && Date.now() - old.t < keep) return old.v;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(String(r.status));
    const v = await r.text();
    if (keep) try { localStorage.setItem(url, JSON.stringify({ t: Date.now(), v })); } catch { /* full */ }
    return v;
  } catch (e) {
    if (old) return old.v;
    throw e;
  }
};
const json = async (url: string, keep?: number) => JSON.parse(await get(url, keep));
const HOUR = 36e5;

const orbit = (name: string, a: string, b: string): Mark[] => {
  const rec = sat.twoline2satrec(a, b);
  const move = (t: Date) => {
    const p = sat.propagate(rec, t).position;
    if (!p || typeof p === 'boolean') return null;
    const g = sat.eciToGeodetic(p, sat.gstime(t));
    return { lat: sat.degreesLat(g.latitude), lng: sat.degreesLong(g.longitude), alt: g.height };
  };
  const now = move(new Date());
  return now ? [{ ...now, move, orbit: (2 * Math.PI) / rec.no, title: name, note: `${Math.round(now.alt)} km up (CelesTrak)` }] : [];
};
const tle = async (group: string) => {
  const l = (await get(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=tle`, 3 * HOUR)).trim().split(/\r?\n/);
  return Array.from({ length: Math.floor(l.length / 3) }, (_, i) => orbit(l[i * 3].trim(), l[i * 3 + 1], l[i * 3 + 2])).flat();
};

const flights = async (): Promise<Mark[]> => {
  const d = await json(import.meta.env.VITE_FLIGHTS_URL || 'https://opensky-network.org/api/states/all');
  return d.states.filter((s: any) => s[5] != null && s[6] != null && !s[8]).map((s: any) => {
    const [, call, country, seen, , lng, lat, alt, , speed, track] = s;
    // estimate the position from the last report, for at most 20 minutes
    const move = (t: Date) => {
      const m = (speed ?? 0) * Math.min(1200, Math.max(0, t.getTime() / 1000 - (seen ?? d.time)));
      const h = ((track ?? 0) * Math.PI) / 180;
      return { lat: lat + (m * Math.cos(h)) / 111320, lng: lng + (m * Math.sin(h)) / (111320 * Math.max(0.1, Math.cos((lat * Math.PI) / 180))), alt: (alt ?? 0) / 1000 };
    };
    return { ...move(new Date()), move, heading: track ?? undefined, title: call?.trim() || 'Unnamed flight', note: `${country}, ${Math.round((alt ?? 0))} m, ${Math.round((speed ?? 0) * 3.6)} km/h. Estimated from a report ${Math.round((Date.now() / 1000 - (seen ?? d.time)) / 60)} min old.` };
  });
};

const spots = (DESTINATIONS_INDEX as any[]).filter((_, i) => i % Math.ceil(DESTINATIONS_INDEX.length / 100) === 0);
const meteo = async (host: string, vars: string, read: (c: any) => [string, string]): Promise<Mark[]> => {
  const r = await json(`https://${host}?latitude=${spots.map((d) => d.coords.lat)}&longitude=${spots.map((d) => d.coords.lng)}&current=${vars}`, HOUR);
  return [r].flat().map((x: any, i: number) => {
    const [note, tint] = read(x.current);
    return { ...spots[i].coords, title: spots[i].name, note: `${note} (Open-Meteo)`, tint };
  });
};

const fires = async (): Promise<Mark[]> => {
  const [head, ...rows] = (await get('/api/fires')).trim().split('\n').map((l) => l.split(','));
  const col = (n: string) => head.indexOf(n);
  if (col('latitude') < 0) throw new Error('not set up');
  const step = Math.ceil(rows.length / 8000);
  return rows.filter((_, i) => i % step === 0).map((r) => ({ lat: +r[col('latitude')], lng: +r[col('longitude')], title: 'Active fire detection', note: `${r[col('acq_date')]}, fire power ${r[col('frp')]} MW (NASA FIRMS)` }));
};

let webcamCountry = '';
export const setWebcamCountry = (code: string) => { webcamCountry = code; };

/** Free official traffic and road cameras. A source that fails is left out. */
const cameras = async (): Promise<Mark[]> => {
  const t = Math.floor(Date.now() / 3e5);
  const cam = (country: string, lat: number, lng: number, title: string, img: string): Mark => ({ country, lat, lng, title, note: `Public camera, ${country}`, img: `${img}${img.includes('?') ? '&' : '?'}t=${t}` });
  const all = await Promise.allSettled([
    json('https://api.tfl.gov.uk/Place/Type/JamCam').then((d) => d.map((c: any) => cam('United Kingdom', c.lat, c.lon, c.commonName, c.additionalProperties.find((p: any) => p.key === 'imageUrl')?.value))),
    json('https://api.data.gov.sg/v1/transport/traffic-images').then((d) => d.items[0].cameras.map((c: any) => cam('Singapore', c.location.latitude, c.location.longitude, `Camera ${c.camera_id}`, c.image))),
    json('https://tie.digitraffic.fi/api/weathercam/v1/stations').then((d) => d.features.filter((f: any) => f.properties.presets?.length).map((f: any) => cam('Finland', f.geometry.coordinates[1], f.geometry.coordinates[0], f.properties.name, `https://weathercam.digitraffic.fi/${f.properties.presets[0].id}.jpg`))),
    json('/api/nyccams').then((d) => d.filter((c: any) => String(c.isOnline) === 'true').map((c: any) => cam('United States', c.latitude, c.longitude, c.name, c.imageUrl))),
    webcamCountry ? json(`/api/webcams?country=${webcamCountry}`).then((d) => d.webcams.map((w: any): Mark => ({ country: w.location.country, lat: w.location.latitude, lng: w.location.longitude, title: w.title, note: 'Webcam from Windy.com', img: w.images.current.preview }))) : Promise.resolve([]),
  ]);
  const list = all.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  if (!list.length) throw new Error('no cameras');
  return list;
};

export const FEEDS: Record<string, Feed> = {
  satellites: { label: 'Satellites', color: '#e8f4ff', size: 5, every: 3 * HOUR, on: true, load: async () => [...(await tle('stations')), ...(await tle('visual'))] },
  flights: { label: 'Flights', color: '#ffe27a', size: 4, every: 5 * 6e4, on: true, load: flights },
  quakes: { label: 'Earthquakes', color: '#ff7a59', size: 10, every: 6e4, on: true, load: async () => (await json('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')).features.map((f: any) => ({ lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], title: `Magnitude ${f.properties.mag.toFixed(1)}`, note: `${f.properties.place}, ${new Date(f.properties.time).toLocaleString()} (USGS)` })) },
  events: { label: 'Fires and storms', color: '#ffb02e', size: 9, every: HOUR / 2, load: async () => (await json('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=300')).events.flatMap((e: any) => {
    const g = e.geometry.at(-1);
    return g?.type === 'Point' ? [{ lng: g.coordinates[0], lat: g.coordinates[1], title: e.title, note: `${e.categories[0]?.title} (NASA EONET)` }] : [];
  }) },
  launches: { label: 'Rocket launches', color: '#c79bff', size: 12, every: HOUR, load: async () => (await json('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=30', HOUR)).results.map((l: any) => ({ lat: +l.pad.latitude, lng: +l.pad.longitude, title: l.name, note: `${new Date(l.net).toLocaleString()} from ${l.pad.location.name}` })) },
  radio: { label: 'Live radio', color: '#6ee7a8', size: 7, every: 6 * HOUR, load: async () => {
    const q = '/json/stations/search?has_geo_info=true&is_https=true&hidebroken=true&order=clickcount&reverse=true&limit=500';
    const list = await json(`https://de1.api.radio-browser.info${q}`, 6 * HOUR).catch(() => json(`https://de2.api.radio-browser.info${q}`));
    return list.map((s: any) => ({ lat: s.geo_lat, lng: s.geo_long, title: s.name, note: `${s.country}${s.tags ? `, ${s.tags.split(',').slice(0, 3).join(', ')}` : ''}`, audio: s.url_resolved }));
  } },
  cameras: { label: 'Public cameras', color: '#ff8fd0', size: 6, every: 5 * 6e4, load: cameras },
  weather: { label: 'Weather', color: '#8fd3ff', size: 9, every: HOUR, load: () => meteo('api.open-meteo.com/v1/forecast', 'temperature_2m,wind_speed_10m,precipitation', (c) => [`${c.temperature_2m} °C, wind ${c.wind_speed_10m} km/h, rain ${c.precipitation} mm`, c.temperature_2m > 30 ? '#ff6b4a' : c.temperature_2m > 18 ? '#ffd166' : c.temperature_2m > 5 ? '#7ee0c2' : '#8fb8ff']) },
  air: { label: 'Air quality', color: '#9be564', size: 9, every: HOUR, load: () => meteo('air-quality-api.open-meteo.com/v1/air-quality', 'us_aqi,pm2_5', (c) => [`US AQI ${c.us_aqi ?? 'unknown'}, PM2.5 ${c.pm2_5 ?? '?'} µg/m³`, c.us_aqi > 150 ? '#ff4d6d' : c.us_aqi > 100 ? '#ff9f43' : c.us_aqi > 50 ? '#ffe066' : '#6ee787']) },
  fires: { label: 'Fire detections', color: '#ff3b1f', size: 4, every: HOUR / 2, load: fires },
  cables: { label: 'Network cables', color: '#35e0d0', size: 1, every: 24 * HOUR, load: async () => [], lines: async () => (await json('/api/cables')).features.flatMap((f: any) => f.geometry.coordinates.flatMap((l: number[][]) => l.slice(1).flatMap((p, i) => [{ lng: l[i][0], lat: l[i][1] }, { lng: p[0], lat: p[1] }]))) },
  ships: { label: 'Ships', color: '#4fa8ff', size: 4, every: 5 * 6e4, load: async () => {
    const url = import.meta.env.VITE_FLIGHTS_URL?.replace('flights.json', 'ships.json');
    if (!url) throw new Error('not set up');
    const d = await json(url);
    return d.ships.map(([name, lat, lng, speed, course]: any) => {
      // 360 degrees and 102.3 knots mean "not reported"
      const known = course != null && course < 360 && speed < 102;
      const move = (t: Date) => {
        const m = (known ? speed * 0.5144 : 0) * Math.min(1200, Math.max(0, t.getTime() / 1000 - d.time));
        const h = ((known ? course : 0) * Math.PI) / 180;
        return { lat: lat + (m * Math.cos(h)) / 111320, lng: lng + (m * Math.sin(h)) / (111320 * Math.max(0.1, Math.cos((lat * Math.PI) / 180))) };
      };
      return { ...move(new Date()), move, heading: known ? course : undefined, title: name || 'Unnamed ship', note: `${speed} knots, position estimated from a snapshot ${Math.round((Date.now() / 1000 - d.time) / 60)} min old (AISStream)` };
    });
  } },
  traffic: { label: 'Traffic speed', color: '#ff9f43', size: 10, every: HOUR, load: async () => {
    const all = await Promise.allSettled(spots.filter((_, i) => i % 4 === 0).map(async (d) => {
      const f = (await json(`/api/traffic?lat=${d.coords.lat}&lng=${d.coords.lng}`, HOUR)).flowSegmentData;
      const ratio = f.currentSpeed / f.freeFlowSpeed;
      return { ...d.coords, title: d.name, note: `A road near the centre: ${f.currentSpeed} km/h, normally ${f.freeFlowSpeed} (TomTom)`, tint: ratio < 0.5 ? '#ff4d6d' : ratio < 0.8 ? '#ffd166' : '#6ee787' };
    }));
    const good = all.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    if (!good.length) throw new Error('not set up');
    return good;
  } },
  transit: { label: 'Boston transit', color: '#d0ff5e', size: 6, every: 30000, load: async () => (await json('https://api-v3.mbta.com/vehicles')).data.map((v: any) => ({ lat: v.attributes.latitude, lng: v.attributes.longitude, title: `Route ${v.relationships.route.data?.id ?? 'unknown'}`, note: `Vehicle ${v.attributes.label} (MBTA)` })) },
  bikes: { label: 'Bike share', color: '#b8a1ff', size: 6, every: 24 * HOUR, load: async () => (await json('https://api.citybik.es/v2/networks', 24 * HOUR)).networks.map((n: any) => ({ lat: n.location.latitude, lng: n.location.longitude, title: n.name, note: `Bike share in ${n.location.city} (CityBikes)` })) },
  places: { label: 'Destinations', color: '#7cc4ff', size: 11, every: 24 * HOUR, on: true, load: async () => DESTINATIONS_INDEX.map((d: any) => ({ ...d.coords, title: d.name, note: 'Wander destination', open: d })) },
};

// only these layers are shown on the globe
for (const key of Object.keys(FEEDS)) if (!['satellites', 'flights', 'cameras', 'cables', 'weather'].includes(key)) delete FEEDS[key];
