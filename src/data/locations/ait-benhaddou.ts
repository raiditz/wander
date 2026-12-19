import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('ait-benhaddou')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Earthen Ksar on the Trans-Saharan Caravan Trail',
  editorialQuote:
    'Built wholly from sun-baked clay, straw, and cedar beams, Aït Benhaddou rises out of the Ounila Valley like a mirage sculpted from the Atlas foothills themselves.',
  geographicalOverview: {
    headline: 'An Oasis Gateway Between the High Atlas & Saharan Pre-Desert',
    paragraphs: [
      'Clinging to a hillside above the seasonal Ounila River at 1,290 meters elevation, the fortified village (ksar) of Aït Benhaddou guards the southern descent of the Tizi n’Tichka mountain pass.',
      'Behind it climb the arid, rust-toned limestone and red sandstone flanks of the High Atlas Mountains, while ahead stretch the stony hamada plateaus of the Draa-Tafilalet desert corridor.',
    ],
    coordinatesLabel: '31.0470° N, 7.1319° W',
    biome: 'Pre-Saharan Oasis & Arid Mountain Foothills',
    areaOrScale: '1,290 m Elevation · Southern High Atlas Slope',
  },
  historyAndCulture: {
    headline: 'Amazigh Caravan Architecture & Earthen Craft',
    era: '11th – 17th Century CE – Present',
    paragraphs: [
      'Founded along the historic salt-and-gold caravan route linking Marrakech across the High Atlas to Timbuktu, Aït Benhaddou sheltered Amazigh (Berber) merchant families behind defensive corner towers and collective hilltop granaries (agadir).',
      'Constructed entirely from rammed earth (pisé) and sun-dried adobe brick embellished with geometric Amazigh clay motifs, the UNESCO World Heritage ksar remains a living architectural masterpiece.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/High_Atlas_Mountains_Taroudant_Marrakesh_%28cropped%29.jpg/3840px-High_Atlas_Mountains_Taroudant_Marrakesh_%28cropped%29.jpg',
  },
  interestingFacts: [
    'Pisé earthen walls provide natural thermal insulation—staying cool under scorching 40°C Saharan afternoons and retaining warmth on freezing desert nights.',
    'Because clay dissolves slowly in rain, traditional artisans re-plaster upper towers seasonally using local river mud mixed with chopped barley straw.',
    'The ksar’s timeless skyline has doubled as a backdrop for numerous historical epics and desert cinema classics.',
    'Atop the hill sits an ancient communal agadir granary fortified so every village family could safeguard grain and documents.',
  ],
  majorAttractions: [
    {
      title: 'Ksar Aït Benhaddou & Hilltop Agadir',
      subtitle: 'Fortified Earthen Citadel',
      description:
        'Stepped terracotta towers, narrow clay alleyways, and a panoramic stone granary overlooking the palm-lined Ounila riverbed.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg/3840px-Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg',
    },
    {
      title: 'Dades Gorge & Valley of Roses',
      subtitle: 'Hairpin Atlas Canyon',
      description:
        'Towering red limestone cliff corridors and winding switchbacks descending through rose-perfumed oasis villages.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/%22Spektakul%C3%A4re_Haarnadelkurven%22._04.jpg/3840px-%22Spektakul%C3%A4re_Haarnadelkurven%22._04.jpg',
    },
    {
      title: 'Ounila Valley & Kasbah Telouet',
      subtitle: 'Old Caravan Salt Road',
      description:
        'Dramatic backroad winding past hidden mud-brick villages, salt mines, and carved cedar ceilings in the High Atlas.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/0/0f/Kasbah_Taourirt_in_Ouarzazate_2011.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'March–May and September–November pair crystal-clear Atlas mountain horizons with warm days and comfortable evening air.',
    peakMonths: 'April – May & September – October',
    shoulderMonths: 'March & November (Crisp snow-capped High Atlas backdrop)',
    quietMonths: 'July – August (Very hot afternoons) & Dec – Jan (Chilly nights)',
  },
  weatherAndClimate: {
    climateType: 'Pre-Saharan Mountain Steppe',
    summary:
      'Over 310 sunny days annually, with dramatic 15°C swings between sun-baked afternoons and crisp mountain-desert nights.',
    monthly: [
      { month: 'Jan', highC: 16, lowC: 1, rainDays: 2 },
      { month: 'Feb', highC: 18, lowC: 4, rainDays: 2 },
      { month: 'Mar', highC: 22, lowC: 7, rainDays: 2 },
      { month: 'Apr', highC: 25, lowC: 10, rainDays: 2 },
      { month: 'May', highC: 29, lowC: 14, rainDays: 1 },
      { month: 'Jun', highC: 34, lowC: 18, rainDays: 1 },
      { month: 'Jul', highC: 38, lowC: 21, rainDays: 0 },
      { month: 'Aug', highC: 37, lowC: 21, rainDays: 1 },
      { month: 'Sep', highC: 32, lowC: 17, rainDays: 2 },
      { month: 'Oct', highC: 26, lowC: 12, rainDays: 2 },
      { month: 'Nov', highC: 21, lowC: 6, rainDays: 2 },
      { month: 'Dec', highC: 17, lowC: 2, rainDays: 2 },
    ],
  },
  howToReach: {
    nearestHub: 'Ouarzazate Airport (OZZ) & Marrakech Menara (RAK)',
    air: 'Fly into Ouarzazate (35 minutes southeast) or Marrakech (3.5 hours northwest across the High Atlas).',
    overland: 'Drive the scenic N9 Tizi n’Tichka pass (2,260 m) from Marrakech, detouring via P1506 down the Ounila Valley.',
    localTransit: 'Pedestrian footbridges cross the shallow Ounila riverbed directly into the historic ksar.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Tizi n’Tichka Pass & Sunset Ksar',
        summary: 'Cross the High Atlas from Marrakech via Kasbah Telouet and watch terracotta walls blaze amber at dusk.',
      },
      {
        day: 'Day 02',
        title: 'Dawn Granary Climb & Dades Gorge',
        summary: 'Climb to the hilltop agadir at sunrise before continuing east to Skoura palmery and Dades hairpin canyon.',
      },
    ],
  },
  travelTips: [
    'Stay overnight in a traditional mud-brick riad just across the river so you have the entire ksar to yourself at sunrise and dusk.',
    'Take the scenic P1506 road through the Ounila Valley rather than sticking solely to the main N9 highway.',
    'Watch local artists paint with indigo, saffron, and green tea—subtle flame heating reveals rich caramel brushstrokes.',
    'Bring wind-resistant layers in winter; clear desert nights near 1,300 m drop close to freezing.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg/3840px-Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg',
      caption: 'Stepped clay towers of Ksar Aït Benhaddou above the river valley',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/%22Spektakul%C3%A4re_Haarnadelkurven%22._04.jpg/3840px-%22Spektakul%C3%A4re_Haarnadelkurven%22._04.jpg',
      caption: 'Winding canyon switchbacks through nearby Dades Gorges',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/High_Atlas_Mountains_Taroudant_Marrakesh_%28cropped%29.jpg/3840px-High_Atlas_Mountains_Taroudant_Marrakesh_%28cropped%29.jpg',
      caption: 'Ridgelines of the High Atlas rising beyond the oasis plains',
      aspect: 'wide',
    },
  ],
};

export default detail;
