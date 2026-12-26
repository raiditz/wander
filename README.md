# Wander

An interactive atlas: spin a photographic 3D Earth, click any country, and see it as a presentation.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## What is where

| Path | Purpose |
| --- | --- |
| `src/globe/earth.ts` | The Earth: day/night shading, city lights, clouds, ocean glint, relief, atmosphere, stars (GLSL) |
| `src/components/GlobeView.tsx` | Interactive globe: drag, pinch, wheel, hover highlight, click-to-select, fly-to, pins |
| `src/components/RegionPanel.tsx` | White panel that opens when a country or continent is selected |
| `src/components/Homepage.tsx` | Landing page: preloader, Earth porthole hero, ticker, pinned sideways scroll, continent index |
| `src/presentation/Presenter.tsx` | Slide-deck engine: wipe transitions, keyboard, swipe, overview grid, autoplay, fullscreen |
| `src/presentation/DestinationDeck.tsx` | 12-slide deck for each destination |
| `src/presentation/RegionDeck.tsx` | Deck for a selected country or continent |
| `src/utils/cartography.ts` | Country picking, border/highlight overlays, map framing helpers |
| `public/textures/` | Earth textures (NASA Blue Marble day + night lights, packed ocean/cloud/relief map) |

## Presenting

Keys: `←` `→` `Space` navigate, `G` all slides, `P` autoplay, `F` fullscreen, `Esc` close.

## Credits

Earth imagery: NASA Blue Marble / Visible Earth. Country borders: Natural Earth via `world-atlas`.
Destination photos are loaded from Wikimedia Commons as before.

## Google Maps zoom (globe page)

Set `VITE_GOOGLE_MAPS_API_KEY`:

- Local: put it in `.env.local`, then run `npm run dev`.
- Cloudflare Pages: Settings → Variables and Secrets → add it, then redeploy (it is read at build time).

Zoom the globe in close and a satellite map with labels takes over; zoom out or press "Back to globe" to return.
A Maps Demo Key is for prototyping only and is limited to 100 requests a day per API.
