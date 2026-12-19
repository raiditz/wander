import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('taj-mahal')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Ivory Marble Elegy on the Yamuna Bend',
  editorialQuote:
    'Shifting from pearlescent rose at dawn to luminous moonlight ivory, the Taj Mahal balances geometric rigor with weightless grace.',
  geographicalOverview: {
    headline: 'A Riverbend Sanctuary on the Indo-Gangetic Alluvial Plain',
    paragraphs: [
      'Positioned along a gentle southern curve of the Yamuna River in Agra, Uttar Pradesh, the Taj Mahal commands an uninterrupted open horizon where the sky meets the floodplains of northern India.',
      'Unlike central-tomb Mughal gardens, its white marble mausoleum stands at the northern river terrace, anchored deep into alluvial silt by circular brick-and-mortar caisson wells sealed with sal timber to withstand centuries of monsoon river swell.',
    ],
    coordinatesLabel: '27.1751° N, 78.0421° E',
    biome: 'Subtropical Riverine Alluvial Plain',
    areaOrScale: '17-Hectare Charbagh Complex · 73 m Central Dome',
  },
  historyAndCulture: {
    headline: 'Apex of Indo-Islamic & Mughal Architectural Synthesis',
    era: '1632 – 1653 CE',
    paragraphs: [
      'Commissioned in 1632 by Mughal Emperor Shah Jahan in memory of Mumtaz Mahal, the complex united over 20,000 artisans from India, Persia, and Central Asia under chief architect Ustad Ahmad Lahori.',
      'Translucent Makrana marble from Rajasthan was inlaid via pietra dura (parchin kari) with semi-precious lapis lazuli, carnelian, jasper, and jade, while flanking red sandstone mosques mirror each other in flawless bilateral symmetry.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/1/18/Agra_Fort_2.jpg',
  },
  interestingFacts: [
    'Its four 40-meter minarets tilt subtly outward by ~2 degrees so that an earthquake would cast them away from the main mausoleum.',
    'Arabic calligraphy framing the Pishtaq entrance arch scales progressively taller upward so every line appears identical in size from ground level.',
    'Across the Yamuna River lies Mehtab Bagh (“Moonlight Garden”), aligned on the exact central axis of the mausoleum.',
    'Optical illusions inside the Forecourt make the tomb appear larger as you approach the great sandstone Darwaza-i-Rauza gate.',
  ],
  majorAttractions: [
    {
      title: 'Taj Mahal Mausoleum & Charbagh',
      subtitle: 'Central Marble Sanctuary',
      description:
        'Four-quadrant Persian paradise garden leading to the octangular marble plinth, double onion dome, and carved marble screen.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/1/1d/Taj_Mahal_%28Edited%29.jpeg',
    },
    {
      title: 'Mehtab Bagh Riverbank',
      subtitle: 'Northern Yamuna Reflection',
      description:
        'Restored Mughal garden directly across the Yamuna River offering peaceful sunset silhouettes framing the marble dome.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Mehtab_Bagh_facing_Taj_Mahal.JPG/3840px-Mehtab_Bagh_facing_Taj_Mahal.JPG',
    },
    {
      title: 'Agra Fort (Lal Qila)',
      subtitle: '16th-Century Sandstone Citadel',
      description:
        'Massive 2.5 km red sandstone fortress whose Musamman Burj marble balcony frames a poignant distant view of the Taj.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/1/18/Agra_Fort_2.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'October through March delivers crisp mornings, golden afternoon sun, and comfortable daytime walking temperatures.',
    peakMonths: 'November – February (Cool mornings, check winter fog)',
    shoulderMonths: 'October & March (Clear skies & gentle warmth)',
    quietMonths: 'July – September (Monsoon drama over the Yamuna, fewer crowds)',
  },
  weatherAndClimate: {
    climateType: 'Semi-Arid / Humid Subtropical Monsoon',
    summary:
      'Cool, dry winters, fierce pre-monsoon heat from April to June, and dramatic monsoon cloudbursts between July and September.',
    monthly: [
      { month: 'Jan', highC: 22, lowC: 8, rainDays: 1 },
      { month: 'Feb', highC: 25, lowC: 10, rainDays: 1 },
      { month: 'Mar', highC: 32, lowC: 15, rainDays: 1 },
      { month: 'Apr', highC: 38, lowC: 21, rainDays: 1 },
      { month: 'May', highC: 42, lowC: 26, rainDays: 2 },
      { month: 'Jun', highC: 41, lowC: 28, rainDays: 5 },
      { month: 'Jul', highC: 35, lowC: 27, rainDays: 12 },
      { month: 'Aug', highC: 33, lowC: 26, rainDays: 13 },
      { month: 'Sep', highC: 34, lowC: 24, rainDays: 7 },
      { month: 'Oct', highC: 33, lowC: 19, rainDays: 2 },
      { month: 'Nov', highC: 29, lowC: 13, rainDays: 0 },
      { month: 'Dec', highC: 24, lowC: 9, rainDays: 1 },
    ],
  },
  howToReach: {
    nearestHub: 'New Delhi Indira Gandhi Airport (DEL) & Agra Cantt Rail (AGC)',
    air: 'Most travelers arrive via New Delhi (DEL) and travel south by high-speed rail or expressway.',
    overland: 'The Gatimaan Express train speeds from Delhi Hazrat Nizamuddin to Agra Cantt in 100 minutes; Yamuna Expressway takes ~3.5 hours.',
    localTransit: 'Eco-friendly electric shuttles carry visitors the final kilometer from Shilpgram parking to the East Gate.',
  },
  suggestedItinerary: {
    duration: '2 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Sunrise at East Gate & Agra Fort',
        summary: 'Enter the Taj Mahal at first light, tour Agra Fort’s marble palaces mid-morning, and cross the river to Mehtab Bagh for dusk.',
      },
      {
        day: 'Day 02',
        title: 'Itimad-ud-Daulah & Fatehpur Sikri',
        summary: 'Explore the jewel-like “Baby Taj” inlaid tomb and Akbar’s abandoned red-sandstone capital 40 km west.',
      },
    ],
  },
  travelTips: [
    'Remember the Taj Mahal mausoleum complex is closed every Friday for prayers—plan Mehtab Bagh or Agra Fort for Fridays.',
    'Arrive at the East Gate 30 minutes before sunrise with tickets pre-booked online.',
    'Only water bottles, phones, and cameras are permitted inside; leave power banks and tripods in hotel storage.',
    'Include the separate Main Mausoleum ticket supplement to enter the upper marble cenotaph chamber.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Taj_Mahal_%28Edited%29.jpeg',
      caption: 'Luminous marble symmetry framed by the reflecting pools',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Mehtab_Bagh_facing_Taj_Mahal.JPG/3840px-Mehtab_Bagh_facing_Taj_Mahal.JPG',
      caption: 'View across the Yamuna River from Mehtab Bagh',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Agra_Fort_2.jpg',
      caption: 'Red sandstone bastions of Agra Fort along the river plain',
      aspect: 'square',
    },
  ],
};

export default detail;
