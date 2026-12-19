import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('kyoto')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Imperial Sanctuary of Shrines, Cedar & Bamboo',
  editorialQuote:
    'In Kyoto, a thousand years of wooden joinery, raked gravel, and mossy cedar forest move in quiet cadence with four distinct seasons.',
  geographicalOverview: {
    headline: 'A Mountain-Ringed Basin Shaped by Three Rivers',
    paragraphs: [
      'Nestled within the Yamashiro Basin in central Honshu, Kyoto is enclosed on three sides by the forested Higashiyama, Kitayama, and Nishiyama ridges, opening southward along the Kamo and Katsura rivers.',
      'This sheltered horseshoe geography creates mist-draped mornings in Arashiyama’s western bamboo groves and feeds pure mountain spring water essential to Kyoto’s centuries-old tea houses, moss gardens, and temple wells.',
    ],
    coordinatesLabel: '35.0116° N, 135.7681° E',
    biome: 'Temperate Broadleaf & Cedar Basin',
    areaOrScale: '827 sq km Basin · 1,600+ Temples & 400 Shrines',
  },
  historyAndCulture: {
    headline: 'Eleven Centuries as Japan’s Cultural Heart',
    era: '794 – 1868 CE (Heian to Edo Periods)',
    paragraphs: [
      'Founded in 794 CE as Heian-kyō (“Capital of Peace and Tranquility”), Kyoto served as Japan’s imperial seat for over a millennium. Inside its orthogonal grid rose Zen monastery gardens, Noh theater, kaiseki cuisine, and Nishijin silk weaving.',
      'Spared large-scale wartime destruction, Kyoto retains entire preserved wooden districts like Gion and Higashiyama, alongside 17 UNESCO-listed sanctuaries ranging from Kiyomizu-dera’s nail-free timber stage to Kinkaku-ji’s gold-leaf pavilion.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/3/3c/Kiyomizu.jpg',
  },
  interestingFacts: [
    'Kiyomizu-dera’s 13-meter-tall wooden veranda was engineered in the 17th century using interlocking zelkova pillars without a single nail.',
    'Over 10,000 vermilion torii gates wind four kilometers up forested Mount Inari at Fushimi Inari-taisha.',
    'Arashiyama’s tall mōsō bamboo stalks produce a recognized acoustic “soundscape” preserved by Japan’s Ministry of the Environment.',
    'Kyoto’s Kamo River has nourished traditional Yuzen silk-dyeing workshops for centuries thanks to its soft mineral profile.',
  ],
  majorAttractions: [
    {
      title: 'Fushimi Inari-taisha',
      subtitle: 'Sacred Mount Inari Trails',
      description:
        'A mountain-spanning Shinto shrine famed for thousands of closely spaced vermilion torii tunnels ascending cedar woodland.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/3840px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
    },
    {
      title: 'Arashiyama Bamboo & Katsura Gorge',
      subtitle: 'Western Mountain Foothills',
      description:
        'Soaring green bamboo corridors beside Tenryū-ji’s 14th-century landscape garden and the wooden Togetsukyō Bridge.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Arashiyama%2C_Part_II_-_Arashiyama7534.jpg/3840px-Arashiyama%2C_Part_II_-_Arashiyama7534.jpg',
    },
    {
      title: 'Kiyomizu-dera & Higashiyama',
      subtitle: 'Eastern Slope Heritage',
      description:
        'Elevated timber temple stage overlooking maple valleys, linked to stone-paved lanes of Ninenzaka and Sannenzaka.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/3/3c/Kiyomizu.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Late March–early April brings cherry blossoms along the Philosopher’s Path; mid-November transforms temple gardens in scarlet Japanese maple.',
    peakMonths: 'Late March – April (Sakura) & November (Autumn foliage)',
    shoulderMonths: 'May (Fresh green moss) & October (Crisp skies)',
    quietMonths: 'January – February (Snow-dusted shrines & tranquil alleys)',
  },
  weatherAndClimate: {
    climateType: 'Humid Subtropical Basin',
    summary:
      'Crisp, clear winters and warm humid summers inside the mountain bowl, punctuated by exhilaratingly clear spring and autumn transitions.',
    monthly: [
      { month: 'Jan', highC: 9, lowC: 1, rainDays: 7 },
      { month: 'Feb', highC: 10, lowC: 1, rainDays: 7 },
      { month: 'Mar', highC: 14, lowC: 4, rainDays: 10 },
      { month: 'Apr', highC: 20, lowC: 9, rainDays: 9 },
      { month: 'May', highC: 25, lowC: 14, rainDays: 10 },
      { month: 'Jun', highC: 28, lowC: 19, rainDays: 12 },
      { month: 'Jul', highC: 32, lowC: 23, rainDays: 12 },
      { month: 'Aug', highC: 33, lowC: 24, rainDays: 9 },
      { month: 'Sep', highC: 29, lowC: 20, rainDays: 10 },
      { month: 'Oct', highC: 23, lowC: 13, rainDays: 8 },
      { month: 'Nov', highC: 17, lowC: 8, rainDays: 7 },
      { month: 'Dec', highC: 12, lowC: 3, rainDays: 6 },
    ],
  },
  howToReach: {
    nearestHub: 'Kansai International Airport (KIX) & Kyoto Station',
    air: 'The Haruka Limited Express connects Kansai Airport directly to Kyoto Station in 75 minutes.',
    overland: 'Tokaido Shinkansen bullet trains glide from Tokyo Station to Kyoto in 2 hours 15 minutes beneath Mount Fuji.',
    localTransit: 'ICOCA/Suica tap cards cover JR local trains (Inari, Saga-Arashiyama), Kyoto Subway lines, and municipal buses.',
  },
  suggestedItinerary: {
    duration: '4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Dawn at Fushimi Inari & Higashiyama',
        summary: 'Ascend Mount Inari’s torii path at 6:30 AM, then walk through Kiyomizu-dera down to lantern-lit Gion.',
      },
      {
        day: 'Day 02',
        title: 'Arashiyama Bamboo & Moss Temples',
        summary: 'Enter the bamboo grove at sunrise, tour Tenryū-ji gardens, and row along the emerald Katsura River.',
      },
      {
        day: 'Day 03',
        title: 'Philosopher’s Path & Kinkaku-ji',
        summary: 'Stroll the canal beneath Nanzen-ji aqueducts to Ginkaku-ji before visiting the Golden Pavilion.',
      },
    ],
  },
  travelTips: [
    'Fushimi Inari and Arashiyama Bamboo Grove never close—visiting before 7:30 AM transforms them into private sanctuaries.',
    'Keep quiet and skip photography inside marked private residential lanes of Gion.',
    'Take the JR Sagano Line rather than buses to reach Arashiyama in 17 minutes without traffic.',
    'Book a seasonal Uji matcha tea ceremony in a wooden machiya townhouse.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/3840px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
      caption: 'Lantern-lit corridor of vermilion torii gates on Mount Inari',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Arashiyama%2C_Part_II_-_Arashiyama7534.jpg/3840px-Arashiyama%2C_Part_II_-_Arashiyama7534.jpg',
      caption: 'Emerald valley views above Arashiyama and the Katsura River',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Golden_Pavilion_Kinkaku-ji_water_mirror_2024.jpg/3840px-Golden_Pavilion_Kinkaku-ji_water_mirror_2024.jpg',
      caption: 'Gold-leaf Kinkaku-ji reflected in Mirror Pond',
      aspect: 'tall',
    },
  ],
};

export default detail;
