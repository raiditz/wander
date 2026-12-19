import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('zhangjiajie')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Floating Quartzite Pillars of Wulingyuan',
  editorialQuote:
    'When morning mist floods the deep ravines of Wulingyuan, three thousand sheer sandstone needles drift like islands in a silver sea.',
  geographicalOverview: {
    headline: 'A Forest of Erosion-Carved Quartz Sandstone Towers',
    paragraphs: [
      'Located in northwestern Hunan Province within the Wulingyuan Scenic Area, Zhangjiajie’s iconic pillar landscape formed over 380 million years when Devonian quartz-sandstone sea beds uplifted and fractured along vertical tectonic joints.',
      'Subtropical rains, freeze-thaw cycles, and root wedging eroded the softer horizontal seams, leaving more than 3,100 sheer, flat-topped quartzite towers rising up to 200 meters straight from subtropical fern valleys.',
    ],
    coordinatesLabel: '29.3270° N, 110.4342° E',
    biome: 'Subtropical Montane Quartz-Sandstone Forest',
    areaOrScale: '264 sq km Wulingyuan Reserve · 3,100+ Pillars',
  },
  historyAndCulture: {
    headline: 'Tujia Mountain Homeland & China’s First Forest Park',
    era: '1982 (First National Forest Park) – Present',
    paragraphs: [
      'For centuries, the steep valleys sheltered Tujia, Miao, and Bai minority communities who farmed terraced slopes and sang antiphonal folk songs across misty gorges.',
      'Established in 1982 as China’s very first National Forest Park and inscribed by UNESCO in 1992, Wulingyuan later captured global imagination as the visual inspiration for floating mountain landscapes in modern cinema.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/4/45/Tianmen_38330-Zhangjiajie_%2849047525877%29.jpg',
  },
  interestingFacts: [
    'Unlike karst limestone peaks in Guilin, Zhangjiajie’s spires are made of hard quartz sandstone resistant to chemical dissolution.',
    'The Bailong Elevator scales a sheer 326-meter cliff face in 88 seconds—recognized as the world’s tallest outdoor lift.',
    'Tianmen Cave (“Heaven’s Gate”) is a natural 131-meter-high limestone arch perched near the summit of Tianmen Mountain.',
    'The mountain park preserves giant salamanders, golden pheasants, and dove trees dating back to the Tertiary geological era.',
  ],
  majorAttractions: [
    {
      title: 'Tianzi Mountain & Yuanjiajie',
      subtitle: 'Imperial Brush Peaks',
      description:
        'High ridge overlooks above hundreds of pine-crowned stone spires rising cleanly from drifting valley cloud layers.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/3840px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
    },
    {
      title: 'Tianmen Mountain & Heaven’s Gate',
      subtitle: '7.45 km Cableway Ascent',
      description:
        'Dramatic cliff-hugging walkways and 999 stone steps climbing directly through a colossal natural mountain archway.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/4/45/Tianmen_38330-Zhangjiajie_%2849047525877%29.jpg',
    },
    {
      title: 'Golden Whip Stream (Jinbianxi)',
      subtitle: '7.5 km Valley Floor Walk',
      description:
        'Mossy emerald canyon floor footpath winding past crystal pools at the towering base of the sandstone spires.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/3840px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'April–May and September–November offer comfortable hiking air, vibrant foliage, and the dramatic morning cloud inversions after light rain.',
    peakMonths: 'April – May & September – October',
    shoulderMonths: 'March & November (Crisp air, fewer tour groups)',
    quietMonths: 'December – February (Rime frost & snowy sandstone spires)',
  },
  weatherAndClimate: {
    climateType: 'Humid Subtropical Mountain',
    summary:
      'Abundant humidity creates frequent sea-of-clouds phenomena; summit ridges run 5–8°C cooler than Zhangjiajie city below.',
    monthly: [
      { month: 'Jan', highC: 9, lowC: 2, rainDays: 10 },
      { month: 'Feb', highC: 11, lowC: 4, rainDays: 11 },
      { month: 'Mar', highC: 16, lowC: 8, rainDays: 13 },
      { month: 'Apr', highC: 22, lowC: 13, rainDays: 14 },
      { month: 'May', highC: 26, lowC: 17, rainDays: 15 },
      { month: 'Jun', highC: 29, lowC: 21, rainDays: 14 },
      { month: 'Jul', highC: 33, lowC: 24, rainDays: 12 },
      { month: 'Aug', highC: 32, lowC: 24, rainDays: 11 },
      { month: 'Sep', highC: 28, lowC: 19, rainDays: 10 },
      { month: 'Oct', highC: 22, lowC: 14, rainDays: 11 },
      { month: 'Nov', highC: 17, lowC: 9, rainDays: 9 },
      { month: 'Dec', highC: 11, lowC: 4, rainDays: 8 },
    ],
  },
  howToReach: {
    nearestHub: 'Zhangjiajie Hehua Airport (DYG) & Zhangjiajie West High-Speed Rail',
    air: 'Direct domestic flights link DYG with Shanghai, Beijing, Guangzhou, and Chengdu.',
    overland: 'High-speed trains connect Changsha South to Zhangjiajie West in ~2 hours.',
    localTransit: 'Eco-buses circulate freely inside Wulingyuan Park; stay near the East (Wulingyuan) Gate for quick trail access.',
  },
  suggestedItinerary: {
    duration: '3 – 4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Yuanjiajie & Tianzi Ridge',
        summary: 'Ride the Bailong Elevator into the upper spire plateau, hike Avatar Hallelujah Mountain overlooks, and descend via Tianzi cable car.',
      },
      {
        day: 'Day 02',
        title: 'Golden Whip Stream & Yangjiajie',
        summary: 'Walk the shaded canyon floor along Golden Whip Stream before ascending Yangjiajie’s wilder stone wall ridges.',
      },
      {
        day: 'Day 03',
        title: 'Tianmen Mountain & Cliff Walk',
        summary: 'Take the 30-minute urban cableway above town straight to Tianmen’s skywalk and Heaven’s Gate arch.',
      },
    ],
  },
  travelTips: [
    'Multi-day park tickets remain valid for four consecutive days—book timed morning entry slots in advance.',
    'Check the mountain weather after overnight rain: that is the golden window for sea-of-clouds photography.',
    'Walk from Tianzi down toward Laowuchang or Yangjiajie to escape main shuttle viewing decks.',
    'Pack lightweight rain shells and grippy shoes for damp stone staircases.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/3840px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
      caption: 'Quartz-sandstone spires emerging through Tianzi valley mist',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Tianmen_38330-Zhangjiajie_%2849047525877%29.jpg',
      caption: 'Sheer limestone battlements and winding mountain passes of Tianmen',
      aspect: 'wide',
    },
  ],
};

export default detail;
