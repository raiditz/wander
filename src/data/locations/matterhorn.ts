import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('matterhorn')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'The Pyramidal Icon of the Pennine Alps',
  editorialQuote:
    'Four sheer ridges converging toward a 4,478-meter knife-edge summit—nature’s purest architectural silhouette in stone and ice.',
  geographicalOverview: {
    headline: 'Straddling the Continental Divide Between Valais and Aosta',
    paragraphs: [
      'Rising at the head of the Mattertal valley above Zermatt, the Matterhorn marks the frontier between Switzerland and Italy. Unlike sprawling massifs, it stands largely isolated, sculpted by cirque glaciers grinding away from four distinct compass faces.',
      'Geologically, the peak is an exotic rock klippe: its upper pyramid consists of crystalline African continental crust thrust atop European oceanic sediments during the Alpine collision tens of millions of years ago.',
    ],
    coordinatesLabel: '45.9763° N, 7.6586° E',
    biome: 'High Alpine Glacial Massif',
    areaOrScale: '4,478 m Summit · 29 Surrounding 4,000 m Peaks',
  },
  historyAndCulture: {
    headline: 'Golden Age of Alpinism & Car-Free Zermatt',
    era: '1865 – Present',
    paragraphs: [
      'For decades, the Matterhorn was considered unclimbed and unclimbable until Edward Whymper’s seven-man party reached the summit via the Hörnli Ridge on July 14, 1865—a triumph shadowed by a tragic descent rope break that made the mountain world-famous.',
      'At its base, Zermatt preserves an electric-only, car-free alpine character, blending weathered larchwood Valais barns with high-altitude mountain railways like the 1898 Gornergrat cogwheel line.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/1_zermatt_evening_2022.jpg/3840px-1_zermatt_evening_2022.jpg',
  },
  interestingFacts: [
    'The Matterhorn’s top section originally belonged to the African tectonic plate before continental collision folded it over European bedrock.',
    'Riffelsee Lake at 2,757 meters acts as a wind-sheltered mirror capturing the East Face reflection at sunrise.',
    'The Matterhorn Glacier Paradise cableway reaches 3,883 meters, making it Europe’s highest mountain station.',
    'Every summer, local mountain guides replace fixed ropes along the Hörnli Ridge above 4,000 meters.',
  ],
  majorAttractions: [
    {
      title: 'Gornergrat Ridge & Railway',
      subtitle: '3,089 m Panoramic Crest',
      description:
        'Europe’s highest open-air cogwheel railway climbs through larch forests to face 29 peaks above 4,000 meters and the Gorner Glacier.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/2/26/Gornergrat.jpg',
    },
    {
      title: 'Riffelsee Alpine Mirror',
      subtitle: '2,757 m Glacial Tarn',
      description:
        'A calm alpine tarn one stop below Gornergrat famous for crisp morning reflections of the Matterhorn’s East Face.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/1/15/Riffelsee_1.jpg',
    },
    {
      title: 'Zermatt Historic Hinterdorf',
      subtitle: '1,620 m Car-Free Village',
      description:
        'Narrow cobblestone lanes lined with 16th-century larchwood granaries raised on stone mushroom discs to deter rodents.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/1_zermatt_evening_2022.jpg/3840px-1_zermatt_evening_2022.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'July through September opens snow-free alpine trails like the Five Lakes Walk; December through April transforms Zermatt into a 360 km high-alpine ski domain.',
    peakMonths: 'July – August (Alpine trekking) & January – March (Skiing)',
    shoulderMonths: 'June & September – October (Golden larches, clear air)',
    quietMonths: 'May & November (Between-season calm, check lift schedules)',
  },
  weatherAndClimate: {
    climateType: 'High Alpine Tundra',
    summary:
      'Crisp, dry mountain air with rapid afternoon cloud build-up; early mornings consistently offer the clearest views of the summit pyramid.',
    monthly: [
      { month: 'Jan', highC: -1, lowC: -9, rainDays: 9 },
      { month: 'Feb', highC: 0, lowC: -9, rainDays: 8 },
      { month: 'Mar', highC: 3, lowC: -6, rainDays: 9 },
      { month: 'Apr', highC: 7, lowC: -2, rainDays: 9 },
      { month: 'May', highC: 12, lowC: 2, rainDays: 11 },
      { month: 'Jun', highC: 16, lowC: 5, rainDays: 12 },
      { month: 'Jul', highC: 19, lowC: 8, rainDays: 11 },
      { month: 'Aug', highC: 18, lowC: 7, rainDays: 11 },
      { month: 'Sep', highC: 15, lowC: 5, rainDays: 8 },
      { month: 'Oct', highC: 10, lowC: 1, rainDays: 8 },
      { month: 'Nov', highC: 4, lowC: -4, rainDays: 9 },
      { month: 'Dec', highC: 0, lowC: -8, rainDays: 9 },
    ],
  },
  howToReach: {
    nearestHub: 'Zurich (ZRH) or Geneva (GVA) Airport → Visp → Zermatt Rail',
    air: 'International arrivals at Zurich or Geneva connect seamlessly via Swiss Federal Railways (SBB) in ~3.5 hours.',
    overland: 'Private vehicles park at Täsch; the Matterhorn Gotthard Bahn shuttle train brings you into car-free Zermatt in 12 minutes.',
    localTransit: 'Walkable village layout supplemented by quiet electric buses, horse carriages, and mountain gondolas.',
  },
  suggestedItinerary: {
    duration: '3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Zermatt Arrival & Sunnegga Alpenglow',
        summary: 'Explore Zermatt’s Hinterdorf wooden barns and take the funicular up to Sunnegga for sunset on the East Face.',
      },
      {
        day: 'Day 02',
        title: 'Gornergrat & Five Lakes Trail',
        summary: 'Catch the first cogwheel train to Gornergrat, walk down past Riffelsee, and traverse the Five Lakes panoramic trail.',
      },
      {
        day: 'Day 03',
        title: 'Glacier Paradise & Hörnli Approach',
        summary: 'Ascend to 3,883 m at Klein Matterhorn or hike from Schwarzsee toward Hörnlihütte base camp.',
      },
    ],
  },
  travelTips: [
    'Catch the earliest train or check live peak webcams at 6:30 AM—clouds frequently wrap the summit by midday.',
    'Carry windproof layers even in July; temperatures drop roughly 6.5°C per 1,000 meters of elevation gain.',
    'A Swiss Half Fare Card pays for itself on the Gornergrat and Glacier Paradise mountain lines.',
    'Hydrate well during your first 24 hours to acclimatize smoothly above 3,000 meters.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/Matterhorn_from_Domh%C3%BCtte_-_2.jpg',
      caption: 'Pyramidal granite and snow facets catching alpine morning sun',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/1_zermatt_evening_2022.jpg/3840px-1_zermatt_evening_2022.jpg',
      caption: 'Lantern-warmed Zermatt nestled beneath the shadowy peak at dusk',
      aspect: 'square',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Gornergrat.jpg',
      caption: 'High ridge observatory overlooking the Monte Rosa glacier massif',
      aspect: 'wide',
    },
  ],
};

export default detail;
