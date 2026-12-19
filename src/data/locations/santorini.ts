import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('santorini')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Volcanic Crescent of the Cyclades',
  editorialQuote:
    'Perched three hundred meters above a drowned volcano, Santorini turns geology into light, limewash, and sea.',
  geographicalOverview: {
    headline: 'A Sea-Filled Caldera on the Hellenic Volcanic Arc',
    paragraphs: [
      'Santorini—known officially as Thera—forms the southernmost archipelago of the Cyclades in the southern Aegean Sea. Its dramatic crescent silhouette is the remnant rim of an ancient shield volcano whose central summit collapsed beneath the waves during the Minoan eruption around 1600 BCE.',
      'Along the western rim, sheer layered cliffs of black basalt, rust-red scoria, and pale pumice plunge nearly vertically into a 400-meter-deep marine basin. Across the water sit the younger volcanic islets of Nea Kameni and Palea Kameni, still warming submarine vents.',
    ],
    coordinatesLabel: '36.3932° N, 25.4615° E',
    biome: 'Mediterranean Volcanic Archipelago',
    areaOrScale: '76 sq km Rim & Caldera Islands',
  },
  historyAndCulture: {
    headline: 'From Bronze Age Akrotiri to Cliffside Cycladic Craft',
    era: 'c. 3000 BCE – Present',
    paragraphs: [
      'Long before classical Athens, the port city of Akrotiri thrived on southern Thera with multi-story stone homes, indoor plumbing, and vivid wall frescoes. Preserved under meters of volcanic ash, Akrotiri remains one of the Aegean’s finest Bronze Age windows.',
      'Centuries later, islanders carved cave houses—yposkafa—directly into the compressed volcanic tuff to shelter from Aegean meltemi winds and keep interiors cool. Today, those vaulted whitewashed dwellings cascade down Oia and Imerovigli.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Akrotiri_Spring_Fresco_room.jpg/1280px-Akrotiri_Spring_Fresco_room.jpg',
  },
  interestingFacts: [
    'Santorini’s Assyrtiko vines are trained into low woven ground baskets called kouloura to shield grapes from fierce Aegean winds and collect morning sea mist.',
    'The island’s beaches span three distinct volcanic colors: black basalt pebbles at Kamari, iron-rich crimson cliffs at Red Beach, and pale pumice at White Beach.',
    'The caldera lagoon is one of the deepest natural harbors in the Mediterranean, plummeting to nearly 400 meters just offshore from Fira.',
    'Dry-stone architecture uses volcanic pozzolana ash mixed with lime, a mortar so durable it resists salt erosion for centuries.',
  ],
  majorAttractions: [
    {
      title: 'Oia Cliffside & Maritime Quarter',
      subtitle: 'Northwestern Caldera Tip',
      description:
        'Marble-paved footpaths linking blue-domed chapels, former sea captains’ mansions, and the ruins of Agios Nikolaos castle overlooking the Aegean.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Oia_sunset_-_panoramio_%282%29.jpg/3840px-Oia_sunset_-_panoramio_%282%29.jpg',
    },
    {
      title: 'Fira to Oia Caldera Ridge Walk',
      subtitle: '10 km Panoramic Trail',
      description:
        'An elevated volcanic rim footpath connecting Fira, Firostefani, Imerovigli, and Skaros Rock with uninterrupted views across the sunken crater.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/e/e9/Santorini_Fira3_tango7174.jpg',
    },
    {
      title: 'Red Beach & Akrotiri Peninsula',
      subtitle: 'Southern Volcanic Coast',
      description:
        'Towering iron-oxide cliffs framing a cove of dark crimson shingle beside the excavated Bronze Age town of Akrotiri.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Red_Beach%2C_Greece_Oct_29%2C_2018_07-12-47.jpeg/3840px-Red_Beach%2C_Greece_Oct_29%2C_2018_07-12-47.jpeg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Late spring and early autumn deliver clear Aegean light, warm swimming waters, and tranquil cliff paths without peak July–August heat.',
    peakMonths: 'June – August (Warmest seas, lively sunsets)',
    shoulderMonths: 'April – May & September – October (Ideal hiking & photography)',
    quietMonths: 'November – March (Cool, serene villages, crisp volcanic trails)',
  },
  weatherAndClimate: {
    climateType: 'Semi-Arid Mediterranean',
    summary:
      'Long, sun-drenched summers moderated by cooling north Meltemi breezes, followed by mild, breezy winters with brief rainfall.',
    monthly: [
      { month: 'Jan', highC: 14, lowC: 9, rainDays: 8 },
      { month: 'Feb', highC: 14, lowC: 9, rainDays: 7 },
      { month: 'Mar', highC: 16, lowC: 10, rainDays: 6 },
      { month: 'Apr', highC: 19, lowC: 13, rainDays: 3 },
      { month: 'May', highC: 23, lowC: 16, rainDays: 2 },
      { month: 'Jun', highC: 27, lowC: 20, rainDays: 1 },
      { month: 'Jul', highC: 29, lowC: 22, rainDays: 0 },
      { month: 'Aug', highC: 29, lowC: 22, rainDays: 0 },
      { month: 'Sep', highC: 26, lowC: 20, rainDays: 1 },
      { month: 'Oct', highC: 22, lowC: 16, rainDays: 4 },
      { month: 'Nov', highC: 18, lowC: 13, rainDays: 6 },
      { month: 'Dec', highC: 15, lowC: 11, rainDays: 8 },
    ],
  },
  howToReach: {
    nearestHub: 'Santorini (Thira) National Airport (JTR) & Athinios Port',
    air: 'Direct 45-minute flights operate daily from Athens (ATH), plus seasonal flights from major European hubs.',
    overland: 'High-speed catamarans connect Piraeus (Athens) in ~5 hours, and conventional ferries take ~8 hours past the western Cyclades.',
    localTransit: 'KTEL buses link Fira with Oia, Akrotiri, and Kamari; small scooters or ATV rentals navigate outer vineyard roads.',
  },
  suggestedItinerary: {
    duration: '3 – 4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Caldera Rim & Skaros Rock',
        summary: 'Morning walk through Firostefani to Imerovigli, climbing Skaros Rock before twilight over the crater.',
      },
      {
        day: 'Day 02',
        title: 'Fira-to-Oia Ridge & Sunset',
        summary: 'Hike the 10 km volcanic crest early, explore Ammoudi Bay’s sea-level tavernas, and watch sunset from Oia’s castle.',
      },
      {
        day: 'Day 03',
        title: 'Akrotiri & Volcanic Sailing',
        summary: 'Tour Bronze Age Akrotiri and Red Beach, then sail across the caldera to Nea Kameni’s warm sulfur springs.',
      },
    ],
  },
  travelTips: [
    'Start the Fira–Oia ridge hike by 7:30 AM to beat midday glare and have the whitewashed paths largely to yourself.',
    'Reserve sunset dinner terraces in Imerovigli for equally sweeping caldera views with half the crowds of Oia.',
    'Wear grippy footwear—polished marble stairs and pumice trails become surprisingly slick.',
    'Taste dry volcanic Assyrtiko and Vinsanto in Pyrgos or Megalochori stone cellars.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Oia_sunset_-_panoramio_%282%29.jpg/3840px-Oia_sunset_-_panoramio_%282%29.jpg',
      caption: 'Oia glowing in amber twilight above the Aegean caldera',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/e/e9/Santorini_Fira3_tango7174.jpg',
      caption: 'Fira terraced into dark volcanic strata',
      aspect: 'square',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Santorini_-_Grecia_-_Vista_Aerea_del_promontorio_di_Ancient_Thira_-_agosto_2018.jpg/1280px-Santorini_-_Grecia_-_Vista_Aerea_del_promontorio_di_Ancient_Thira_-_agosto_2018.jpg',
      caption: 'Aerial sweep of Ancient Thera headland and eastern coastline',
      aspect: 'wide',
    },
  ],
};

export default detail;
