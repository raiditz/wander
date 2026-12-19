import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('iguazu-falls')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Amphitheater of 275 Subtropical Cataracts',
  editorialQuote:
    'Spanning nearly three kilometers of emerald rainforest, the Iguazu River shatters into 275 leaping waterfalls swallowed by mist and rainbows.',
  geographicalOverview: {
    headline: 'Volcanic Basalt Shelves Cutting Through Paraná Atlantic Forest',
    paragraphs: [
      'Positioned along the tri-border frontier of Argentina, Brazil, and Paraguay, the Iguazu River widens across a volcanic basalt plateau before plunging 82 meters down a horseshoe-shaped escarpment into a deep river canyon.',
      'Unlike a single sheer drop, the crescent brink spans 2.7 kilometers, splitting the torrent across dozens of lushly forested river islands into 150 to 300 distinct cataracts depending on seasonal rainfall.',
    ],
    coordinatesLabel: '25.6953° S, 54.4367° W',
    biome: 'Subtropical Atlantic Rainforest & Basalt Gorge',
    areaOrScale: '2.7 km Wide · 275 Cascades · 82 m Garganta del Diablo',
  },
  historyAndCulture: {
    headline: 'Guaraní Legends of Big Water & Dual National Parks',
    era: 'Pre-Columbian – Present',
    paragraphs: [
      'In the Guaraní language, Yguazú literally translates to “Great Water.” Legend recounts how the serpent god Boi split the earth in fury, creating the chasm that forever separated fleeing lovers Tarobá and Naipí into roaring water and eternal rock.',
      'Both Argentina (1934) and Brazil (1939) protected twin UNESCO-listed national parks safeguarding one of the last intact remnants of Upper Paraná Atlantic Forest, home to jaguars, toucans, and morpho butterflies.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg/1280px-CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg',
  },
  interestingFacts: [
    'At Garganta del Diablo (Devil’s Throat), nearly half of the entire river’s volume funnels into a narrow U-shaped basalt abyss.',
    'Because of constant tropical sunlight and airborne mist, double and even triple circular rainbows hang continuously above the gorge.',
    'Great Dusky Swifts nest directly on wet vertical cliff faces behind the curtains of falling water to evade predators.',
    'Argentina holds roughly 80% of the cascades (intimate walkway trails), while Brazil delivers the sweeping panoramic amphitheater view.',
  ],
  majorAttractions: [
    {
      title: 'Garganta del Diablo (Devil’s Throat)',
      subtitle: '82 m Thundering Abyss',
      description:
        'A 1.1 km steel catwalk crossing calm braided river channels straight to the roaring lip of the deepest cataract.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg/1280px-CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg',
    },
    {
      title: 'Upper & Lower Argentine Circuits',
      subtitle: 'Immersion Inside the Mist',
      description:
        'Elevated rainforest trails weaving directly atop and beneath dozens of cascading curtains filled with orchids and toucans.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Iguazu_National_Park_Falls.jpg/1280px-Iguazu_National_Park_Falls.jpg',
    },
    {
      title: 'Brazilian Panoramic Walkway',
      subtitle: 'Wide Canyon Amphitheater',
      description:
        'Sweeping 1.2 km riverside trail ending on a jutting spray-soaked deck inside the heart of Devil’s Throat.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/9/91/Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'March–May and August–October balance comfortable subtropical temperatures with reliable river flow and crisp rainbow visibility.',
    peakMonths: 'December – February (Peak water volume, hot humid jungle)',
    shoulderMonths: 'March – May & August – October (Ideal trails & photography)',
    quietMonths: 'June – July (Cooler dry mornings, clearer emerald drops)',
  },
  weatherAndClimate: {
    climateType: 'Humid Subtropical Rainforest',
    summary:
      'Warm year-round with lush afternoon showers and high humidity inside the mist-drenched canyon.',
    monthly: [
      { month: 'Jan', highC: 32, lowC: 21, rainDays: 12 },
      { month: 'Feb', highC: 31, lowC: 21, rainDays: 11 },
      { month: 'Mar', highC: 30, lowC: 19, rainDays: 10 },
      { month: 'Apr', highC: 27, lowC: 16, rainDays: 9 },
      { month: 'May', highC: 23, lowC: 13, rainDays: 8 },
      { month: 'Jun', highC: 22, lowC: 11, rainDays: 8 },
      { month: 'Jul', highC: 22, lowC: 11, rainDays: 7 },
      { month: 'Aug', highC: 25, lowC: 12, rainDays: 7 },
      { month: 'Sep', highC: 26, lowC: 14, rainDays: 9 },
      { month: 'Oct', highC: 28, lowC: 17, rainDays: 11 },
      { month: 'Nov', highC: 30, lowC: 18, rainDays: 10 },
      { month: 'Dec', highC: 31, lowC: 20, rainDays: 11 },
    ],
  },
  howToReach: {
    nearestHub: 'Puerto Iguazú (IGR, Argentina) & Foz do Iguaçu (IGU, Brazil)',
    air: 'Frequent 1h 50m domestic flights connect Buenos Aires (AEP) to IGR and São Paulo/Rio to IGU.',
    overland: 'Cross-border taxis and buses traverse the Tancredo Neves Bridge smoothly between both national parks.',
    localTransit: 'Eco-trains carry visitors to Garganta del Diablo inside Argentina’s park; shuttle buses run through Brazil’s park.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Argentine Park: Devil’s Throat & Circuits',
        summary: 'Catch the first 8:00 AM eco-train to Garganta del Diablo, then explore the Upper and Lower Rainforest Trails.',
      },
      {
        day: 'Day 02',
        title: 'Brazilian Panorama & Macuco Safari',
        summary: 'Cross to Foz do Iguaçu for the sweeping canyon panorama and optional zodiac boat ride to the base of the falls.',
      },
    ],
  },
  travelTips: [
    'Dedicate one full day to the Argentine side and one half-day to the Brazilian side—they showcase totally different perspectives.',
    'Pack waterproof phone pouches and quick-dry clothing; spray at the lower walkways feels like heavy rain.',
    'Do not feed coatis near picnic pavilions—keep food sealed tightly inside backpacks.',
    'Bring your physical passport when crossing between Puerto Iguazú and Foz do Iguaçu.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Iguazu_National_Park_Falls.jpg/1280px-Iguazu_National_Park_Falls.jpg',
      caption: 'Tiered cascades spilling across lush subtropical islands',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg/1280px-CATARATAS_DEL_IGUAZU._GARGANTA_DEL_DIABLO.jpg',
      caption: 'Rising mist plume above Garganta del Diablo',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg',
      caption: 'Aerial sweep of the 2.7-kilometer crescent cataract line',
      aspect: 'wide',
    },
  ],
};

export default detail;
