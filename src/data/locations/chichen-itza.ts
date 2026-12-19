import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('chichen-itza')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Astronomical Maya City of the Limestone Karst',
  editorialQuote:
    'Built above subterranean rivers and calibrated to solar equinoxes, Chichén Itzá bridges Maya cosmology with limestone wilderness.',
  geographicalOverview: {
    headline: 'A Flat Karst Plateau Honeycombed with Sacred Cenotes',
    paragraphs: [
      'Situated in northern Yucatán where no surface rivers flow, Chichén Itzá sits atop a vast porous limestone shelf carved over millennia by slightly acidic groundwater.',
      'Wherever roof rock collapsed into the subterranean water table, emerald freshwater sinkholes—cenotes—opened to the sky, providing the essential hydrological lifelines that enabled a Maya metropolis to flourish deep inside dry tropical forest.',
    ],
    coordinatesLabel: '20.6843° N, 88.5678° W',
    biome: 'Tropical Karst Forest & Subterranean Aquifer',
    areaOrScale: '15 sq km Ancient Urban Core · 30 m El Castillo',
  },
  historyAndCulture: {
    headline: 'Maya-Toltec Cosmology Encoded in Stone',
    era: '600 – 1200 CE',
    paragraphs: [
      'Rising to prominence during the Late Classic and Early Postclassic periods, Chichén Itzá blended Maya astronomy and Yucatec stonecraft with central Mexican architectural motifs—most strikingly at the Temple of Kukulcán (El Castillo).',
      'At the Sacred Cenote north of the plaza, archaeologists uncovered jade, gold offerings, and incense vessels cast by pilgrims seeking rain from Chaac, lord of storms and subterranean waters.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/2/22/Cenote-ik-kil.png',
  },
  interestingFacts: [
    'Each of El Castillo’s four staircases has 91 steps—364 total plus the upper platform equaling 365 days of the solar year.',
    'During spring and autumn equinoxes, afternoon sunlight casts seven triangular shadows down the balustrade, mimicking a descending feathered serpent.',
    'Clapping your hands directly before the main staircase produces an acoustic chirp echoing the call of the sacred quetzal bird.',
    'Subterranean cenotes across Yucatán form part of the Chicxulub crater ring left by the asteroid impact 66 million years ago.',
  ],
  majorAttractions: [
    {
      title: 'El Castillo (Temple of Kukulcán)',
      subtitle: 'Solar Calendar Pyramid',
      description:
        'Nine-terraced limestone step pyramid anchoring the Great Plaza with astonishing astronomical and acoustic precision.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Chichen_Itza_3.jpg/3840px-Chichen_Itza_3.jpg',
    },
    {
      title: 'Ik Kil & Suytun Cenotes',
      subtitle: 'Subterranean Limestone Sinkholes',
      description:
        'Open-sky limestone wells draped in hanging tree roots and waterfalls descending into cool cobalt groundwater.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/2/22/Cenote-ik-kil.png',
    },
    {
      title: 'El Caracol Observatory & Ball Court',
      subtitle: 'Venus Tracking Tower',
      description:
        'Circular stone observatory whose window slots align with Venus cycles alongside Mesoamerica’s largest Great Ball Court.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Cenote_2.jpg/3840px-Cenote_2.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'November through March brings dry trade winds, clear blue skies, and comfortable morning temperatures across the limestone plazas.',
    peakMonths: 'December – March (Dry, sunny, pleasant mornings)',
    shoulderMonths: 'November & April (Fewer crowds, clear cenote light)',
    quietMonths: 'June – September (Lush green jungle, afternoon tropical showers)',
  },
  weatherAndClimate: {
    climateType: 'Tropical Savanna Karst',
    summary:
      'Warm year-round with low winter humidity and brief afternoon convection rains from June through October.',
    monthly: [
      { month: 'Jan', highC: 29, lowC: 16, rainDays: 4 },
      { month: 'Feb', highC: 31, lowC: 17, rainDays: 3 },
      { month: 'Mar', highC: 33, lowC: 18, rainDays: 2 },
      { month: 'Apr', highC: 35, lowC: 20, rainDays: 3 },
      { month: 'May', highC: 36, lowC: 22, rainDays: 6 },
      { month: 'Jun', highC: 35, lowC: 22, rainDays: 11 },
      { month: 'Jul', highC: 35, lowC: 22, rainDays: 10 },
      { month: 'Aug', highC: 35, lowC: 22, rainDays: 11 },
      { month: 'Sep', highC: 33, lowC: 22, rainDays: 13 },
      { month: 'Oct', highC: 32, lowC: 20, rainDays: 8 },
      { month: 'Nov', highC: 30, lowC: 18, rainDays: 5 },
      { month: 'Dec', highC: 29, lowC: 17, rainDays: 4 },
    ],
  },
  howToReach: {
    nearestHub: 'Cancún International Airport (CUN) & Mérida (MID)',
    air: 'International flights land in Cancún (2.5 hours east) or Mérida (90 minutes west).',
    overland: 'The Maya Train (Tren Maya) and toll Highway 180D link Cancún, Valladolid, Chichén Itzá, and Mérida smoothly.',
    localTransit: 'Stay in colonial Valladolid 40 minutes east to arrive at the archaeological gate right at 8:00 AM opening.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Dawn at Chichén Itzá & Cenote Ik Kil',
        summary: 'Enter the Great Plaza at 8:00 AM ahead of midday heat, then cool off inside root-draped cenotes nearby.',
      },
      {
        day: 'Day 02',
        title: 'Valladolid & Ek Balam Citadel',
        summary: 'Climb the jungle-framed acropolis of Ek Balam and explore pastel Spanish-colonial plazas in Valladolid.',
      },
    ],
  },
  travelTips: [
    'Base yourself in Valladolid overnight rather than taking a long day trip from Cancún—you’ll enjoy two quiet hours at dawn.',
    'Use biodegradable mineral sunscreen only after exiting cenotes to protect delicate limestone aquifers.',
    'Bring wide-brim shade and refillable water; the open plaza radiates strong tropical sun.',
    'Hire a certified site guide at the entrance to decode the astronomical reliefs on the Great Ball Court.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Chichen_Itza_3.jpg/3840px-Chichen_Itza_3.jpg',
      caption: 'El Castillo rising squarely from the emerald plaza lawn',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Cenote-ik-kil.png',
      caption: 'Open-sky Cenote Ik Kil draped in tropical lianas',
      aspect: 'square',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Cenote_2.jpg/3840px-Cenote_2.jpg',
      caption: 'Light shafts piercing underground turquoise karst waters',
      aspect: 'tall',
    },
  ],
};

export default detail;
