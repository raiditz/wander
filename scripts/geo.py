# Splits Natural Earth (public domain) towns and main roads into one file per country.
import json, os, collections, urllib.request
base = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
def get(name): return json.load(urllib.request.urlopen(base + name))['features']
def save(folder, data):
    os.makedirs('public/' + folder, exist_ok=True)
    for code, rows in data.items():
        json.dump(rows, open(f'public/{folder}/{code}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print(folder, len(data), sum(map(len, data.values())))
towns, roads = collections.defaultdict(list), collections.defaultdict(list)
for f in sorted(get('ne_10m_populated_places_simple.geojson'), key=lambda f: -(f['properties'].get('pop_max') or 0)):
    p, (x, y) = f['properties'], f['geometry']['coordinates']
    towns[p['adm0_a3']].append([p['name'], round(x, 3), round(y, 3), p.get('pop_max') or 0])
lands = []
for f in get('ne_50m_admin_0_countries.geojson'):
    g = f['geometry']
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        ring = poly[0]; xs, ys = [p[0] for p in ring], [p[1] for p in ring]
        lands.append((f['properties']['ADM0_A3'], min(xs), min(ys), max(xs), max(ys), ring))
def country(x, y):
    for code, w, s, e, n, ring in lands:
        if w <= x <= e and s <= y <= n:
            hit = False
            for (a, b), (c, d) in zip(ring, ring[1:]):
                if (b > y) != (d > y) and x < a + (y - b) * (c - a) / (d - b): hit = not hit
            if hit: return code
for f in get('ne_10m_roads.geojson'):
    p, g = f['properties'], f['geometry']
    if not g or p.get('type') in ('Ferry Route', 'Track', 'Unknown') or (p.get('scalerank') or 99) > 8: continue
    for line in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']):
        code = country(*line[len(line) // 2][:2])
        if code: roads[code].append([[round(x, 3), round(y, 3)] for x, y, *_ in line])
save('towns', towns); save('roads', roads)
