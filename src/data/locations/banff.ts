import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('banff')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Turquoise Basins of the Canadian Rockies',
  editorialQuote:
    'Finely ground glacial rock flour turns Moraine Lake an impossible shade of electric turquoise beneath ten jagged limestone peaks.',
  geographicalOverview: {
    headline: 'Glacial Cirques Along the Continental Divide',
    paragraphs: [
      'Cradled within Alberta’s Banff National Park along the eastern spine of the Canadian Rockies, Moraine Lake and Lake Louise occupy hanging glacial valleys carved during the Pleistocene ice age.',
      'As summer sun melts high-altitude glaciers above, meltwater washes microscopic silt—rock flour—into the basins. Suspended near the surface, these particles refract blue-green solar wavelengths, producing Banff’s signature luminous waters.',
    ],
    coordinatesLabel: '51.3217° N, 116.1860° W',
    biome: 'Subalpine Boreal & Glaciated Limestone Rockies',
    areaOrScale: '6,641 sq km National Park · 1,885 m Moraine Basin',
  },
  historyAndCulture: {
    headline: 'From Indigenous Mountain Passes to Canada’s First National Park',
    era: '1885 – Present',
    paragraphs: [
      'For thousands of years, Stoney Nakoda, Ktunaxa, and Blackfoot peoples traveled Bow Valley corridors for seasonal hunting and trade across the Continental Divide.',
      'In 1885, following the discovery of thermal springs near Sulphur Mountain along the new transcontinental railway, Canada established Banff as its first national park and the cornerstone of North American wilderness conservation.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/b/b2/Lake_Louise_17092005_%28cropped%29.jpg',
  },
  interestingFacts: [
    'Moraine Lake stays frozen until late May; its peak turquoise intensity arrives in late June when glacial melt peaks.',
    'The Valley of the Ten Peaks surrounding Moraine Lake was famously featured on the reverse of Canada’s $20 banknote.',
    'In late September, alpine subalpine larch trees blaze bright gold across Larch Valley before shedding their needles.',
    'Banff’s wildlife highway overpasses have cut large-mammal collisions along the Trans-Canada Highway by over 80%.',
  ],
  majorAttractions: [
    {
      title: 'Moraine Lake & Rockpile Trail',
      subtitle: 'Valley of the Ten Peaks',
      description:
        'A short scramble up a glacial moraine rubble pile framing the iconic reflection of Mount Fay, Babel, and Wenkchemna peaks.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/c/c5/Moraine_Lake_17092005.jpg',
    },
    {
      title: 'Lake Louise & Plain of Six Glaciers',
      subtitle: 'Victoria Glacier Amphitheater',
      description:
        'Emerald glacial lake leading along a dramatic high trail beneath hanging ice walls to a historic stone teahouse.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/b/b2/Lake_Louise_17092005_%28cropped%29.jpg',
    },
    {
      title: 'Bow Falls & Icefields Parkway',
      subtitle: 'Glacial River Corridor',
      description:
        'Turquoise Bow River cascades in Banff town and the dramatic 232 km mountain highway linking Lake Louise to Jasper.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/3/38/Bow_River-27527-3.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Late June through September unlocks thawed turquoise lakes and high passes; mid-September adds golden alpine larches.',
    peakMonths: 'July – August (All high trails open, warmest weather)',
    shoulderMonths: 'Late June & September (Peak water color or golden larches)',
    quietMonths: 'December – March (Frozen lake crossings & world-class powder skiing)',
  },
  weatherAndClimate: {
    climateType: 'Subalpine Continental',
    summary:
      'Cool alpine nights year-round; snow can dust high passes even in July, while August offers crisp, clear afternoon skies.',
    monthly: [
      { month: 'Jan', highC: -4, lowC: -14, rainDays: 10 },
      { month: 'Feb', highC: -1, lowC: -12, rainDays: 8 },
      { month: 'Mar', highC: 4, lowC: -8, rainDays: 9 },
      { month: 'Apr', highC: 9, lowC: -3, rainDays: 9 },
      { month: 'May', highC: 15, lowC: 2, rainDays: 11 },
      { month: 'Jun', highC: 19, lowC: 6, rainDays: 13 },
      { month: 'Jul', highC: 22, lowC: 8, rainDays: 11 },
      { month: 'Aug', highC: 22, lowC: 7, rainDays: 10 },
      { month: 'Sep', highC: 16, lowC: 3, rainDays: 9 },
      { month: 'Oct', highC: 9, lowC: -2, rainDays: 8 },
      { month: 'Nov', highC: 1, lowC: -8, rainDays: 10 },
      { month: 'Dec', highC: -4, lowC: -13, rainDays: 10 },
    ],
  },
  howToReach: {
    nearestHub: 'Calgary International Airport (YYC)',
    air: 'Calgary connects globally and lies just 90 minutes east of Banff along the Trans-Canada Highway.',
    overland: 'Banff Airporter shuttles or rental cars follow Highway 1 straight into the Bow Valley.',
    localTransit: 'Private vehicles are restricted on Moraine Lake Road—reserve Parks Canada shuttles or Roam Transit buses early.',
  },
  suggestedItinerary: {
    duration: '4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Moraine Lake Dawn & Larch Valley',
        summary: 'Take the sunrise Parks Canada shuttle to Rockpile Overlook and hike upward through subalpine larch forest.',
      },
      {
        day: 'Day 02',
        title: 'Lake Louise & Lake Agnes Teahouse',
        summary: 'Paddle emerald waters early, then ascend to Lake Agnes and Big Beehive above the glacier.',
      },
      {
        day: 'Day 03',
        title: 'Icefields Parkway Drive to Peyto Lake',
        summary: 'Follow one of Earth’s greatest scenic highways north past Bow Lake and Peyto’s wolf-shaped overlook.',
      },
    ],
  },
  travelTips: [
    'Book Parks Canada Lake Louise & Moraine Lake shuttle tickets weeks ahead when spring reservation windows open.',
    'Carry bear spray on every trail above Banff and Lake Louise, and hike in groups on backcountry ridges.',
    'Drive the Icefields Parkway early before afternoon clouds gather around the Columbia Icefield.',
    'Bring insulated layers for sunrise overlooks—mornings at 1,900 m hover near freezing even in July.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Moraine_Lake_17092005.jpg',
      caption: 'Moraine Lake glowing beneath the Valley of the Ten Peaks',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Lake_Louise_17092005_%28cropped%29.jpg',
      caption: 'Victoria Glacier towering above the turquoise waters of Lake Louise',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Bow_River-27527-3.jpg',
      caption: 'Glacial Bow River winding beneath spruce-lined limestone peaks',
      aspect: 'square',
    },
  ],
};

export default detail;
