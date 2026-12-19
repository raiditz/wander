import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('grand-canyon')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Two Billion Years Written in Red Sandstone',
  editorialQuote:
    'Standing on the canyon rim, you don’t merely look across space—you peer straight down through nearly two billion years of Earth’s stone memory.',
  geographicalOverview: {
    headline: 'Tectonic Uplift & Colorado River Incision',
    paragraphs: [
      'Carving 446 kilometers across northern Arizona’s Colorado Plateau, the Grand Canyon plunges up to 1,857 meters deep and stretches up to 29 kilometers wide from rim to rim.',
      'Over the last five to six million years, as the plateau rose thousands of feet, the Colorado River sliced steadily downward through horizontal Paleozoic limestone, crimson Supai sandstone, and down into Precambrian Vishnu Basement Rocks forged 1.75 billion years ago.',
    ],
    coordinatesLabel: '36.1069° N, 112.1129° W',
    biome: 'High Desert Pine Rim to Inner Sonoran Gorge',
    areaOrScale: '446 km Long · 1,857 m Max Depth',
  },
  historyAndCulture: {
    headline: 'Ancestral Puebloan Granaries & River Expeditions',
    era: '10,000 BCE – Present',
    paragraphs: [
      'Eleven Native American nations—including the Havasupai, Hualapai, Navajo, and Hopi—maintain deep ancestral, spiritual, and living ties to the canyon’s inner terraces, cliff granaries, and sacred springs.',
      'In 1869, one-armed Civil War veteran John Wesley Powell led wooden dories through the uncharted rapids of the Green and Colorado rivers, completing the first documented expedition through the entire chasm.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Horseshoe_Bend_13_February_2023.jpg/3840px-Horseshoe_Bend_13_February_2023.jpg',
  },
  interestingFacts: [
    'Temperatures at the inner Phantom Ranch river floor routinely run 14°C (25°F) hotter than the 2,100-meter South Rim.',
    'Because of the huge elevation drop, descending from rim to river crosses five distinct climate zones—equivalent to walking from Canada to northern Mexico.',
    'The North Rim stands 300 meters higher than the South Rim and closes every winter due to heavy snow.',
    'Bright sunlight shifts the canyon walls continuously from violet dawn through golden noon to fiery iron-oxide dusk.',
  ],
  majorAttractions: [
    {
      title: 'South Kaibab & Bright Angel Trails',
      subtitle: 'Rim-to-River Descent',
      description:
        'Iconic inner-canyon trails dropping along dramatic open ridgelines like Ooh Aah Point and Cedar Ridge toward the Colorado River.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/3/31/Canyon_River_Tree_%28165872763%29.jpeg',
    },
    {
      title: 'Horseshoe Bend & Glen Canyon',
      subtitle: 'Upstream River Meander',
      description:
        'A sweeping 270-degree entrenched meander where the emerald Colorado River loops tightly around a Navajo sandstone bluff.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Grand_Canyon_Horseshoe_Bend.jpg/3840px-Grand_Canyon_Horseshoe_Bend.jpg',
    },
    {
      title: 'Havasu Canyon Travertine Falls',
      subtitle: 'Havasupai Reservation',
      description:
        'Calcium-carbonate mineral water painting desert canyon travertine pools electric blue-green beneath crimson cliffs.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/4/41/New_havasu_falls.JPG',
    },
  ],
  bestTimeToVisit: {
    summary:
      'April–May and September–October pair mild rim air with manageable inner-canyon hiking temperatures and open North Rim access.',
    peakMonths: 'April – May & September – October',
    shoulderMonths: 'March & November (Crisp air, fewer shuttles)',
    quietMonths: 'December – February (Snow-dusted South Rim ledges, quiet trails)',
  },
  weatherAndClimate: {
    climateType: 'Semi-Arid High Plateau (Rim) / Desert (Inner Gorge)',
    summary:
      'Clear high-desert skies over 300 days a year; summer monsoon storms bring dramatic afternoon lightning over the plateau in July and August.',
    monthly: [
      { month: 'Jan', highC: 5, lowC: -7, rainDays: 5 },
      { month: 'Feb', highC: 7, lowC: -6, rainDays: 5 },
      { month: 'Mar', highC: 11, lowC: -3, rainDays: 5 },
      { month: 'Apr', highC: 16, lowC: 1, rainDays: 3 },
      { month: 'May', highC: 21, lowC: 5, rainDays: 3 },
      { month: 'Jun', highC: 27, lowC: 10, rainDays: 2 },
      { month: 'Jul', highC: 29, lowC: 13, rainDays: 7 },
      { month: 'Aug', highC: 28, lowC: 13, rainDays: 8 },
      { month: 'Sep', highC: 24, lowC: 9, rainDays: 4 },
      { month: 'Oct', highC: 18, lowC: 3, rainDays: 3 },
      { month: 'Nov', highC: 11, lowC: -2, rainDays: 4 },
      { month: 'Dec', highC: 6, lowC: -6, rainDays: 5 },
    ],
  },
  howToReach: {
    nearestHub: 'Flagstaff Pulliam (FLG), Phoenix Sky Harbor (PHX), or Las Vegas (LAS)',
    air: 'Phoenix and Las Vegas lie roughly 3.5 to 4.5 hours by road from the South Rim.',
    overland: 'Historic Grand Canyon Railway runs daily from Williams, Arizona directly to the South Rim depot.',
    localTransit: 'Free Park Shuttle buses connect Hermit Road, Market Plaza, and South Kaibab trailhead seamlessly.',
  },
  suggestedItinerary: {
    duration: '3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Desert View Watchtower & Rim Walk',
        summary: 'Enter via the East Entrance along Desert View Drive and catch sunset from Hopi Point along Hermit Road.',
      },
      {
        day: 'Day 02',
        title: 'Sunrise Descent on South Kaibab',
        summary: 'Hike down to Ooh Aah Point or Skeleton Point at dawn, watching shadows retreat across the inner gorge.',
      },
      {
        day: 'Day 03',
        title: 'Page & Horseshoe Bend Extension',
        summary: 'Continue northeast along the Colorado River corridor toward Horseshoe Bend and slot canyons.',
      },
    ],
  },
  travelTips: [
    'Remember hiking down is optional—hiking back up is mandatory. Never attempt rim-to-river-and-back in one day.',
    'Start below-rim hikes before dawn in warmer months and carry salty snacks alongside water.',
    'East Rim viewpoints like Lipan Point reveal the broadest stretches of the Colorado River from above.',
    'Stay after sunset—Grand Canyon is an International Dark Sky Park with razor-sharp Milky Way views.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/31/Canyon_River_Tree_%28165872763%29.jpeg',
      caption: 'Layered sandstone walls dropping toward the Colorado River',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Grand_Canyon_Horseshoe_Bend.jpg/3840px-Grand_Canyon_Horseshoe_Bend.jpg',
      caption: 'Wide panoramic sweep of the Colorado River’s Horseshoe Bend',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/41/New_havasu_falls.JPG',
      caption: 'Turquoise travertine cascades inside Havasu Canyon',
      aspect: 'tall',
    },
  ],
};

export default detail;
