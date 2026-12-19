import type { ContinentId, DestinationSummary, ExplorationMode } from '../types/wander';

export const DESTINATIONS_INDEX: DestinationSummary[] = [
  // EUROPE
  {
    id: 'santorini',
    slug: 'santorini',
    name: 'Santorini Caldera',
    country: 'Greece',
    countryId: '300',
    continentId: 'europe',
    region: 'Cyclades, Aegean Sea',
    coords: { lat: 36.3932, lng: 25.4615 },
    elevation: '300 m cliff rim',
    categories: ['beaches', 'landmarks', 'historical'],
    primaryCategory: 'beaches',
    shortIntro:
      'Crescent-shaped volcanic caldera crowned by whitewashed cliffside villages above deep cobalt Aegean waters.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Oia_sunset_-_panoramio_%282%29.jpg/3840px-Oia_sunset_-_panoramio_%282%29.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Oia_sunset_-_panoramio_%282%29.jpg/330px-Oia_sunset_-_panoramio_%282%29.jpg',
    quickFacts: [
      { label: 'Formation', value: 'Minoan Eruption (~1600 BCE)' },
      { label: 'Caldera Depth', value: 'Up to 400 m' },
      { label: 'Best Light', value: 'Golden Hour in Oia' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'matterhorn',
    slug: 'matterhorn',
    name: 'Zermatt & The Matterhorn',
    country: 'Switzerland',
    countryId: '756',
    continentId: 'europe',
    region: 'Valais, Pennine Alps',
    coords: { lat: 45.9763, lng: 7.6586 },
    elevation: '4,478 m',
    categories: ['mountains', 'hiking', 'landmarks'],
    primaryCategory: 'mountains',
    shortIntro:
      'Chiseled four-faced pyramidal horn rising above car-free alpine meadows and high-altitude glaciers.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/6/60/Matterhorn_from_Domh%C3%BCtte_-_2.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Matterhorn_from_Domh%C3%BCtte_-_2.jpg/330px-Matterhorn_from_Domh%C3%BCtte_-_2.jpg',
    quickFacts: [
      { label: 'Summit', value: '4,478 m (14,692 ft)' },
      { label: 'First Ascent', value: '14 July 1865' },
      { label: 'Base Village', value: 'Zermatt (1,620 m)' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'kirkjufell',
    slug: 'kirkjufell',
    name: 'Kirkjufell & Snæfellsnes',
    country: 'Iceland',
    countryId: '352',
    continentId: 'europe',
    region: 'West Iceland Peninsula',
    coords: { lat: 64.9417, lng: -23.3069 },
    elevation: '463 m',
    categories: ['mountains', 'waterfalls', 'hiking'],
    primaryCategory: 'waterfalls',
    shortIntro:
      'Arrowhead basalt peak mirrored in tidal lagoons beside the multi-tiered cascades of Kirkjufellsfoss.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Kirkjufell_in_Iceland.jpg/3840px-Kirkjufell_in_Iceland.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Kirkjufell_in_Iceland.jpg/330px-Kirkjufell_in_Iceland.jpg',
    quickFacts: [
      { label: 'Peak Height', value: '463 m' },
      { label: 'Latitude', value: '64.94° N (Sub-Arctic)' },
      { label: 'Phenomena', value: 'Aurora & Midnight Sun' },
    ],
    featured: true,
  },
  {
    id: 'amalfi-coast',
    slug: 'amalfi-coast',
    name: 'Amalfi Coast',
    country: 'Italy',
    countryId: '380',
    continentId: 'europe',
    region: 'Campania, Tyrrhenian Sea',
    coords: { lat: 40.6333, lng: 14.6029 },
    elevation: '0 – 650 m',
    categories: ['beaches', 'landmarks', 'historical'],
    primaryCategory: 'beaches',
    shortIntro:
      'Sheer limestone headlands cascading into Tyrrhenian coves, linked by lemon-scented mule paths and pastel towns.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg/3840px-Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg/330px-Amalfi_Coast_%28Italy%2C_October_2020%29_-_75_%2850558355441%29.jpg',
    quickFacts: [
      { label: 'Coastline', value: '50 km UNESCO Heritage' },
      { label: 'Signature Trail', value: 'Sentiero degli Dei' },
      { label: 'Sea', value: 'Tyrrhenian Sea' },
    ],
  },

  // ASIA
  {
    id: 'kyoto',
    slug: 'kyoto',
    name: 'Kyoto & Arashiyama',
    country: 'Japan',
    countryId: '392',
    continentId: 'asia',
    region: 'Kansai, Honshu',
    coords: { lat: 35.0116, lng: 135.7681 },
    elevation: '50 – 848 m',
    categories: ['historical', 'landmarks', 'hiking'],
    primaryCategory: 'historical',
    shortIntro:
      'Imperial capital of a thousand years, where vermilion torii gates wind through cedar slopes and emerald bamboo.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/3840px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/330px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg',
    quickFacts: [
      { label: 'UNESCO Sites', value: '17 Historic Monuments' },
      { label: 'Founded', value: '794 CE (Heian-kyō)' },
      { label: 'Seasons', value: 'Sakura & Momiji Autumn' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'petra',
    slug: 'petra',
    name: 'Petra',
    country: 'Jordan',
    countryId: '400',
    continentId: 'asia',
    region: 'Ma’an Governorate',
    coords: { lat: 30.3285, lng: 35.4444 },
    elevation: '810 m',
    categories: ['historical', 'landmarks', 'hiking'],
    primaryCategory: 'historical',
    shortIntro:
      'Ancient Nabataean metropolis carved directly into rose-red sandstone cliffs at the mouth of the narrow Siq gorge.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Al_khazneh.jpg/3840px-Al_khazneh.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Al_khazneh.jpg/330px-Al_khazneh.jpg',
    quickFacts: [
      { label: 'Civilization', value: 'Nabataean (c. 312 BCE)' },
      { label: 'Signature Gorge', value: 'The Siq (1.2 km)' },
      { label: 'Status', value: 'New7Wonders & UNESCO' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'taj-mahal',
    slug: 'taj-mahal',
    name: 'Taj Mahal & Yamuna',
    country: 'India',
    countryId: '356',
    continentId: 'asia',
    region: 'Agra, Uttar Pradesh',
    coords: { lat: 27.1751, lng: 78.0421 },
    elevation: '171 m',
    categories: ['historical', 'landmarks', 'rivers'],
    primaryCategory: 'historical',
    shortIntro:
      'Luminous white Makrana marble mausoleum poised on the southern curve of the Yamuna River.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/1/1d/Taj_Mahal_%28Edited%29.jpeg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/330px-Taj_Mahal_%28Edited%29.jpeg',
    quickFacts: [
      { label: 'Constructed', value: '1632 – 1653 CE' },
      { label: 'Riverbank', value: 'Yamuna River' },
      { label: 'Dome Height', value: '73 m' },
    ],
  },
  {
    id: 'zhangjiajie',
    slug: 'zhangjiajie',
    name: 'Zhangjiajie Tianmen',
    country: 'China',
    countryId: '156',
    continentId: 'asia',
    region: 'Wulingyuan, Hunan',
    coords: { lat: 29.327, lng: 110.4342 },
    elevation: '1,262 m',
    categories: ['mountains', 'hiking', 'landmarks'],
    primaryCategory: 'mountains',
    shortIntro:
      'More than 3,000 weathered quartz-sandstone pillars piercing subtropical cloud seas in northwestern Hunan.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/3840px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/330px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg',
    quickFacts: [
      { label: 'Quartz Pillars', value: '3,100+ Monoliths' },
      { label: 'Tallest Spire', value: 'Over 200 m sheer' },
      { label: 'Area', value: '264 sq km Scenic Zone' },
    ],
    wonder: true,
  },

  // NORTH AMERICA
  {
    id: 'banff',
    slug: 'banff',
    name: 'Banff & Moraine Lake',
    country: 'Canada',
    countryId: '124',
    continentId: 'north-america',
    region: 'Alberta, Canadian Rockies',
    coords: { lat: 51.3217, lng: -116.186 },
    elevation: '1,885 m',
    categories: ['mountains', 'hiking', 'waterfalls'],
    primaryCategory: 'mountains',
    shortIntro:
      'Glacial rock-flour lakes glowing electric turquoise beneath the serrated Valley of the Ten Peaks.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/c/c5/Moraine_Lake_17092005.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Moraine_Lake_17092005.jpg/330px-Moraine_Lake_17092005.jpg',
    quickFacts: [
      { label: 'Park Established', value: '1885 (Canada’s First)' },
      { label: 'Peak Backdrop', value: 'Ten Peaks (3,000 m+)' },
      { label: 'Water Color', value: 'Glacial Rock Flour' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'grand-canyon',
    slug: 'grand-canyon',
    name: 'Grand Canyon',
    country: 'United States of America',
    countryId: '840',
    continentId: 'north-america',
    region: 'Arizona, Colorado Plateau',
    coords: { lat: 36.1069, lng: -112.1129 },
    elevation: '2,100 m Rim',
    categories: ['landmarks', 'rivers', 'hiking'],
    primaryCategory: 'rivers',
    shortIntro:
      'A 446-kilometer crimson chasm exposing nearly two billion years of Earth’s geological timeline along the Colorado River.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/3/31/Canyon_River_Tree_%28165872763%29.jpeg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Canyon_River_Tree_%28165872763%29.jpeg/330px-Canyon_River_Tree_%28165872763%29.jpeg',
    quickFacts: [
      { label: 'Length', value: '446 km (277 mi)' },
      { label: 'Max Depth', value: '1,857 m' },
      { label: 'Carved By', value: 'Colorado River' },
    ],
    wonder: true,
  },
  {
    id: 'chichen-itza',
    slug: 'chichen-itza',
    name: 'Chichén Itzá & Cenotes',
    country: 'Mexico',
    countryId: '484',
    continentId: 'north-america',
    region: 'Yucatán Peninsula',
    coords: { lat: 20.6843, lng: -88.5678 },
    elevation: '27 m',
    categories: ['historical', 'landmarks'],
    primaryCategory: 'historical',
    shortIntro:
      'Astronomically aligned Maya limestone pyramid city ringed by emerald jungle-draped sinkhole cenotes.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Chichen_Itza_3.jpg/3840px-Chichen_Itza_3.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Chichen_Itza_3.jpg/330px-Chichen_Itza_3.jpg',
    quickFacts: [
      { label: 'Peak Era', value: '600 – 1200 CE' },
      { label: 'Steps on El Castillo', value: '365 (Solar Year)' },
      { label: 'Geology', value: 'Karst Limestone Cenotes' },
    ],
  },

  // SOUTH AMERICA
  {
    id: 'machu-picchu',
    slug: 'machu-picchu',
    name: 'Machu Picchu',
    country: 'Peru',
    countryId: '604',
    continentId: 'south-america',
    region: 'Cusco Region, Andes',
    coords: { lat: -13.1631, lng: -72.545 },
    elevation: '2,430 m',
    categories: ['historical', 'mountains', 'hiking'],
    primaryCategory: 'historical',
    shortIntro:
      'Fifteenth-century dry-stone Inca citadel balanced atop a mist-wrapped Andean ridge above the Urubamba River.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/3840px-Machu_Picchu%2C_2023_%28012%29.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/330px-Machu_Picchu%2C_2023_%28012%29.jpg',
    quickFacts: [
      { label: 'Altitude', value: '2,430 m (7,972 ft)' },
      { label: 'Built', value: 'c. 1450 CE (Pachacuti)' },
      { label: 'River Below', value: 'Urubamba Gorge' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'torres-del-paine',
    slug: 'torres-del-paine',
    name: 'Torres del Paine',
    country: 'Chile',
    countryId: '152',
    continentId: 'south-america',
    region: 'Magallanes, Patagonia',
    coords: { lat: -50.9423, lng: -73.4068 },
    elevation: '2,884 m Peaks',
    categories: ['mountains', 'hiking', 'waterfalls'],
    primaryCategory: 'hiking',
    shortIntro:
      'Sculpted granite horns, calving southern icefield glaciers, and wind-swept turquoise lakes at the edge of the Americas.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Mirador_Base_de_Las_Torres.jpg/1280px-Mirador_Base_de_Las_Torres.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Torres_del_Paine_y_cuernos_del_Paine%2C_montaje.jpg/330px-Torres_del_Paine_y_cuernos_del_Paine%2C_montaje.jpg',
    quickFacts: [
      { label: 'Signature Circuit', value: 'W Trek & O Circuit' },
      { label: 'Icefield', value: 'Southern Patagonian' },
      { label: 'Biosphere', value: 'UNESCO Reserve' },
    ],
    wonder: true,
  },
  {
    id: 'iguazu-falls',
    slug: 'iguazu-falls',
    name: 'Iguazu Falls',
    country: 'Argentina',
    countryId: '032',
    continentId: 'south-america',
    region: 'Misiones Subtropical Rainforest',
    coords: { lat: -25.6953, lng: -54.4367 },
    elevation: '195 m',
    categories: ['waterfalls', 'rivers', 'landmarks'],
    primaryCategory: 'waterfalls',
    shortIntro:
      'Amphitheater of 275 roaring cascades plunging into the mist-filled Devil’s Throat across subtropical jungle.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Iguazu_National_Park_Falls.jpg/1280px-Iguazu_National_Park_Falls.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg/330px-Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg',
    quickFacts: [
      { label: 'Total Drops', value: '275 Cascades (2.7 km wide)' },
      { label: 'Tallest Drop', value: '82 m (Devil’s Throat)' },
      { label: 'Flow Rate', value: '1,750 m³/s avg' },
    ],
  },

  // AFRICA
  {
    id: 'victoria-falls',
    slug: 'victoria-falls',
    name: 'Victoria Falls',
    country: 'Zambia',
    countryId: '894',
    continentId: 'africa',
    region: 'Livingstone, Zambezi Gorge',
    coords: { lat: -17.9243, lng: 25.8572 },
    elevation: '885 m',
    categories: ['waterfalls', 'rivers', 'landmarks'],
    primaryCategory: 'waterfalls',
    shortIntro:
      'Known locally as Mosi-oa-Tunya — The Smoke That Thunders — forming the widest curtain of falling water on Earth.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg/1280px-Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_16-20_PAN.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_04.jpg/330px-Cataratas_Victoria%2C_Zambia-Zimbabue%2C_2018-07-27%2C_DD_04.jpg',
    quickFacts: [
      { label: 'Width', value: '1,708 m (5,604 ft)' },
      { label: 'Height', value: '108 m Basalt Chasm' },
      { label: 'Spray Plume', value: 'Visible from 40 km' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'serengeti',
    slug: 'serengeti',
    name: 'Serengeti Plains',
    country: 'Tanzania',
    countryId: '834',
    continentId: 'africa',
    region: 'Northern Tanzania Rift',
    coords: { lat: -2.3333, lng: 34.8333 },
    elevation: '1,500 m',
    categories: ['landmarks', 'rivers'],
    primaryCategory: 'landmarks',
    shortIntro:
      'Unbroken acacia-studded grasslands hosting over two million wildebeest and zebra in Earth’s oldest seasonal migration.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Serengeti-Landscape-2012.JPG/3840px-Serengeti-Landscape-2012.JPG',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Serengeti-Landscape-2012.JPG/330px-Serengeti-Landscape-2012.JPG',
    quickFacts: [
      { label: 'Ecosystem Area', value: '30,000 sq km' },
      { label: 'Great Migration', value: '1.5M+ Wildebeest' },
      { label: 'Rivers', value: 'Mara & Grumeti' },
    ],
  },
  {
    id: 'ait-benhaddou',
    slug: 'ait-benhaddou',
    name: 'Aït Benhaddou & High Atlas',
    country: 'Morocco',
    countryId: '504',
    continentId: 'africa',
    region: 'Ounila Valley, Souss-Massa',
    coords: { lat: 31.047, lng: -7.1319 },
    elevation: '1,290 m',
    categories: ['historical', 'landmarks', 'mountains'],
    primaryCategory: 'historical',
    shortIntro:
      'Sun-baked earthen ksar rising in stepped terracotta towers along the ancient trans-Saharan caravan pass.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg/3840px-Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg/330px-Ksar_A%C3%AFt_Benhaddou%2C_Marocco_%28%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%2C_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93%29.jpg',
    quickFacts: [
      { label: 'Architecture', value: 'Rammed Earth & Clay' },
      { label: 'Mountain Range', value: 'High Atlas (Tizi n’Tichka)' },
      { label: 'Heritage', value: 'UNESCO World Heritage' },
    ],
  },

  // OCEANIA
  {
    id: 'milford-sound',
    slug: 'milford-sound',
    name: 'Milford Sound',
    country: 'New Zealand',
    countryId: '554',
    continentId: 'oceania',
    region: 'Fiordland, South Island',
    coords: { lat: -44.6414, lng: 167.8974 },
    elevation: '1,692 m Mitre Peak',
    categories: ['mountains', 'waterfalls', 'hiking'],
    primaryCategory: 'waterfalls',
    shortIntro:
      'Ink-black glacial fiord flanked by sheer 1,200-meter rainforest walls and ephemeral waterfalls plunging into the Tasman Sea.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Milford_Sound_%28New_Zealand%29.JPG/3840px-Milford_Sound_%28New_Zealand%29.JPG',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Milford_Sound_%28New_Zealand%29.JPG/330px-Milford_Sound_%28New_Zealand%29.JPG',
    quickFacts: [
      { label: 'Māori Name', value: 'Piopiotahi' },
      { label: 'Iconic Peak', value: 'Mitre Peak (1,692 m)' },
      { label: 'Annual Rain', value: '6,400+ mm (Lush Falls)' },
    ],
    featured: true,
    wonder: true,
  },
  {
    id: 'great-barrier-reef',
    slug: 'great-barrier-reef',
    name: 'Great Barrier Reef & Whitsundays',
    country: 'Australia',
    countryId: '036',
    continentId: 'oceania',
    region: 'Coral Sea, Queensland',
    coords: { lat: -20.282, lng: 149.035 },
    elevation: 'Sea Level',
    categories: ['beaches', 'landmarks'],
    primaryCategory: 'beaches',
    shortIntro:
      'Pure silica sandbars swirling through sapphire lagoons at the gateway to Earth’s largest living coral reef system.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/8/8f/Whitehaven_Beach%2C_Whitsunday_Island%2C_Queensland.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Whitehaven_Beach%2C_Whitsunday_Island%2C_Queensland.jpg/330px-Whitehaven_Beach%2C_Whitsunday_Island%2C_Queensland.jpg',
    quickFacts: [
      { label: 'Reef Length', value: '2,300 km' },
      { label: 'Sand Purity', value: '98% White Silica' },
      { label: 'Reefs & Islands', value: '2,900+ Individual Reefs' },
    ],
  },
  {
    id: 'yasawa-islands',
    slug: 'yasawa-islands',
    name: 'Yasawa & Mamanuca Islands',
    country: 'Fiji',
    countryId: '242',
    continentId: 'oceania',
    region: 'Western Division, South Pacific',
    coords: { lat: -17.0, lng: 177.38 },
    elevation: '0 – 450 m',
    categories: ['beaches', 'hiking'],
    primaryCategory: 'beaches',
    shortIntro:
      'Arc of twenty volcanic South Pacific islands fringed by electric-turquoise reefs, limestone sea caves, and summit ridges.',
    heroImage:
      'https://upload.wikimedia.org/wikipedia/commons/3/31/Mamanuca.jpg',
    thumbnailImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Mamanuca.jpg/330px-Mamanuca.jpg',
    quickFacts: [
      { label: 'Archipelago', value: '20 Volcanic Islands' },
      { label: 'Lagoon', value: 'Blue Lagoon & Sawa-i-Lau' },
      { label: 'Marine Life', value: 'Manta Rays & Soft Coral' },
    ],
  },
];

export function getDestinationBySlug(slug: string): DestinationSummary | undefined {
  return DESTINATIONS_INDEX.find((d) => d.slug === slug || d.id === slug);
}

export function getDestinationsByContinent(continentId: ContinentId): DestinationSummary[] {
  return DESTINATIONS_INDEX.filter((d) => d.continentId === continentId);
}

export function getDestinationsByCountryId(countryId: string): DestinationSummary[] {
  return DESTINATIONS_INDEX.filter((d) => d.countryId === countryId);
}

export function filterDestinationsByMode(
  destinations: DestinationSummary[],
  mode: ExplorationMode
): DestinationSummary[] {
  if (mode === 'all') return destinations;
  return destinations.filter((d) => d.categories.includes(mode));
}

export function searchDestinations(query: string): DestinationSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return DESTINATIONS_INDEX;
  return DESTINATIONS_INDEX.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      d.continentId.replace('-', ' ').includes(q) ||
      d.shortIntro.toLowerCase().includes(q) ||
      d.categories.some((c) => c.includes(q))
  );
}
