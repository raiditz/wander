import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('milford-sound')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Piopiotahi — Glacial Fiord of the Tasman Edge',
  editorialQuote:
    'Carved by ancient ice sheets and drenched in rain, Milford Sound transforms every storm into hundreds of silver waterfalls plunging down 1,200-meter beech cliffs.',
  geographicalOverview: {
    headline: 'An Ink-Dark Glacial Trench Sunken Beneath Gondwana Granite',
    paragraphs: [
      'Cutting fifteen kilometers inland from the wild Tasman Sea into Fiordland National Park on New Zealand’s South Island, Milford Sound is technically a fiord—excavated by colossal Pleistocene glaciers rather than a river.',
      'Vertical gneiss and diorite walls shoot more than 1,200 meters straight from the water, crowned by the triangular spire of Mitre Peak (1,692 m), while tannin-rich rainforest runoff darkens the surface layer to create a mirror-like freshwater lens over deep ocean water.',
    ],
    coordinatesLabel: '44.6414° S, 167.8974° E',
    biome: 'Temperate Coastal Fiord Rainforest',
    areaOrScale: '15 km Fiord · 1,692 m Mitre Peak · 290 m Max Depth',
  },
  historyAndCulture: {
    headline: 'Piopiotahi & Pounamu Greenstone Voyagers',
    era: 'Pre-European Māori – Present',
    paragraphs: [
      'Known in te reo Māori as Piopiotahi—after the extinct native piopio thrush—the fiord was visited seasonally by Ngāi Tahu navigators harvesting precious bowenite greenstone (takiwai) near Anita Bay.',
      'Today, the dramatic single-lane Homer Tunnel blasted through solid Darran Mountains granite opens onto the Cleddau canyon, leading visitors directly into one of the wettest, most untouched temperate wildernesses on Earth.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/f/f0/Milford_Sound%2C_2016-01-31%2C_Mitre_Peak_from_the_port.jpg',
  },
  interestingFacts: [
    'Milford Sound receives over 6,400 mm of rainfall per year—meaning rain doesn’t ruin a visit; it ignites hundreds of temporary vertical waterfalls.',
    'Because a thin dark layer of freshwater floats atop dense saltwater, black coral and deep-sea marine species thrive as shallow as 10 meters down.',
    'Only two permanent waterfalls—Lady Bowen Falls (162 m) and Stirling Falls (151 m)—flow even in dry weather.',
    'The Milford Track, a 53.5 km multi-day footpath into the sound, ends right at Sandfly Point.',
  ],
  majorAttractions: [
    {
      title: 'Mitre Peak & Stirling Falls Cruise',
      subtitle: 'Heart of the Fiord',
      description:
        'Glide directly beneath the 1,692-meter pyramidal peak and steer close enough to feel glacial spray off 151-meter Stirling Falls.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Milford_Sound_%28New_Zealand%29.JPG/3840px-Milford_Sound_%28New_Zealand%29.JPG',
    },
    {
      title: 'Lady Bowen Falls & Foreshore Walk',
      subtitle: '162 m Cascading Curtain',
      description:
        'Boardwalk trail skirting tidal mudflats and temperate podocarp moss forest facing Mitre Peak’s classic silhouette.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/e/e3/Bowen_Falls_in_Fiordland_National_Park_15.jpg',
    },
    {
      title: 'Milford Road (SH 94) & Hollyford Valley',
      subtitle: 'One of Earth’s Finest Alpine Drives',
      description:
        'Mirror Lakes, Eglinton tussock valleys, and sheer granite walls before diving through the dramatic Homer Tunnel.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Hollyford_River_NZ_11.jpg/3840px-Hollyford_River_NZ_11.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Every season rewards differently: November–March brings warmer trekking and long twilight, while April–September delivers calm mirror reflections and snow-dusted peaks.',
    peakMonths: 'December – February (Warmest days, longest twilight)',
    shoulderMonths: 'March – May & October – November (Crisp air, fewer coaches)',
    quietMonths: 'June – August (Dramatic snow peaks, serene mirror waters)',
  },
  weatherAndClimate: {
    climateType: 'Hyper-Humid Temperate Oceanic Fiord',
    summary:
      'Expect sudden showers roughly 180+ days per year; rain transforms granite cliffs into cascades and clears into luminous mirror light.',
    monthly: [
      { month: 'Jan', highC: 19, lowC: 10, rainDays: 16 },
      { month: 'Feb', highC: 19, lowC: 10, rainDays: 14 },
      { month: 'Mar', highC: 18, lowC: 9, rainDays: 15 },
      { month: 'Apr', highC: 15, lowC: 6, rainDays: 15 },
      { month: 'May', highC: 12, lowC: 4, rainDays: 16 },
      { month: 'Jun', highC: 9, lowC: 2, rainDays: 16 },
      { month: 'Jul', highC: 9, lowC: 1, rainDays: 15 },
      { month: 'Aug', highC: 11, lowC: 2, rainDays: 16 },
      { month: 'Sep', highC: 13, lowC: 4, rainDays: 17 },
      { month: 'Oct', highC: 15, lowC: 6, rainDays: 17 },
      { month: 'Nov', highC: 16, lowC: 7, rainDays: 17 },
      { month: 'Dec', highC: 18, lowC: 9, rainDays: 17 },
    ],
  },
  howToReach: {
    nearestHub: 'Queenstown Airport (ZQN) & Te Anau Gateway',
    air: 'Scenic bush flights and helicopter crossings hop the Southern Alps from Queenstown in 35 minutes.',
    overland: 'Drive or coach 2 hours from Te Anau (or 4 hours from Queenstown) along Milford Road (SH 94) with no fuel stations beyond Te Anau.',
    localTransit: 'First-morning nature boats depart around 9:00 AM before midday Queenstown day-coaches arrive.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Milford Road Stops & Twilight Fiord',
        summary: 'Pause at Mirror Lakes, Key Summit tarn trail, and The Chasm before arriving as day crowds depart.',
      },
      {
        day: 'Day 02',
        title: 'Early Kayak & Small-Vessel Cruise',
        summary: 'Paddle glassy morning water beneath Bowen Falls and cruise out toward Tasman Sea seal colonies.',
      },
    ],
  },
  travelTips: [
    'Stay overnight in Te Anau or Milford Sound Lodge so you can board the peaceful 9:00 AM cruise before noon coaches arrive.',
    'Do not cancel on a rainy forecast—heavy rain is Milford Sound’s signature spectacle, igniting hundreds of ephemeral waterfalls.',
    'Fill your fuel tank completely in Te Anau; there are no gas stations along the 120 km final stretch.',
    'Keep sandfly repellent handy near freshwater foreshore trails at dawn and dusk.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Milford_Sound_%28New_Zealand%29.JPG/3840px-Milford_Sound_%28New_Zealand%29.JPG',
      caption: 'Panoramic sweep across Piopiotahi toward Mitre Peak',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/Bowen_Falls_in_Fiordland_National_Park_15.jpg',
      caption: 'Lady Bowen Falls plunging through hanging moss cliffs',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Hollyford_River_NZ_11.jpg/3840px-Hollyford_River_NZ_11.jpg',
      caption: 'Glacial valleys along the Fiordland mountain approach',
      aspect: 'wide',
    },
  ],
};

export default detail;
