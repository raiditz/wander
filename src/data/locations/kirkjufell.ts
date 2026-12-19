import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('kirkjufell')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Arrowhead Peak of the Snæfellsnes Peninsula',
  editorialQuote:
    'Sculpted by Ice Age glaciers into a steep coastal pyramid, Kirkjufell stands guard between Atlantic tides and northern lights.',
  geographicalOverview: {
    headline: 'A Nunatak Carved Between Two Ancient Glaciers',
    paragraphs: [
      'Jutting into Breiðafjörður Bay near the fishing town of Grundarfjörður on Iceland’s Snæfellsnes Peninsula, Kirkjufell (“Church Mountain”) rises steeply to 463 meters in distinct horizontal sedimentary and lava strata.',
      'During the last glacial maximum, twin ice streams flowed along either flank, isolating the mountain as a nunatak. Just inland, the Helgá river tumbles over two stepped basalt ledges at Kirkjufellsfoss before meeting the fjord.',
    ],
    coordinatesLabel: '64.9417° N, 23.3069° W',
    biome: 'Sub-Arctic Volcanic Fjord',
    areaOrScale: '463 m Peak · 90 km Snæfellsnes Peninsula',
  },
  historyAndCulture: {
    headline: 'Iceland in Miniature: Sagaland & Seafaring Villages',
    era: '9th Century – Present',
    paragraphs: [
      'Norse settlers named the peak for its resemblance to a steep church steeple, and fishermen used its unmistakable silhouette as a coastal navigation beacon across Breiðafjörður’s shifting currents.',
      'Snæfellsnes is affectionately called “Iceland in Miniature” because within a single 90-kilometer arc it concentrates black basalt sea stacks, lava fields, golden beaches, glacial volcanoes, and roaring waterfalls.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg/3840px-Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg',
  },
  interestingFacts: [
    'Kirkjufell is widely cited as the most photographed mountain in Iceland due to its symmetry behind Kirkjufellsfoss.',
    'Because the mountain faces unobstructed north over the bay, it provides one of West Iceland’s finest aurora borealis horizons.',
    'Fossilized marine shells embedded in its upper layers reveal uplift from ancient sea floors.',
    'Nearby Snæfellsjökull glacier-capped volcano served as the fictional portal in Jules Verne’s Journey to the Center of the Earth.',
  ],
  majorAttractions: [
    {
      title: 'Kirkjufellsfoss Cascades',
      subtitle: 'Twin Basalt Waterfalls',
      description:
        'A glacial river dropping in two crystalline curtains directly across from the north face of Kirkjufell.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Kirkjufell_in_Iceland.jpg/3840px-Kirkjufell_in_Iceland.jpg',
    },
    {
      title: 'Skógafoss & South-Coast Parallels',
      subtitle: '60 m Curtain Falls',
      description:
        'Iconic Icelandic waterfall energy mirrored across the island’s volcanic escarpments where glacial meltwater leaps off former sea cliffs.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/8/8c/2008-05-24_35_Sk%C3%B3gafoss.jpg',
    },
    {
      title: 'Snæfellsjökull & Arnarstapi Sea Cliffs',
      subtitle: 'Western Peninsula Rim',
      description:
        'Columnar basalt arches battered by North Atlantic swells beneath the ice-crowned cone of Snæfellsjökull.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg/3840px-Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Summer wraps Kirkjufell in emerald moss under 21-hour daylight; late autumn through March turns the lagoon to mirror ice beneath dancing auroras.',
    peakMonths: 'June – August (Midnight sun & lush green ridges)',
    shoulderMonths: 'September – October & March – April (Golden light + Aurora)',
    quietMonths: 'November – February (Snow-dusted flanks & Northern Lights)',
  },
  weatherAndClimate: {
    climateType: 'Subpolar Oceanic',
    summary:
      'Surprisingly temperate for its sub-Arctic latitude thanks to the Gulf Stream, yet notorious for rapid coastal winds and shifting light.',
    monthly: [
      { month: 'Jan', highC: 2, lowC: -3, rainDays: 14 },
      { month: 'Feb', highC: 2, lowC: -3, rainDays: 13 },
      { month: 'Mar', highC: 3, lowC: -2, rainDays: 13 },
      { month: 'Apr', highC: 6, lowC: 0, rainDays: 11 },
      { month: 'May', highC: 9, lowC: 3, rainDays: 10 },
      { month: 'Jun', highC: 12, lowC: 7, rainDays: 9 },
      { month: 'Jul', highC: 14, lowC: 8, rainDays: 10 },
      { month: 'Aug', highC: 13, lowC: 8, rainDays: 11 },
      { month: 'Sep', highC: 10, lowC: 5, rainDays: 12 },
      { month: 'Oct', highC: 6, lowC: 2, rainDays: 14 },
      { month: 'Nov', highC: 4, lowC: -1, rainDays: 13 },
      { month: 'Dec', highC: 2, lowC: -2, rainDays: 14 },
    ],
  },
  howToReach: {
    nearestHub: 'Keflavík International Airport (KEF) & Reykjavík',
    air: 'International flights arrive at KEF, 45 minutes west of Reykjavík.',
    overland: 'Drive 2.5 hours north via Route 1 through the Hvalfjörður tunnel and westward along Route 54 onto the peninsula.',
    localTransit: 'Self-drive rental car (4x4 recommended in winter) provides freedom to chase clear aurora skies.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Borgarfjörður to Grundarfjörður',
        summary: 'Cross coastal lava fields, stop at Ytri Tunga seal beach, and arrive at Kirkjufellsfoss before twilight.',
      },
      {
        day: 'Day 02',
        title: 'Snæfellsnes Peninsula Loop',
        summary: 'Explore Djúpalónssandur black pebble beach, Lóndrangar basalt spires, and Arnarstapi cliff arches.',
      },
    ],
  },
  travelTips: [
    'Stay strictly on marked paths around Kirkjufell; its steep wet grass ridges are dangerous and off-limits to casual scrambles.',
    'Pack waterproof windbreakers and tripod spikes—coastal gusts sweep across the waterfall basin.',
    'Visit at low tide to walk along the mirror-flat gravel flats on the seaward side of the peak.',
    'Check Vedur.is for cloud cover forecasts before midnight aurora watches.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Kirkjufell_in_Iceland.jpg/3840px-Kirkjufell_in_Iceland.jpg',
      caption: 'Kirkjufell towering above glacial cascades and fjord water',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg/3840px-Idyllic_landscape_with_a_waterfall_%28Unsplash%29.jpg',
      caption: 'Icelandic cliffside cascade plunging into mossy basalt valleys',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/2008-05-24_35_Sk%C3%B3gafoss.jpg',
      caption: 'Glacial meltwater misting basalt canyon walls',
      aspect: 'tall',
    },
  ],
};

export default detail;
