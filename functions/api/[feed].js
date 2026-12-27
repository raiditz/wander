// Runs on Cloudflare Pages, so keys stay on the server.
export async function onRequestGet({ params, env, request }) {
  const q = new URL(request.url).searchParams;
  const lat = Number(q.get('lat')), lng = Number(q.get('lng'));
  const sources = {
    traffic: env.TOMTOM_API_KEY && `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lng}&unit=KMPH&key=${env.TOMTOM_API_KEY}`,
    photo: env.MAPILLARY_CLIENT_TOKEN && `https://graph.mapillary.com/images?access_token=${env.MAPILLARY_CLIENT_TOKEN}&fields=thumb_1024_url&limit=1&bbox=${lng - 0.004},${lat - 0.004},${lng + 0.004},${lat + 0.004}`,
    fires: env.FIRMS_MAP_KEY && `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${env.FIRMS_MAP_KEY}/VIIRS_SNPP_NRT/world/1`,
    nyccams: 'https://webcams.nyctmc.org/api/cameras',
    webcams: env.WINDY_API_KEY && `https://api.windy.com/webcams/api/v3/webcams?countries=${encodeURIComponent((q.get('country') ?? '').slice(0, 2))}&limit=50&include=images,location`,
    cables: 'https://www.submarinecablemap.com/api/v3/cable/cable-geo.json',
  };
  const url = sources[params.feed];
  if (!url) return new Response('Not set up', { status: 404 });
  const headers = params.feed === 'webcams' ? { 'x-windy-api-key': env.WINDY_API_KEY } : {};
  const r = await fetch(url, { headers, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': params.feed === 'webcams' ? 240 : 1800, '300-599': 0 } } });
  return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') ?? 'text/plain' } });
}
