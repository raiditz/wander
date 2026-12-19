# WANDER — Interactive World Exploration Platform

A visually immersive geographical discovery platform featuring a real-time 3D WebGL Earth globe, seamless 2D continental and country cartography powered by Natural Earth TopoJSON, animated destination previews, and travel-documentary detail pages.

## Tech Stack (Built for Scale & Cloudflare Pages)

- **Vite + React 18 + TypeScript**: Fast static builds with automatic per-destination code splitting (`import.meta.glob`) so adding hundreds of locations never bloats the initial bundle.
- **Three.js**: Custom procedural + Natural Earth vector-rendered 3D globe with atmospheric Fresnel rim-lighting, deep ocean bathymetry, glowing borders, starfield, and interactive 3D beacons.
- **d3-geo + topojson-client + world-atlas**: Real Natural Earth vector geometry for mathematically continuous 3D-to-2D continent and country maps with hover boundary highlighting.
- **Framer Motion + Tailwind CSS v4**: Smooth layout transitions, scroll-linked documentary storytelling, and midnight-blue glassmorphic UI.

## Adding New Locations at Scale

1. Add a lightweight entry to `src/data/destinationsIndex.ts` (used for instant search, globe pins, and homepage discovery).
2. Create a lazy-loaded documentary module in `src/data/locations/<slug>.ts` exporting `default` matching `DestinationDetail`.
3. Vite automatically splits each file in `src/data/locations/` into its own async chunk!

## Local Development

```bash
npm install
npm run dev
```

## Deploying to Cloudflare Pages (GitHub Workflow)

1. Push the contents of this repository to GitHub.
2. In **Cloudflare Pages**, connect your repository and set:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. `public/_redirects` is already included (`/* /index.html 200`) for clean SPA routing.
