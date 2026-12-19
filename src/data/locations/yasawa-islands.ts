import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('yasawa-islands')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Volcanic Lagoons of Western Fiji',
  editorialQuote:
    'Twenty volcanic ridges strung like emerald stepping stones across South Pacific reefs, where limestone sea caves open to sunlight.',
  geographicalOverview: {
    headline: 'A 90-Kilometer Volcanic Island Chain in the Bligh Water',
    paragraphs: [
      'Arcing northward off the northwest coast of Viti Levu, the Yasawa and neighboring Mamanuca islands form a sunlit chain of twenty volcanic peaks surrounded by luminous shallow barrier lagoons.',
      'Steep grass-and-pandanus ridges plunge toward crescent beaches of crushed coral, while northern limestone formations near Yasawa-i-Rara cradle the dramatic flooded cathedral chambers of Sawa-i-Lau Caves.',
    ],
    coordinatesLabel: '17.0000° S, 177.3800° E',
    biome: 'Tropical South Pacific Volcanic Archipelago',
    areaOrScale: '135 sq km Land Area · 20 Islands · 90 km Arc',
  },
  historyAndCulture: {
    headline: 'Seafaring Chiefs & Authentic Village Hospitality',
    era: '1500 BCE (Lapita Voyagers) – Present',
    paragraphs: [
      'Set apart from mainland Viti Levu by deep reef passages, Yasawa villages remained largely self-reliant for centuries, welcoming visitors only by sea since the 1950s and keeping eco-lodges small and community-partnered.',
      'Daily life flows around sevusevu kava ceremonies, woven pandanus mats, hand-line reef fishing, and choral harmonies echoing softly across palm-lined bays at dusk.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/5/59/Viti_Levu_Islands.jpg',
  },
  interestingFacts: [
    'Between May and October, gentle reef manta rays glide daily through the narrow tidal channel between Nanuya Balavu and Drawaqa islands.',
    'Sawa-i-Lau’s flooded limestone caves require swimming beneath a brief underwater rock archway to enter a hidden bioluminescent-lit inner grotto.',
    'Waitabu and Wayasewa island summits offer short dawn ridge hikes with 360-degree views across dozens of coral atolls.',
    'Unlike busy resort hubs, most Yasawa islands have zero paved roads—footpaths and wooden longboats connect every bay.',
  ],
  majorAttractions: [
    {
      title: 'Blue Lagoon & Nanuya Lailai',
      subtitle: 'Sheltered Turquoise Bowl',
      description:
        'Calm, glass-clear lagoon enclosed by four islands offering effortless snorkeling straight off pale coral beaches.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/3/31/Mamanuca.jpg',
    },
    {
      title: 'Sawa-i-Lau Sea Caves',
      subtitle: 'Northern Limestone Grottoes',
      description:
        'Twin sunlit and submerged sea caves sculpted inside towering karst limestone spires off the northern Yasawas.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/5/59/Viti_Levu_Islands.jpg',
    },
    {
      title: 'Wayasewa & Drawaqa Ridge Trails',
      subtitle: 'Volcanic Summit Horizons',
      description:
        'Sunrise walks up grassy basalt ridges overlooking coral reefs and manta ray feeding channels below.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/3/31/Mamanuca.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'May through October brings dry South Pacific trade winds, sunny 27°C afternoons, crisp lagoon clarity, and seasonal manta ray encounters.',
    peakMonths: 'June – September (Dry trade winds & manta rays)',
    shoulderMonths: 'May & October (Warm seas, serene islands)',
    quietMonths: 'November – April (Lush emerald hills, warmer humid seas)',
  },
  weatherAndClimate: {
    climateType: 'Tropical Oceanic Archipelago',
    summary:
      'Rain-shadowed by mainland Viti Levu’s mountains, the Yasawas rank among the sunniest and driest regions in all of Fiji.',
    monthly: [
      { month: 'Jan', highC: 31, lowC: 24, rainDays: 14 },
      { month: 'Feb', highC: 31, lowC: 24, rainDays: 14 },
      { month: 'Mar', highC: 31, lowC: 24, rainDays: 14 },
      { month: 'Apr', highC: 30, lowC: 23, rainDays: 10 },
      { month: 'May', highC: 29, lowC: 22, rainDays: 7 },
      { month: 'Jun', highC: 28, lowC: 21, rainDays: 5 },
      { month: 'Jul', highC: 27, lowC: 20, rainDays: 4 },
      { month: 'Aug', highC: 27, lowC: 20, rainDays: 4 },
      { month: 'Sep', highC: 28, lowC: 21, rainDays: 5 },
      { month: 'Oct', highC: 29, lowC: 22, rainDays: 6 },
      { month: 'Nov', highC: 30, lowC: 23, rainDays: 9 },
      { month: 'Dec', highC: 31, lowC: 23, rainDays: 12 },
    ],
  },
  howToReach: {
    nearestHub: 'Nadi International Airport (NAN) → Port Denarau Marina',
    air: 'International flights land at Nadi (20 minutes from Port Denarau); seaplanes also reach remote Yasawa lagoons in 30 minutes.',
    overland: 'The daily Yasawa Flyer catamaran glides north from Port Denarau, stopping sequentially along the island chain in 2–5 hours.',
    localTransit: 'Eco-resort wooden tenders meet the catamaran offshore to shuttle guests onto sandy beaches.',
  },
  suggestedItinerary: {
    duration: '4 – 5 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Southern Yasawas & Ridge Sunset',
        summary: 'Sail out from Denarau to Kuata or Wayasewa and hike the volcanic ridge for sunset across the Mamanuca chain.',
      },
      {
        day: 'Day 02 – 03',
        title: 'Drawaqa Manta Channel & Blue Lagoon',
        summary: 'Snorkel alongside reef manta rays in the morning current before continuing north to Nanuya Lailai.',
      },
      {
        day: 'Day 04',
        title: 'Sawa-i-Lau Caves & Village Sevusevu',
        summary: 'Swim inside the limestone sea caverns and share kava and traditional lovo feasting with village hosts.',
      },
    ],
  },
  travelTips: [
    'Pack your own comfortable mask, snorkel, and reef-safe sunscreen; currents near channels reward good fins.',
    'Dress modestly (covered shoulders and knees via a sulu wrap) whenever visiting local Fijian villages.',
    'Bring small FJD cash notes for handcrafted shell work or village contributions—islands lack ATMs.',
    'Island-hop north-to-south or book consecutive stops along the Yasawa Flyer pass to minimize ferry transit time.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Mamanuca.jpg',
      caption: 'Coral reef lagoons glowing turquoise across western Fiji',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Viti_Levu_Islands.jpg',
      caption: 'Volcanic archipelagos and barrier reefs seen from above',
      aspect: 'wide',
    },
  ],
};

export default detail;
