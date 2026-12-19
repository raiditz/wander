import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('victoria-falls')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Mosi-oa-Tunya — The Smoke That Thunders',
  editorialQuote:
    'Halfway across southern Africa, the serene Zambezi drops 108 meters into a zigzagging basalt rift, raising a column of mist visible forty kilometers away.',
  geographicalOverview: {
    headline: 'A River Plunging Into Sequential Tectonic Basalt Gorges',
    paragraphs: [
      'Forming the natural border between Zambia and Zimbabwe midway along the 2,574-kilometer Zambezi River, Victoria Falls stretches 1,708 meters wide—creating the largest single sheet of falling water on Earth.',
      'Unlike retreating waterfalls that leave wide valleys behind, the Zambezi eroded softer mudstone fissures inside hard volcanic basalt, carving a sequence of eight dramatic zigzag gorges directly downstream from the current lip.',
    ],
    coordinatesLabel: '17.9243° S, 25.8572° E',
    biome: 'Zambezian Savanna & Mist-Fed Gorge Rainforest',
    areaOrScale: '1,708 m Wide · 108 m Drop · Batoka Basalt Gorge',
  },
  historyAndCulture: {
    headline: 'Tokaleya Heritage & Livingstone’s 1855 Crossing',
    era: 'Pre-Colonial – Present',
    paragraphs: [
      'Long before European arrival, the Kololo and Tokaleya peoples revered the falls as Mosi-oa-Tunya (“The Smoke That Thunders”) and Shungu na Mutitima (“Boiling Water”), holding seasonal rain-blessing ceremonies near the eastern islands.',
      'Guided downriver in dugout canoes by Makololo paddlers in November 1855, Scottish explorer David Livingstone stepped onto what is now Livingstone Island and named the cataract for Queen Victoria.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_04.jpg/1280px-Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_04.jpg',
  },
  interestingFacts: [
    'Spray from the falls sustains a miniature evergreen rainforest on the opposite basalt cliff rim—surviving inside otherwise dry savanna.',
    'During peak flood (March–May), over 500 million liters of water cascade over the lip every minute.',
    'At low water (September–December), swimmers with guides can peer directly over the 108-meter abyss from Devil’s Pool on Livingstone Island.',
    'Full moon nights during high water create rare “lunar rainbows” (moonbows) shimmering inside the gorge mist.',
  ],
  majorAttractions: [
    {
      title: 'Knife-Edge Bridge & Eastern Cataract',
      subtitle: 'Zambian Gorge Overlook',
      description:
        'A dramatic footbridge suspended directly opposite the roaring Main Falls and Boiling Pot chasm.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg/1280px-Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg',
    },
    {
      title: 'Devil’s Cataract & Rim Rainforest',
      subtitle: 'Western Gorge Trails',
      description:
        'Sixteen paved cliff viewpoints gazing straight across the narrow chasm at Devil’s Cataract and Horseshoe Falls.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Victoria_Falls_-_VicFalls3480.jpg/1280px-Victoria_Falls_-_VicFalls3480.jpg',
    },
    {
      title: 'Mosi-oa-Tunya & Upper Zambezi',
      subtitle: 'Riverine Wildlife Sanctuary',
      description:
        'Calm braided river channels upstream from the brink where elephants swim between islands and hippos bask at sunset.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Parque_nacional_Mosi-oa-Tunya%2C_Zambia%2C_2018-07-27%2C_DD_24.jpg/3840px-Parque_nacional_Mosi-oa-Tunya%2C_Zambia%2C_2018-07-27%2C_DD_24.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'May through August pairs colossal post-flood water curtains with sunny winter skies; September–November exposes the raw basalt cliff walls and opens Devil’s Pool.',
    peakMonths: 'April – July (Peak roar, lunar rainbows & lush mist)',
    shoulderMonths: 'August – October (Clear canyon photography & swimming)',
    quietMonths: 'November – February (Warm emerald storms, dramatic lightning)',
  },
  weatherAndClimate: {
    climateType: 'Subtropical Savanna',
    summary:
      'Distinct dry winter (May–Oct) with crisp mornings and radiant sun, followed by summer rains feeding the Zambezi flood crest.',
    monthly: [
      { month: 'Jan', highC: 30, lowC: 19, rainDays: 14 },
      { month: 'Feb', highC: 30, lowC: 19, rainDays: 12 },
      { month: 'Mar', highC: 30, lowC: 18, rainDays: 8 },
      { month: 'Apr', highC: 29, lowC: 15, rainDays: 3 },
      { month: 'May', highC: 27, lowC: 11, rainDays: 1 },
      { month: 'Jun', highC: 25, lowC: 8, rainDays: 0 },
      { month: 'Jul', highC: 25, lowC: 8, rainDays: 0 },
      { month: 'Aug', highC: 28, lowC: 11, rainDays: 0 },
      { month: 'Sep', highC: 32, lowC: 15, rainDays: 1 },
      { month: 'Oct', highC: 34, lowC: 18, rainDays: 3 },
      { month: 'Nov', highC: 33, lowC: 19, rainDays: 8 },
      { month: 'Dec', highC: 31, lowC: 19, rainDays: 13 },
    ],
  },
  howToReach: {
    nearestHub: 'Harry Mwanga Nkumbula (LVI, Livingstone) & Victoria Falls (VFA)',
    air: 'Direct regional flights link Johannesburg (JNB), Lusaka (LUN), and Nairobi (NBO) to both Livingstone and Victoria Falls airports.',
    overland: 'The historic 1905 Victoria Falls Steel Arch Bridge carries pedestrians, cyclists, and trains across the gorge between Zambia and Zimbabwe.',
    localTransit: 'Obtain a KAZA UniVisa at arrival to move effortlessly between Livingstone (Zambia), Victoria Falls Town (Zimbabwe), and Chobe (Botswana).',
  },
  suggestedItinerary: {
    duration: '3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Zambian Gorge Walk & Upper Zambezi Cruise',
        summary: 'Cross Knife-Edge Bridge under rainbow spray before gliding past hippos and elephants on an upper-river sundowner boat.',
      },
      {
        day: 'Day 02',
        title: 'Victoria Falls Bridge & Zimbabwe Rim',
        summary: 'Walk the 1905 arch bridge into the western rainforest trail for full-width canyon views.',
      },
      {
        day: 'Day 03',
        title: 'Livingstone Island or Mosi-oa-Tunya Safari',
        summary: 'Visit Livingstone Island on the very lip of the falls or track white rhinos through Mosi-oa-Tunya National Park.',
      },
    ],
  },
  travelTips: [
    'Get the KAZA UniVisa on arrival so you can freely explore both the Zambian and Zimbabwean rims in one trip.',
    'During high water (March–June), rent a heavy poncho at the gate and seal electronics in dry bags.',
    'Book a dawn microlight or helicopter “Flight of Angels” for the only vantage point showing the full 1.7 km width at once.',
    'Time a visit around full moon—the parks open late for exclusive moonbow viewing evenings.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg/1280px-Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg',
      caption: 'Sweeping panorama across the 1.7 km basalt curtain',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Victoria_Falls_-_VicFalls3480.jpg/1280px-Victoria_Falls_-_VicFalls3480.jpg',
      caption: 'Thundering spray rising out of Devil’s Cataract',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Parque_nacional_Mosi-oa-Tunya%2C_Zambia%2C_2018-07-27%2C_DD_24.jpg/3840px-Parque_nacional_Mosi-oa-Tunya%2C_Zambia%2C_2018-07-27%2C_DD_24.jpg',
      caption: 'Mosi-oa-Tunya riverbanks upstream from the chasm',
      aspect: 'wide',
    },
  ],
};

export default detail;
