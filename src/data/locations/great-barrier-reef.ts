import { getDestinationBySlug } from '../destinationsIndex';
import type { DestinationDetail } from '../../types/wander';

const summary = getDestinationBySlug('great-barrier-reef')!;

const detail: DestinationDetail = {
  ...summary,
  subtitle: 'Silica Swirls & Living Coral Atolls of the Coral Sea',
  editorialQuote:
    'Stretching 2,300 kilometers down Queensland’s coast, the Great Barrier Reef is the largest living architecture visible from space.',
  geographicalOverview: {
    headline: 'A 2,300-Kilometer Living Barrier & Continental Island Archipelago',
    paragraphs: [
      'Running parallel to Australia’s northeastern Queensland shelf, the Great Barrier Reef Marine Park encompasses more than 2,900 individual coral reefs and 900 continental islands and coral cays.',
      'Near its sunlit center lie the 74 Whitsunday Islands—drowned mountain peaks of an ancient coastal range—anchored by Whitehaven Beach’s swirling seven-kilometer crescent of 98% pure silica sand at Hill Inlet.',
    ],
    coordinatesLabel: '20.2820° S, 149.0350° E',
    biome: 'Tropical Coral Reef & Continental Island Lagoon',
    areaOrScale: '344,400 sq km Marine Park · 2,300 km Length',
  },
  historyAndCulture: {
    headline: 'Ngaro Sea People & Stewardship of the Coral Sea',
    era: '9,000+ Years BP – Present',
    paragraphs: [
      'For over nine thousand years before European ships charted Queensland’s passages, Ngaro Traditional Owners paddled bark canoes across the Whitsundays, harvesting shellfish and sheltering in Nara Inlet rock-art caves.',
      'Declared a UNESCO World Heritage Area in 1981, the marine park today balances reef restoration science with low-impact sailing across calm azure passages.',
    ],
    image:
      'https://upload.wikimedia.org/wikipedia/commons/4/4f/ISS-45_StoryOfWater%2C_Great_Barrier_Reef%2C_Australia.jpg',
  },
  interestingFacts: [
    'Whitehaven Beach’s sand is 98% pure white silica—so fine and reflective it stays cool underfoot even in scorching tropical noon sun.',
    'Because tides at Hill Inlet rise and fall by up to 4 meters, sandbars shift daily into hypnotic turquoise-and-ivory marbled spirals.',
    'Over 1,500 fish species, 400 hard and soft coral varieties, and six of the world’s seven sea turtle species inhabit the reef.',
    'Between July and September, humpback whales migrate north from Antarctica into the warm sheltered waters of the Whitsunday Passage.',
  ],
  majorAttractions: [
    {
      title: 'Whitehaven Beach & Hill Inlet',
      subtitle: 'Swirling Silica Lagoon',
      description:
        'A seven-kilometer dazzling white silica cove framed by Tongue Point lookout above constantly shifting turquoise tidal patterns.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/8/8f/Whitehaven_Beach%2C_Whitsunday_Island%2C_Queensland.jpg',
    },
    {
      title: 'Outer Reef & Heart Reef',
      subtitle: 'Hardy & Bait Reef Lagoons',
      description:
        'Vibrant outer shelf coral walls dropping into deep blue Coral Sea trenches with extraordinary underwater clarity.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Part_of_Great_Barrier_Reef_from_Helicopter.jpg/1280px-Part_of_Great_Barrier_Reef_from_Helicopter.jpg',
    },
    {
      title: 'Whitsunday Passage Islands',
      subtitle: '74 Emerald Island Anchorages',
      description:
        'Hoop-pine ridges and sheltered bays ideal for multi-day bareboat or tall-ship sailing.',
      image:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Whitsunday_Islands%2C_Queensland%2C_Australia.jpg/1280px-Whitsunday_Islands%2C_Queensland%2C_Australia.jpg',
    },
  ],
  bestTimeToVisit: {
    summary:
      'June through October delivers dry tropical sunshine, calm Trade Winds, peak underwater visibility, and visiting humpback whales—outside stinger season.',
    peakMonths: 'June – October (Dry, calm, whale migration, crisp visibility)',
    shoulderMonths: 'April – May & November (Warm water, lush island hills)',
    quietMonths: 'December – March (Wet tropical summer, stinger suits required)',
  },
  weatherAndClimate: {
    climateType: 'Tropical Marine Trade-Wind',
    summary:
      'Warm sea temperatures (22–28°C) year-round with mild dry winters and tropical monsoon showers peaking January–March.',
    monthly: [
      { month: 'Jan', highC: 30, lowC: 24, rainDays: 14 },
      { month: 'Feb', highC: 30, lowC: 24, rainDays: 15 },
      { month: 'Mar', highC: 29, lowC: 23, rainDays: 14 },
      { month: 'Apr', highC: 28, lowC: 21, rainDays: 9 },
      { month: 'May', highC: 26, lowC: 19, rainDays: 7 },
      { month: 'Jun', highC: 24, lowC: 16, rainDays: 5 },
      { month: 'Jul', highC: 23, lowC: 15, rainDays: 4 },
      { month: 'Aug', highC: 24, lowC: 16, rainDays: 4 },
      { month: 'Sep', highC: 26, lowC: 18, rainDays: 3 },
      { month: 'Oct', highC: 28, lowC: 20, rainDays: 5 },
      { month: 'Nov', highC: 29, lowC: 22, rainDays: 7 },
      { month: 'Dec', highC: 30, lowC: 23, rainDays: 10 },
    ],
  },
  howToReach: {
    nearestHub: 'Hamilton Island (HTI) & Whitsunday Coast Airport (PPP, Proserpine)',
    air: 'Direct domestic jets connect Sydney, Melbourne, and Brisbane straight to Hamilton Island or Proserpine in ~2.5 hours.',
    overland: 'Airlie Beach serves as the mainland sailing gateway 30 minutes east of Proserpine.',
    localTransit: 'High-speed catamarans, seaplanes, and chartered sailboats explore outer reefs and uninhabited island coves.',
  },
  suggestedItinerary: {
    duration: '4 Days',
    days: [
      {
        day: 'Day 01',
        title: 'Airlie Beach or Hamilton Island Arrival',
        summary: 'Settle along the Coral Sea passage and take a twilight sail beneath hoop-pine headlands.',
      },
      {
        day: 'Day 02',
        title: 'Hill Inlet & Whitehaven Beach',
        summary: 'Time your landing with mid-to-low rising tide at Tongue Point to see pure silica sandbars swirl across turquoise water.',
      },
      {
        day: 'Day 03',
        title: 'Outer Reef Snorkel & Scenic Flight',
        summary: 'Spend a full day on the outer shelf reefs paired with a short seaplane flight over Heart Reef.',
      },
    ],
  },
  travelTips: [
    'Check tide charts for Hill Inlet—visiting around mid-tide reveals the signature swirling sand-and-water patterns.',
    'Always wear reef-safe zinc sunscreen and avoid touching or standing on live coral polyps.',
    'Consider spending two nights aboard a small-group sailboat to wake anchored in silent Whitsunday bays.',
    'From November to May, wear a lightweight stinger suit (provided on all tours) when swimming.',
  ],
  gallery: [
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Whitehaven_Beach%2C_Whitsunday_Island%2C_Queensland.jpg',
      caption: 'Silica sand swirling with turquoise tides at Whitehaven Beach',
      aspect: 'wide',
    },
    {
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Part_of_Great_Barrier_Reef_from_Helicopter.jpg/1280px-Part_of_Great_Barrier_Reef_from_Helicopter.jpg',
      caption: 'Living coral gardens glowing through shallow Coral Sea waters',
      aspect: 'wide',
    },
    {
      url: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/ISS-45_StoryOfWater%2C_Great_Barrier_Reef%2C_Australia.jpg',
      caption: 'Orbital perspective of the Queensland reef shelf from the ISS',
      aspect: 'wide',
    },
  ],
};

export default detail;
