import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('serengeti')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Siringet — The Place Where Land Runs Forever',
  editorialQuote:
    'Volcanic ash blown westward from Ngorongoro nourished thirty thousand square kilometers of golden grass—setting Earth’s greatest wildlife migration in motion.',
  geographicalOverview: {
    headline: 'An Ancient Savanna Fed by East African Rift Volcanism',
    paragraphs: [
      'Stretching from northern Tanzania’s Ngorongoro Highlands toward the shores of Lake Victoria, the Serengeti Plains sit atop Precambrian gneiss bedrock blanketed in mineral-rich volcanic ash from neighboring rift volcanoes.',
      'Scattered across the horizon rise sculptural granite inselbergs—kopjes—weathered like smooth islands in an ocean of grass, sheltering lions, hyraxes, and leopards beside the winding Grumeti and Mara river corridors.',
    ],
    coordinatesLabel: '2.3333° S, 34.8333° E',
    biome: 'Tropical Savanna & Acacia Woodland',
    areaOrScale: '30,000 sq km Ecosystem · 1,500 m Plateau',
  },
  historyAndCulture: {
    headline: 'Maasai Pastoralists & Conservation Legacy',
    era: '1951 (National Park Established) – Present',
    paragraphs: [
      'Derived from the Maasai word Siringet—“the place where the land runs on forever”—the plains were shaped over millennia by coexistence between wild herds, seasonal grass fires, and Maasai pastoralism.',
      'Recognized among the very first UNESCO World Heritage Sites in 1981, the Serengeti-Mara ecosystem remains the largest intact migratory mammal system remaining on the planet.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Serengeti_-_plains.jpg/1280px-Serengeti_-_plains.jpg',
  },
  interestingFacts: [
    'Every year, ~1.5 million blue wildebeest, 250,000 zebras, and 400,000 Thomson’s gazelles trace an 800-kilometer clockwise circuit following seasonal rain.',
    'Because Ol Doinyo Lengai and ancient Ngorongoro eruptions fertilized the southern plains, Ndutu grasses contain high phosphorus—triggering synchronized calving of 500,000 calves in February.',
    'Serengeti granite kopjes are over 500 million years old, exposed slowly as softer surrounding soils eroded away.',
    'At 1,500 meters elevation, midday sun cools rapidly into crisp star-filled savanna nights.',
  ],
  majorAttractions: [
    {
      title: 'Seronera Valley & Granite Kopjes',
      subtitle: 'Central Riverine Heart',
      description:
        'Year-round wildlife oasis where acacia-lined Seronera rivers and Simba Kopjes host prides of lions and leopard-draped sausage trees.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Serengeti-Landscape-2012.JPG/3840px-Serengeti-Landscape-2012.JPG',
    },
    {
      title: 'Mara River & Western Corridor',
      subtitle: 'Great Migration Crossings',
      description:
        'Dramatic riverbanks between July and October where vast herds navigate currents and giant Nile crocodiles.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Serengeti_western_corridor-1001.jpg/1280px-Serengeti_western_corridor-1001.jpg',
    },
    {
      title: 'Ngorongoro Crater & Highlands',
      subtitle: 'Adjacent 260 sq km Caldera',
      description:
        'The world’s largest intact volcanic caldera bordering southeastern Serengeti, sheltering black rhinos and flamingos.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/7/76/Ngorongoro-1001-2.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Because the Great Migration moves continuously, every season shines in a specific region: January–March in the south for calving, and July–October in the north for Mara River crossings.',
    peakMonths: 'July – October (Northern Mara crossings) & Jan – Feb (Calving)',
    shoulderMonths: 'June & November (Grumeti corridor & lush green horizons)',
    quietMonths: 'April – May (Emerald rains, dramatic skies, fewest vehicles)',
  },
  weatherAndClimate: {
    climateType: 'Highland Tropical Savanna',
    summary:
      'Warm days (~26–28°C) paired with surprisingly cool pre-dawn game drives (~12–15°C) thanks to the 1,500-meter plateau altitude.',
    monthly: [
      { month: 'Jan', highC: 28, lowC: 15, rainDays: 8 },
      { month: 'Feb', highC: 28, lowC: 15, rainDays: 8 },
      { month: 'Mar', highC: 28, lowC: 16, rainDays: 12 },
      { month: 'Apr', highC: 27, lowC: 16, rainDays: 14 },
      { month: 'May', highC: 26, lowC: 15, rainDays: 8 },
      { month: 'Jun', highC: 26, lowC: 13, rainDays: 3 },
      { month: 'Jul', highC: 26, lowC: 13, rainDays: 2 },
      { month: 'Aug', highC: 27, lowC: 13, rainDays: 3 },
      { month: 'Sep', highC: 28, lowC: 14, rainDays: 4 },
      { month: 'Oct', highC: 29, lowC: 15, rainDays: 5 },
      { month: 'Nov', highC: 28, lowC: 15, rainDays: 9 },
      { month: 'Dec', highC: 27, lowC: 15, rainDays: 10 },
    ],
  },
  howToReach: {
    nearestHub: 'Kilimanjaro International Airport (JRO) & Arusha (ARK)',
    air: 'Bush flights depart Arusha daily onto seven regional airstrips (Seronera, Kogatende, Ndutu, Grumeti) in ~55 minutes.',
    overland: '4x4 overland safari expeditions travel 6–7 hours west from Arusha through Tarangire and Ngorongoro Conservation Area.',
    localTransit: 'Guided open-roof 4x4 Land Cruisers navigate seasonal black-cotton tracks with park rangers.',
  },
  suggestedItinerary: {
    duration: '5 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Ngorongoro Rim Descent',
        summary: 'Descend 600 meters onto the Ngorongoro caldera floor at dawn before continuing onto southern Serengeti plains.',
      },
      {
        day: 'Day 02 – 03',
        title: 'Seronera Kopjes & Dawn Balloon Flight',
        summary: 'Drift silently over acacia valleys at sunrise in a hot-air balloon and track leopards along the Seronera River.',
      },
      {
        day: 'Day 04 – 05',
        title: 'Seasonal Migration Zone (Ndutu or Kogatende)',
        summary: 'Follow the herds north toward the Mara River or south across the volcanic ash calving meadows.',
      },
    ],
  },
  travelTips: [
    'Match your camp region strictly to the month of travel—Serengeti is vast, and the migration shifts hundreds of kilometers.',
    'Pack muted earth tones and warm fleece layers for 6:00 AM open-vehicle drives.',
    'Bring binoculars (8x42 or 10x42) per traveler—watching distant cheetahs and kopje lions transforms the experience.',
    'Fly back from a northern airstrip (Kogatende) to Arusha to save a full day of bumpy return driving.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Serengeti-Landscape-2012.JPG/3840px-Serengeti-Landscape-2012.JPG',
      caption: 'Flat-topped umbrella acacias across the endless Siringet horizon',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Tanzania-_Serengeti_National_Park-_elefante.jpg/1280px-Tanzania-_Serengeti_National_Park-_elefante.jpg',
      caption: 'Elephants crossing golden highland grassland',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/7/76/Ngorongoro-1001-2.jpg',
      caption: 'Ngorongoro Caldera framing the southeastern edge of the ecosystem',
      aspect: 'wide',
    },
  ],
};

export default detail;
