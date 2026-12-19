import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('amalfi-coast')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Vertical Cliffs & Lemon Terraces of Campania',
  editorialQuote:
    'Where the Lattari Mountains plunge vertically into the Tyrrhenian Sea, pastel towns cling to sun-warmed limestone like sea-carved amphitheaters.',
  geographicalOverview: {
    headline: 'A 50-Kilometer Limestone Escarpment Along the Sorrentine Peninsula',
    paragraphs: [
      'Stretching along the southern flank of Italy’s Sorrentine Peninsula from Positano to Vietri sul Mare, the Amalfi Coast is defined by towering dolomitic limestone cliffs sculpted by Mediterranean waves and steep mountain ravines.',
      'Above the sparkling azure bays, villagers spent centuries building dry-stone retaining walls—macere—converting nearly vertical slopes into fertile terraced groves of Sfusato Amalfitano lemons, olives, and terraced vineyards.',
    ],
    coordinatesLabel: '40.6333° N, 14.6029° E',
    biome: 'Mediterranean Limestone Coastline',
    areaOrScale: '50 km Coastline · 13 Cliffside Municipalities',
  },
  historyAndCulture: {
    headline: 'Maritime Republic of Amalfi & High Villa Gardens',
    era: '9th Century CE – Present',
    paragraphs: [
      'Long before Venice or Genoa rose to dominance, the Maritime Republic of Amalfi pioneered Mediterranean trade routes, authored the Tabula Amalphitana maritime code, and introduced Arabic-Norman architectural motifs seen in Amalfi’s striped cathedral.',
      'High above the coast in Ravello, medieval villas—Rufolo and Cimbrone—suspended cliffside gardens over the Gulf of Salerno, inspiring Wagner, Virginia Woolf, and generations of coastal travelers.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Positano_Sunset.JPG/3840px-Positano_Sunset.JPG',
  },
  interestingFacts: [
    'The Path of the Gods (Sentiero degli Dei) traverses a natural rock shelf 500 meters above the sea between Bomerano and Nocelle.',
    'Amalfi lemons grow beneath chestnut-wood pergolas that shield fruit from winter hail and concentrate coastal sunlight.',
    'Amalfi produced one of Europe’s earliest handmade cotton-rag papers—Carta Bambagina—starting in the 12th century.',
    'The coastal SS163 road was blasted directly out of limestone cliffs in the 1850s, hugging 50 km of hairpin bends.',
  ],
  majorAttractions: [
    {
      title: 'Positano & Spiaggia Grande',
      subtitle: 'Cascading Pastel Amphitheater',
      description:
        'Stepped terracotta lanes plunging past ceramic workshops and cliffside domes straight down to dark-pebble coves.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Positano_Sunset.JPG/3840px-Positano_Sunset.JPG',
    },
    {
      title: 'Ravello & Terrace of Infinity',
      subtitle: '365 m Mountain Balcony',
      description:
        'Tranquil hilltop town hosting Villa Cimbrone’s marble-busted belvedere poised over the entire Gulf of Salerno.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/b/b1/Ravello-coastline.jpg',
    },
    {
      title: 'Amalfi Harbor & Cathedral',
      subtitle: 'Historic Maritime Heart',
      description:
        'Moorish-inspired bronze doors and cloisters rising up a grand staircase above the bustling seafront promenade.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/0/08/Amalfi_sea_view_Italy.JPG',
    },
  ],
  bestTimeToVisit: {
    summary:
      'May–June and September–October offer warm azure swimming, fragrant lemon blossoms or late harvests, and breathable cliff trails.',
    peakMonths: 'July – August (Vibrant sea life, busiest ferries & roads)',
    shoulderMonths: 'May – June & September – October (Optimal weather & pace)',
    quietMonths: 'November – March (Dramatic winter seas, many coastal hotels closed)',
  },
  weatherAndClimate: {
    climateType: 'Classic Mediterranean',
    summary:
      'Dry, radiant summers tempered by afternoon sea breezes and mild, occasionally rainy winters along the steep mountain backdrop.',
    monthly: [
      { month: 'Jan', highC: 13, lowC: 7, rainDays: 10 },
      { month: 'Feb', highC: 13, lowC: 7, rainDays: 9 },
      { month: 'Mar', highC: 16, lowC: 9, rainDays: 8 },
      { month: 'Apr', highC: 19, lowC: 11, rainDays: 7 },
      { month: 'May', highC: 23, lowC: 15, rainDays: 5 },
      { month: 'Jun', highC: 27, lowC: 19, rainDays: 3 },
      { month: 'Jul', highC: 30, lowC: 21, rainDays: 2 },
      { month: 'Aug', highC: 30, lowC: 22, rainDays: 2 },
      { month: 'Sep', highC: 26, lowC: 19, rainDays: 5 },
      { month: 'Oct', highC: 22, lowC: 15, rainDays: 8 },
      { month: 'Nov', highC: 17, lowC: 11, rainDays: 11 },
      { month: 'Dec', highC: 14, lowC: 8, rainDays: 11 },
    ],
  },
  howToReach: {
    nearestHub: 'Naples International Airport (NAP) & Salerno Rail Station',
    air: 'Fly into Naples (NAP) and transfer 75 minutes by shuttle, private car, or ferry from Molo Beverello.',
    overland: 'High-speed Frecciarossa trains reach Salerno in 2 hours from Rome, where ferries depart directly along the coast.',
    localTransit: 'Travel between coastal towns by Travelmar ferries to bypass narrow road traffic and admire the cliffs from the water.',
  },
  suggestedItinerary: {
    duration: '3 – 4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Amalfi Harbor & Ravello Heights',
        summary: 'Explore Amalfi’s Paper Museum and Duomo, then ascend to Ravello’s Villa Cimbrone gardens by late afternoon.',
      },
      {
        day: 'Day 02',
        title: 'Path of the Gods to Positano',
        summary: 'Hike from Bomerano to Nocelle above the clouds, descend 1,700 steps to Arienzo, and swim at sunset.',
      },
      {
        day: 'Day 03',
        title: 'Sea Caves & Praiano Coves',
        summary: 'Charter a wooden gozzo boat along hidden grottos and dine at a family-run cliffside trattoria.',
      },
    ],
  },
  travelTips: [
    'Use ferries instead of buses or rental cars between April and October—views are superior and delays vanish.',
    'Hike the Path of the Gods westbound (Bomerano toward Nocelle) so the Positano coastline and Capri remain ahead of you.',
    'Stay overnight in Ravello or Praiano for quiet evenings after day-trip ferries depart.',
    'Pack light soft-sided luggage; cliffside guesthouses often involve steep pedestrian staircases.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg/3840px-Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg',
      caption: 'Limestone cliffs meeting turquoise Tyrrhenian waters',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Positano_Sunset.JPG/3840px-Positano_Sunset.JPG',
      caption: 'Positano glowing at dusk along the vertical headland',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Amalfi_sea_view_Italy.JPG',
      caption: 'Historic coastal panorama from the eastern cliffside',
      aspect: 'square',
    },
  ],
};

export default detail;
