import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('torres-del-paine')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Granite Horns at the Uttermost End of the Earth',
  editorialQuote:
    'In Chilean Patagonia, three vertical granite monoliths pierce sub-polar clouds above turquoise glacial lakes and roaring southern winds.',
  geographicalOverview: {
    headline: 'A Laccolith Uplifted Beside the Southern Patagonian Ice Field',
    paragraphs: [
      'Positioned near the southern tip of the Andes in Chile’s Magallanes region, the Paine Massif rose twelve million years ago as molten granite intruded beneath dark sedimentary rock.',
      'Icefield glaciers stripped away the softer outer mantle—still visible as dark basalt caps atop the Cuernos horns—leaving sheer 2,800-meter granite towers flanked by cobalt lakes like Pehoé, Nordenskjöld, and Grey.',
    ],
    coordinatesLabel: '50.9423° S, 73.4068° W',
    biome: 'Subpolar Patagonian Steppe & Glacial Massif',
    areaOrScale: '1,814 sq km National Park · 2,884 m Paine Grande',
  },
  historyAndCulture: {
    headline: 'From Estancia Ranchlands to the Iconic W Trek',
    era: '1959 (Park Founded) – Present',
    paragraphs: [
      'Named “Paine” from the Tehuelche Indigenous word for “blue”—referencing the intense azure hue of its glacial lakes—the surrounding steppe was explored by Lady Florence Dixie in 1879 before sheltering sheep estancias.',
      'Protected as a national park in 1959 and a UNESCO Biosphere Reserve in 1978, Torres del Paine today anchors the legendary W Trek and full-circle O Circuit.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Valle_De_Frances_Cerro_Paine_Grande.jpg/1280px-Valle_De_Frances_Cerro_Paine_Grande.jpg',
  },
  interestingFacts: [
    'Patagonian gusts regularly exceed 100 km/h and can blow spray upward off waterfalls.',
    'Grey Glacier feeds floating cobalt icebergs directly into Lago Grey from the Southern Patagonian Ice Field, the world’s third-largest ice sheet.',
    'The park shelters one of the highest densities of wild pumas on Earth alongside guanacos and Andean condors.',
    'Summer days at 51° South stretch past 17 hours of golden sub-polar twilight.',
  ],
  majorAttractions: [
    {
      title: 'Mirador Base Las Torres',
      subtitle: 'Iconic Granite Needle Lagoon',
      description:
        'A steep glacial moraine climb rewarding trekkers with a milky-turquoise tarn directly beneath three sheer granite towers.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Mirador_Base_de_Las_Torres.jpg/1280px-Mirador_Base_de_Las_Torres.jpg',
    },
    {
      title: 'Valle del Francés & Cuernos',
      subtitle: 'Heart of the W Trek',
      description:
        'An amphitheater of hanging glaciers that crack with thunderous avalanches beneath the two-toned peaks of Cuernos del Paine.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/CuernosAndPaineG.jpg/1280px-CuernosAndPaineG.jpg',
    },
    {
      title: 'Grey Glacier & Lago Pehoé',
      subtitle: 'Southern Icefield Edge',
      description:
        'Suspension bridges and catamaran crossings facing a 30-meter wall of fractured glacial blue ice.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/e/e2/Glaciar_Grey%2C_Torres_del_Paine.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'November through March marks Patagonian summer with long daylight and open mountain passes; March–April brings glowing autumn lenga forests and calmer winds.',
    peakMonths: 'December – February (Long daylight, lively trail refugios)',
    shoulderMonths: 'November & March – April (Crimson foliage, calmer winds)',
    quietMonths: 'May – September (Snow-bound passes; quiet puma-tracking wildlife season)',
  },
  weatherAndClimate: {
    climateType: 'Subpolar Tundra & Oceanic Steppe',
    summary:
      'Notorious for delivering four seasons in a single hour—bright sun, horizontal sleet, rainbows, and sudden calm.',
    monthly: [
      { month: 'Jan', highC: 16, lowC: 6, rainDays: 10 },
      { month: 'Feb', highC: 15, lowC: 6, rainDays: 9 },
      { month: 'Mar', highC: 13, lowC: 4, rainDays: 10 },
      { month: 'Apr', highC: 9, lowC: 2, rainDays: 9 },
      { month: 'May', highC: 6, lowC: -1, rainDays: 8 },
      { month: 'Jun', highC: 3, lowC: -3, rainDays: 7 },
      { month: 'Jul', highC: 3, lowC: -3, rainDays: 7 },
      { month: 'Aug', highC: 5, lowC: -2, rainDays: 7 },
      { month: 'Sep', highC: 8, lowC: 0, rainDays: 8 },
      { month: 'Oct', highC: 11, lowC: 2, rainDays: 8 },
      { month: 'Nov', highC: 13, lowC: 4, rainDays: 9 },
      { month: 'Dec', highC: 15, lowC: 5, rainDays: 10 },
    ],
  },
  howToReach: {
    nearestHub: 'Puerto Natales (PNT) & Punta Arenas (PUQ)',
    air: 'Fly from Santiago (SCL) to Punta Arenas (3.5 hrs) or seasonal direct flights into Puerto Natales.',
    overland: 'Buses and transfers run 2 hours north from Puerto Natales across open pampas to Laguna Amarga park gate.',
    localTransit: 'Park shuttles link Laguna Amarga to Welcome Center, and Lago Pehoé catamarans ferry trekkers to Paine Grande.',
  },
  suggestedItinerary: {
    duration: '4 – 5 Days (W Trek)',
    days: [
      {
        day: 'Day 01',
        title: 'Ascent to Mirador Base Las Torres',
        summary: 'Hike up the Ascencio Valley past Refugio Chileno to face the granite towers across the glacial tarn.',
      },
      {
        day: 'Day 02',
        title: 'Cuernos Trail Along Lago Nordenskjöld',
        summary: 'Traverse lakeside beech forest beneath the dramatic dark-capped Cuernos spires.',
      },
      {
        day: 'Day 03',
        title: 'French Valley & Mirador Británico',
        summary: 'Climb into the granite amphitheater surrounded by 360 degrees of hanging glaciers.',
      },
      {
        day: 'Day 04',
        title: 'Grey Glacier & Lago Pehoé Catamaran',
        summary: 'Walk alongside floating icebergs at Lago Grey before sailing across emerald Lago Pehoé.',
      },
    ],
  },
  travelTips: [
    'Reserve refugios or campsites 6+ months ahead—wild camping is strictly prohibited and bookings are mandatory for park entry.',
    'Pack windproof hardshell outer layers, trekking poles, and dry-bags inside your pack regardless of forecast.',
    'Start the Base Las Torres climb early (or stay at Refugio Chileno for sunrise alpenglow) before midday gusts arrive.',
    'Never use open flames anywhere in the park; only designated refugio cooking areas allow stoves.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Mirador_Base_de_Las_Torres.jpg/1280px-Mirador_Base_de_Las_Torres.jpg',
      caption: 'Granite spires of Torres del Paine catching morning sun above the glacial tarn',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/CuernosAndPaineG.jpg/1280px-CuernosAndPaineG.jpg',
      caption: 'Two-toned granite horns along the W Trek corridor',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Glaciar_Grey%2C_Torres_del_Paine.jpg',
      caption: 'Fractured blue ice wall of Grey Glacier meeting Lago Grey',
      aspect: 'square',
    },
  ],
};

export default detail;
