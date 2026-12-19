import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('machu-picchu')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Andean Cloud-Forest Citadel of the Incas',
  editorialQuote:
    'Granite blocks cut without mortar lock into the mountain saddle like natural bedrock, suspended between cloud forest and sky.',
  geographicalOverview: {
    headline: 'A Granite Saddle Encircled by the Urubamba Bend',
    paragraphs: [
      'Perched at 2,430 meters on a narrow tectonic ridge between the twin peaks of Huayna Picchu and Machu Picchu Mountain, the citadel sits where the high snow-capped Andes tumble steeply into the humid Amazonian cloud forest.',
      'Three sides of the ridge drop almost vertically for 450 meters into a sweeping horseshoe bend of the Urubamba (Vilcanota) River, wrapping the ruins in natural defensive moats and morning mist.',
    ],
    coordinatesLabel: '13.1631° S, 72.5450° W',
    biome: 'Tropical Montane Cloud Forest',
    areaOrScale: '32,592-Hectare Sanctuary · 2,430 m Elevation',
  },
  historyAndCulture: {
    headline: 'Royal Retreat of Emperor Pachacuti & Living Quechua Heritage',
    era: 'c. 1450 – 1532 CE',
    paragraphs: [
      'Constructed around 1450 CE during the reign of Inca ruler Pachacuti, Machu Picchu functioned as an astronomical sanctuary, agricultural laboratory, and royal estate linked to Cusco by stone-paved Qhapaq Ñan mountain highways.',
      'Because Spanish conquistadors never reached its secluded cloud-forest ridge, Machu Picchu escaped colonial dismantling, preserving its polished ashlar temples, Intihuatana solar stone, and terraced irrigation channels until Hiram Bingham’s 1911 expedition publicized it worldwide.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/4/43/Peru_Machu_Picchu_Sunrise.jpg',
  },
  interestingFacts: [
    'Inca stonemasons shaped granite blocks via ashlar dry-stone fitting so tight not even a credit card fits between stones—allowing walls to “dance” and resettle during earthquakes.',
    'Sixty percent of Machu Picchu’s engineering lies underground: deep stone drainage layers channel heavy mountain rainfall away from terraces so the citadel never slides.',
    'Huayna Picchu (“Young Peak”) hides the Temple of the Moon built inside a natural granite cave along its north face.',
    'Orchidologists have cataloged over 400 native orchid species across the surrounding Historic Sanctuary.',
  ],
  majorAttractions: [
    {
      title: 'Upper Terraces & Guardhouse Vista',
      subtitle: 'Classic Citadel Panorama',
      description:
        'Stepped agricultural terraces overlooking the Temple of the Sun, Sacred Plaza, and jagged granite pyramid of Huayna Picchu.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/3840px-Machu_Picchu%2C_2023_%28012%29.jpg',
    },
    {
      title: 'Huayna Picchu & Sun Gate (Inti Punku)',
      subtitle: 'Sacred High Overlooks',
      description:
        'Steep Inca stone staircases ascending 270 meters above the citadel or tracing the final ridge of the Classic Inca Trail.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/4/43/Peru_Machu_Picchu_Sunrise.jpg',
    },
    {
      title: 'Sacred Valley (Ollantaytambo & Moray)',
      subtitle: 'Urubamba River Corridor',
      description:
        'Living Inca stone towns, concentric agricultural test terraces, and dazzling salt pans lining the approach from Cusco.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/0/08/Urubamba_-_Valle_Sagrado_3.JPG',
    },
  ],
  bestTimeToVisit: {
    summary:
      'May through September brings crisp, dry Andean sunshine ideal for photography and trekking; April and October offer verdant hills with softer crowds.',
    peakMonths: 'May – September (Dry season, clear mountain skies)',
    shoulderMonths: 'April & October – November (Lush cloud forest, quieter trails)',
    quietMonths: 'December – March (Dramatic clouds & rain; Inca Trail closes every February)',
  },
  weatherAndClimate: {
    climateType: 'Subtropical Highland Cloud Forest',
    summary:
      'Milder and more humid than high-altitude Cusco (3,399 m), with cool misty dawns warming into bright midday mountain light.',
    monthly: [
      { month: 'Jan', highC: 20, lowC: 10, rainDays: 20 },
      { month: 'Feb', highC: 20, lowC: 10, rainDays: 19 },
      { month: 'Mar', highC: 20, lowC: 10, rainDays: 18 },
      { month: 'Apr', highC: 21, lowC: 9, rainDays: 11 },
      { month: 'May', highC: 21, lowC: 7, rainDays: 6 },
      { month: 'Jun', highC: 20, lowC: 6, rainDays: 4 },
      { month: 'Jul', highC: 20, lowC: 5, rainDays: 4 },
      { month: 'Aug', highC: 21, lowC: 7, rainDays: 5 },
      { month: 'Sep', highC: 21, lowC: 8, rainDays: 9 },
      { month: 'Oct', highC: 22, lowC: 9, rainDays: 13 },
      { month: 'Nov', highC: 21, lowC: 10, rainDays: 14 },
      { month: 'Dec', highC: 20, lowC: 10, rainDays: 17 },
    ],
  },
  howToReach: {
    nearestHub: 'Cusco Alejandro Velasco Astete Airport (CUZ) → Ollantaytambo Rail',
    air: 'Frequent 75-minute flights link Lima (LIM) across the Andes to Cusco.',
    overland: 'Spend 1–2 nights acclimatizing in the lower Sacred Valley (Ollantaytambo at 2,792 m), then board the panoramic train along the Urubamba River to Aguas Calientes.',
    localTransit: 'Official Consettur eco-buses climb the switchbacks from Aguas Calientes to the citadel gate in 25 minutes.',
  },
  suggestedItinerary: {
    duration: '4 Days (with Sacred Valley)',
    days: [
      {
        day: 'Day 01',
        title: 'Acclimatize in the Sacred Valley',
        summary: 'Descend directly from Cusco airport to Pisac or Ollantaytambo to sleep comfortably below 2,900 meters.',
      },
      {
        day: 'Day 02',
        title: 'River Train & Aguas Calientes',
        summary: 'Tour Ollantaytambo fortress before gliding down the Urubamba gorge by rail into cloud-forest Aguas Calientes.',
      },
      {
        day: 'Day 03',
        title: 'Circuit 2 & Huayna Picchu Summit',
        summary: 'Enter Machu Picchu on the morning Circuit 2 panorama route and climb Huayna Picchu’s ancient stone stairs.',
      },
    ],
  },
  travelTips: [
    'Book official Circuit 2 tickets (plus Huayna Picchu if desired) 3–4 months ahead—circuits are strictly one-way and capacity-capped.',
    'Sleep in the Sacred Valley before ascending to Cusco to minimize altitude fatigue.',
    'Pack both a breathable rain shell and high-SPF sunscreen—mountain weather flips from cloudburst to intense UV in minutes.',
    'Leave hiking poles with metal tips at hotel storage; only rubber-tipped canes for medical need are permitted inside.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/3840px-Machu_Picchu%2C_2023_%28012%29.jpg',
      caption: 'Full granite citadel cradled beneath Huayna Picchu',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/43/Peru_Machu_Picchu_Sunrise.jpg',
      caption: 'First golden shafts breaking through Andean morning mist',
      aspect: 'tall',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Urubamba_-_Valle_Sagrado_3.JPG',
      caption: 'Terraced agricultural slopes along the Sacred Valley',
      aspect: 'wide',
    },
  ],
};

export default detail;
