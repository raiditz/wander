import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('petra')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'The Rose-Red Nabataean Metropolis',
  editorialQuote:
    'Stepping out of the 80-meter-high Siq slot canyon, Al-Khazneh catches morning desert light like an apparition carved from living rose stone.',
  geographicalOverview: {
    headline: 'A Natural Sandstone Fortress Hidden in Jordan’s Southern Rift',
    paragraphs: [
      'Tucked among rugged Cambrian and Ordovician sandstone massifs on the edge of Wadi Araba in southern Jordan, Petra sits within a natural basin reachable only through narrow tectonic fault gorges.',
      'Its mineral-banded cliffs swirl with iron and manganese oxides—rose, terracotta, ochre, and violet—shaped by flash floods over millennia before Nabataean engineers tamed the canyon walls.',
    ],
    coordinatesLabel: '30.3285° N, 35.4444° E',
    biome: 'Arid Sandstone Canyon & Highland',
    areaOrScale: '264 sq km Archaeological Park · 800+ Carved Monuments',
  },
  historyAndCulture: {
    headline: 'Hydraulic Masters of the Ancient Incense Routes',
    era: '4th Century BCE – 4th Century CE',
    paragraphs: [
      'Settled by the nomadic Nabataeans, Petra grew wealthy taxing caravans carrying frankincense, myrrh, and Indian spices between Arabia, Gaza, and Damascus. To sustain tens of thousands of residents in an arid valley, they carved terracotta pipelines, cisterns, and dams into the cliffs.',
      'After the Roman annexation in 106 CE and devastating earthquakes in 363 CE, Petra faded from European knowledge until Swiss explorer Johann Ludwig Burckhardt rediscovered it in 1812.',
    ],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Al_Deir_Petra.JPG/3840px-Al_Deir_Petra.JPG',
  },
  interestingFacts: [
    'Only an estimated 15% of ancient Petra has been excavated; most civic districts remain buried beneath desert sand.',
    'Nabataean stonecutters carved monuments top-down, cutting narrow footholds directly into sheer cliff faces instead of using tall wooden scaffolding.',
    'At 47 meters wide and 45 meters tall, Ad-Deir (The Monastery) looms even larger than the famous Treasury.',
    'The winding 1.2 km Siq gorge narrows to just three meters wide beneath 80-meter vertical walls.',
  ],
  majorAttractions: [
    {
      title: 'The Siq & Al-Khazneh (The Treasury)',
      subtitle: 'Iconic Canyon Reveal',
      description:
        'A winding sandstone slot canyon framed by ancient water channels opening suddenly onto the Corinthian facade of Al-Khazneh.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Al_khazneh.jpg/3840px-Al_khazneh.jpg',
    },
    {
      title: 'Ad-Deir (The Monastery)',
      subtitle: '850-Step Mountain Ascent',
      description:
        'A monumental carved sandstone facade crowning a high plateau overlooking the jagged ridges of Wadi Araba.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Al_Deir_Petra.JPG/3840px-Al_Deir_Petra.JPG',
    },
    {
      title: 'Wadi Rum Protected Desert',
      subtitle: 'Valley of the Moon (90 min South)',
      description:
        'Towering granite and sandstone jebels rising from sweeping crimson sand dunes along historic Bedouin trails.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/5/56/Mountain_in_Wadi_Rum%2C_Jordan.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'Spring and autumn deliver crisp canyon temperatures ideal for climbing the 850 steps to Ad-Deir and High Place of Sacrifice.',
    peakMonths: 'March – May & September – November (Comfortable hiking)',
    shoulderMonths: 'February & December (Cool desert clarity)',
    quietMonths: 'June – August (Intense midday canyon heat)',
  },
  weatherAndClimate: {
    climateType: 'Highland Semi-Arid Desert',
    summary:
      'High daytime sun with sharp evening temperature drops thanks to Petra’s 810-meter highland elevation.',
    monthly: [
      { month: 'Jan', highC: 12, lowC: 3, rainDays: 5 },
      { month: 'Feb', highC: 14, lowC: 4, rainDays: 5 },
      { month: 'Mar', highC: 18, lowC: 7, rainDays: 4 },
      { month: 'Apr', highC: 23, lowC: 10, rainDays: 2 },
      { month: 'May', highC: 27, lowC: 14, rainDays: 1 },
      { month: 'Jun', highC: 31, lowC: 17, rainDays: 0 },
      { month: 'Jul', highC: 32, lowC: 19, rainDays: 0 },
      { month: 'Aug', highC: 33, lowC: 19, rainDays: 0 },
      { month: 'Sep', highC: 30, lowC: 16, rainDays: 0 },
      { month: 'Oct', highC: 26, lowC: 13, rainDays: 1 },
      { month: 'Nov', highC: 19, lowC: 8, rainDays: 2 },
      { month: 'Dec', highC: 14, lowC: 4, rainDays: 4 },
    ],
  },
  howToReach: {
    nearestHub: 'Queen Alia International Airport (AMM, Amman) & Aqaba (AQJ)',
    air: 'International flights arrive in Amman (3 hours north via Desert Highway) or Aqaba (2 hours south).',
    overland: 'Scenic King’s Highway passes Dana Biosphere Reserve and Shobak Castle directly into Wadi Musa.',
    localTransit: 'Petra is explored exclusively on foot once inside the Siq; wear cushioned trail shoes.',
  },
  suggestedItinerary: {
    duration: '2 – 3 Days',
    days: [
      {
        day: 'Day 01',
        title: 'The Siq, Treasury & Royal Tombs',
        summary: 'Enter at 6:00 AM opening, walk the quiet Siq, climb to the High Place of Sacrifice, and watch afternoon glow hit the Royal Tombs.',
      },
      {
        day: 'Day 02',
        title: 'Back Trail to Ad-Deir Monastery',
        summary: 'Approach from Little Petra along cliffside desert trails to reach Ad-Deir ahead of midday heat.',
      },
    ],
  },
  travelTips: [
    'Purchase a multi-day Petra Pass or Jordan Pass online beforehand for seamless entry and museum access.',
    'Enter right at 6:00 AM to experience Al-Khazneh in silence before tour buses arrive.',
    'Skip donkey or camel rides up steep slick steps; the climb to Ad-Deir is completely manageable on foot.',
    'Bring at least 2.5 liters of water and sun protection—shade inside the main basin is scarce.',
  ],
  gallery: [
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Al_khazneh.jpg/3840px-Al_khazneh.jpg',
      caption: 'Morning sun illuminating Al-Khazneh at the exit of the Siq',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Al_Deir_Petra.JPG/3840px-Al_Deir_Petra.JPG',
      caption: 'Ad-Deir carved cleanly into the high western sandstone ridge',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Mountain_in_Wadi_Rum%2C_Jordan.jpg',
      caption: 'Monolithic sandstone towers rising above nearby Wadi Rum',
      aspect: 'square',
    },
  ],
};

export default detail;
