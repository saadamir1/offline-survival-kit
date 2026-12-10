import type { SurvivalGuide } from '@/features/survival/content/types';

/**
 * Bundled offline kit — ships in the binary. No network required.
 * Practical preparedness; not military training or medical advice.
 */
export const SURVIVAL_GUIDES: SurvivalGuide[] = [
  {
    id: 'water-basics',
    title: 'Water — find, store, make safer',
    summary: 'How much you need, clean storage, and simple treatment when taps fail.',
    category: 'water',
    tags: ['water', 'purify', 'boil', 'store', 'dehydration'],
    priority: 'critical',
    readMinutes: 4,
    sections: [
      {
        heading: 'How much',
        body: 'Plan at least 3–4 litres per person per day in heat (drinking + basic hygiene). Infants, sick people, and heavy work need more. Keep a 3-day minimum at home; aim for 7 days if you can.',
      },
      {
        heading: 'Store it right',
        body: 'Use food-grade sealed bottles or jugs. Keep cool and dark. Rotate every 6–12 months. Label fill dates. Do not reuse chemical or oil containers.',
      },
      {
        heading: 'Make doubtful water safer',
        body: '1) Clear cloudy water by letting it settle, then pour off the clear part (or filter through clean cloth). 2) Boil a full rolling boil for 1 minute (3 minutes at high altitude), then cool covered. 3) If you cannot boil, use household unscented bleach only if you know the dose for your product — when unsure, prefer boiling. Cloudy or chemical-smelling water is a last resort.',
      },
      {
        heading: 'Avoid',
        body: 'Do not drink flood water, seawater, or radiator water. Melting ice from unknown sources still needs treatment. If someone has severe diarrhoea or cannot keep fluids down, treat as urgent medical need.',
      },
    ],
  },
  {
    id: 'food-ready',
    title: 'Food that keeps without power',
    summary: 'Shelf-stable meals, simple cooking without gas, and what to eat first.',
    category: 'food',
    tags: ['food', 'rations', 'canned', 'cooking', 'power outage'],
    priority: 'high',
    readMinutes: 3,
    sections: [
      {
        heading: 'Stock smart',
        body: 'Favour ready-to-eat or low-cook items: canned beans, tuna, fruit, nut butters, dried fruit, crackers, oats, rice, lentils, UHT milk, oral rehydration sachets or salt+sugar for DIY ORS. Include a manual can opener.',
      },
      {
        heading: 'Eat order',
        body: 'Use fridge food first (first 4 hours if door stays closed, then risk rises). Then freezer food while still cold/icy. Then pantry. Discard food that smells wrong, looks mouldy, or sat in the danger zone too long.',
      },
      {
        heading: 'Cook without grid power',
        body: 'Outdoor charcoal/gas only where ventilation and fire rules allow. Never burn charcoal indoors. Alcohol gel or solid fuel stoves outdoors or in well-ventilated spaces only. Have matches/lighters in a dry bag.',
      },
    ],
  },
  {
    id: 'first-aid-core',
    title: 'First aid — stop bleeding & shock basics',
    summary: 'Life-saving steps you can do before help arrives. Not a substitute for training.',
    category: 'first_aid',
    tags: ['first aid', 'bleeding', 'shock', 'cpr', 'injury'],
    priority: 'critical',
    readMinutes: 5,
    sections: [
      {
        heading: 'Scene & call',
        body: 'Check it is safe for you. Call local emergency services when possible. If many injured, help the quietest / not breathing first after life threats.',
      },
      {
        heading: 'Severe bleeding',
        body: 'Expose the wound. Press firm continuous pressure with clean cloth. Do not peek every few seconds. If blood soaks through, add more cloth on top — keep pressing. Elevate only if no fracture suspected. Use a tourniquet only if trained and bleeding is life-threatening on a limb.',
      },
      {
        heading: 'Shock',
        body: 'Pale, cold, clammy, weak, confused? Lay them flat if no spine injury suspected, keep warm, calm, and still. Do not give food or drink if surgery may be needed. Reassure and watch breathing.',
      },
      {
        heading: 'Burns',
        body: 'Cool with clean cool running water 20 minutes if available. Remove tight items near the burn early. Cover loosely with clean non-fluffy cloth. Do not use ice, butter, or toothpaste.',
      },
      {
        heading: 'Limits',
        body: 'This kit is a reminder, not medical certification. Get real first-aid training when you can. For chest pain, stroke signs, or uncontrolled bleeding — escalate immediately.',
      },
    ],
  },
  {
    id: 'shelter-warmth',
    title: 'Shelter & staying warm or cool',
    summary: 'One room strategy, insulation tricks, and heat-wave safety without AC.',
    category: 'shelter',
    tags: ['shelter', 'cold', 'heat', 'insulation', 'home'],
    priority: 'high',
    readMinutes: 3,
    sections: [
      {
        heading: 'One-room plan',
        body: 'Pick the safest interior room (few windows, structural walls). Seal drafts with towels/plastic. Sleep off cold floors. Share body warmth under blankets. Keep a carbon monoxide alarm if using any combustion heater — never run generators or charcoal indoors.',
      },
      {
        heading: 'Heat without AC',
        body: 'Close shutters/curtains on sunny sides by day. Cross-ventilate at night if outdoor air is cooler. Wet cloth on neck/wrists. Drink water before thirst. Check on elderly and infants often.',
      },
      {
        heading: 'If you must leave home',
        body: 'Wear layers you can shed. Pack a compact tarp/poncho, cord, and emergency blanket. Stay dry — wet cold kills faster than dry cold.',
      },
    ],
  },
  {
    id: 'power-light',
    title: 'Power, light & charging',
    summary: 'Torches, power banks, radio, and generator safety.',
    category: 'power',
    tags: ['power', 'battery', 'torch', 'generator', 'radio'],
    priority: 'high',
    readMinutes: 3,
    sections: [
      {
        heading: 'Kit',
        body: 'LED headlamp + spare batteries (or USB-C rechargeable). Power bank kept charged monthly. Hand-crank or battery radio for official updates. Candles are last resort — fire risk.',
      },
      {
        heading: 'Phones',
        body: 'Enable low power mode. Airplane mode + Wi‑Fi off saves battery if you only need local offline content. Charge from car USB only with engine running outdoors; never run a car in a closed garage.',
      },
      {
        heading: 'Generators',
        body: 'Outdoors only, away from windows. Extension cords rated for load. Cool before refuelling. Carbon monoxide kills — no exceptions.',
      },
    ],
  },
  {
    id: 'go-bag',
    title: 'Go-bag — 10-minute leave list',
    summary: 'What to grab if you must evacuate fast.',
    category: 'evacuate',
    tags: ['evacuate', 'go bag', 'bug out', 'checklist', 'documents'],
    priority: 'critical',
    readMinutes: 3,
    sections: [
      {
        heading: 'Documents & money',
        body: 'IDs, cash small notes, copies of key papers in a zip bag, list of emergency contacts written on paper (phones die).',
      },
      {
        heading: 'Health',
        body: '7 days of critical meds if possible, copies of prescriptions, basic first-aid, glasses/contacts, masks if air quality is bad.',
      },
      {
        heading: 'Kit',
        body: 'Water bottle, snacks, torch, power bank + cable, lighter, multi-tool, whistle, change of clothes, sturdy shoes, rain layer, hygiene items, small radio.',
      },
      {
        heading: 'People & pets',
        body: 'Agree a meeting point outside the neighbourhood. Pets: carrier, leash, food, water. Tell someone where you are going if you can.',
      },
    ],
  },
  {
    id: 'home-prep',
    title: 'Home readiness before a crisis',
    summary: 'Quiet prep you can do on a normal week.',
    category: 'home',
    tags: ['prepare', 'home', 'checklist', 'family plan'],
    priority: 'standard',
    readMinutes: 4,
    sections: [
      {
        heading: 'Know your risks',
        body: 'Local hazards differ (heat, flood, quake, conflict disruption, long outages). Write your top 3 risks and one action each.',
      },
      {
        heading: 'Family plan',
        body: 'Two meeting points (near + far). Out-of-area contact person. Who picks up kids. Print the plan; do not rely on chat apps alone.',
      },
      {
        heading: 'House checks',
        body: 'Smoke/CO alarms, fire extinguisher, know gas/water shutoffs, flashlights on each floor, charged power banks, water + pantry rotation calendar.',
      },
    ],
  },
  {
    id: 'hygiene-waste',
    title: 'Hygiene when water is scarce',
    summary: 'Stay clean enough to avoid disease when plumbing fails.',
    category: 'hygiene',
    tags: ['hygiene', 'sanitation', 'toilet', 'waste', 'disease'],
    priority: 'high',
    readMinutes: 3,
    sections: [
      {
        heading: 'Hand cleaning',
        body: 'Soap + water when you can. Alcohol gel (≥60%) when hands are not visibly dirty. Always before food and after toilet/waste handling.',
      },
      {
        heading: 'Toilet backup',
        body: 'If sewer fails: lined bucket with tight lid, absorbent (sawdust/kitty litter), bags tied and stored away from food/water. Wash hands after. Follow local disposal rules when services return.',
      },
      {
        heading: 'Trash & pests',
        body: 'Seal food waste. Keep kitchen closed. Vermin spread disease fast in outages.',
      },
    ],
  },
  {
    id: 'fire-safety',
    title: 'Fire & smoke — get out alive',
    summary: 'Escape first, fight only tiny fires you are sure of.',
    category: 'safety',
    tags: ['fire', 'smoke', 'escape', 'extinguisher'],
    priority: 'critical',
    readMinutes: 2,
    sections: [
      {
        heading: 'Escape',
        body: 'Smoke kills — stay low. Feel doors with the back of your hand before opening. If hot, use another way. Close doors behind you to slow spread. Meeting point outside. Never go back for things.',
      },
      {
        heading: 'Small fire only',
        body: 'Use an extinguisher only if the fire is tiny, you have a clear exit behind you, and you know PASS (Pull, Aim, Squeeze, Sweep). Otherwise get out and call help.',
      },
    ],
  },
  {
    id: 'comms-offline',
    title: 'Staying informed when networks fail',
    summary: 'Radio, written plans, and what not to trust.',
    category: 'comms',
    tags: ['radio', 'news', 'offline', 'rumour', 'comms'],
    priority: 'standard',
    readMinutes: 2,
    sections: [
      {
        heading: 'Channels',
        body: 'Battery/hand-crank radio for official broadcasts. SMS sometimes works when data does not. Neighbourhood word-of-mouth — verify before acting.',
      },
      {
        heading: 'Rumour control',
        body: 'In crises, false tips spread fast. Prefer official sources. Do not share unverified “must flee now” claims that create panic.',
      },
      {
        heading: 'This app',
        body: 'Guides here are offline. Search works without internet. Optional AI (if you add it later) is not required for the kit to work.',
      },
    ],
  },
];

export function getGuideById(id: string): SurvivalGuide | undefined {
  return SURVIVAL_GUIDES.find((g) => g.id === id);
}

export function listGuidesByCategory(category: SurvivalGuide['category']): SurvivalGuide[] {
  return SURVIVAL_GUIDES.filter((g) => g.category === category);
}

export function criticalGuides(): SurvivalGuide[] {
  return SURVIVAL_GUIDES.filter((g) => g.priority === 'critical');
}
