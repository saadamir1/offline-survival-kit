import type { SurvivalGuide } from '@/features/survival/content/types';

/**
 * Bundled offline kit — ships inside the app binary on the phone.
 * Not fetched from a server. Not stored in a browser. No network needed.
 * Educational preparedness only — not medical, legal, or security advice.
 */
export const SURVIVAL_GUIDES: SurvivalGuide[] = [
  {
    id: 'water-basics',
    title: 'Water — find, store, make safer',
    summary:
      'Daily needs, clean storage, boiling and backup treatment when taps fail.',
    category: 'water',
    tags: ['water', 'purify', 'boil', 'store', 'dehydration', 'bleach', 'filter'],
    priority: 'critical',
    readMinutes: 7,
    sections: [
      {
        heading: 'How much to plan',
        body: 'Aim for 3–4 litres per person per day in hot weather (drinking + minimal hygiene). Infants, nursing parents, illness, and heavy labour need more. Keep a hard minimum of 3 days at home; 7–14 days is stronger if space allows. Pets need water too — plan separately.',
      },
      {
        heading: 'Store it correctly',
        body: 'Use food-grade sealed bottles or jugs only. Keep cool, dark, and off chemicals. Label fill dates and rotate every 6–12 months. Do not reuse oil, pesticide, or detergent containers. For large drums, keep lids tight and a clean dipper that never touches hands or floor.',
      },
      {
        heading: 'Make doubtful water safer',
        body: '1) Let cloudy water settle; pour off the clearer top or strain through clean cloth. 2) Bring to a full rolling boil for 1 minute (3 minutes at high altitude), then cool covered. 3) Commercial filters help taste and some pathogens — follow the product’s virus/bacteria rating; boiling is still the most reliable household method when power/fuel allows.',
      },
      {
        heading: 'Chemical backup (last resort)',
        body: 'If you cannot boil, unscented household bleach can be used only when you know the percent sodium hypochlorite and the correct drops-per-litre for that bottle. Mix, wait the full contact time, and smell a slight chlorine note. If unsure of dose or water is heavily polluted/chemical-smelling, do not rely on bleach — seek a safer source.',
      },
      {
        heading: 'Signs you need care',
        body: 'Severe diarrhoea, vomiting that prevents drinking, confusion, no urine for many hours, or infant who will not feed — treat as urgent. Oral rehydration (ORS sachets or clean water + known salt/sugar recipe) helps mild fluid loss but does not replace emergency care.',
      },
      {
        heading: 'Never drink',
        body: 'Flood water, seawater, radiator water, swimming-pool water as a primary source, or melted ice from unknown places without treating. Perfume/scented cleaners are not purifiers.',
      },
    ],
  },
  {
    id: 'food-ready',
    title: 'Food that keeps without power',
    summary: 'Shelf-stable stocks, what to eat first in an outage, and safe no-grid cooking.',
    category: 'food',
    tags: ['food', 'rations', 'canned', 'cooking', 'power outage', 'fridge', 'pantry'],
    priority: 'high',
    readMinutes: 6,
    sections: [
      {
        heading: 'Build a calm pantry',
        body: 'Prefer ready-to-eat or low-cook items you already like: canned beans, tuna/sardines, fruit/veg, nut butters, dried fruit, crackers, oats, rice, lentils, pasta, UHT milk, honey, oral rehydration sachets. Add a manual can opener, paper plates optional, and a small stove kit only if you can use it outdoors safely.',
      },
      {
        heading: 'Outage eat-order',
        body: '1) Fridge food while still cold (door closed as much as possible). 2) Freezer food while icy or fridge-cold. 3) Pantry and cans. Throw out food that smells wrong, looks mouldy, or sat warm for hours. When in doubt for meat, dairy, or leftovers — discard.',
      },
      {
        heading: 'Cook without grid power',
        body: 'Outdoor charcoal/gas only with clear ventilation and local fire rules. Never burn charcoal or run generators indoors or in garages. Alcohol/gel fuel outdoors or very well ventilated spaces only. Keep matches/lighters in a dry bag. One-pot meals save fuel.',
      },
      {
        heading: 'Special diets & infants',
        body: 'Stock formula/baby food if needed (do not dilute formula to stretch it). Keep a few days of critical specialty foods for medical diets. Caffeine/sugar help morale but water and calories matter more.',
      },
      {
        heading: 'Hygiene while cooking',
        body: 'Wash hands or use ≥60% alcohol gel before food. Clean can lids before opening. Separate raw and ready-to-eat when you still have cold chain. Trash sealed so pests stay out.',
      },
    ],
  },
  {
    id: 'first-aid-core',
    title: 'First aid — bleeding, shock, burns',
    summary: 'Scene safety and life-saving steps before help arrives. Training still beats a guide.',
    category: 'first_aid',
    tags: ['first aid', 'bleeding', 'shock', 'burns', 'cpr', 'injury', 'ors'],
    priority: 'critical',
    readMinutes: 8,
    sections: [
      {
        heading: 'Scene & call',
        body: 'Make sure it is safe for you first. Call local emergency numbers when possible. With many injured, after immediate life threats, quiet people who are not breathing need priority over the loudest.',
      },
      {
        heading: 'Severe bleeding',
        body: 'Expose the wound. Press firm, continuous pressure with clean cloth. Do not lift every few seconds to “check.” If blood soaks through, add cloth on top and keep pressing. Elevate a limb only if no fracture is suspected. Tourniquets: only if trained and bleeding on a limb is life-threatening.',
      },
      {
        heading: 'Shock',
        body: 'Pale, cold, clammy, weak, confused, rapid breathing? Lay flat if no spine injury suspected, keep warm and calm, minimise movement. Do not give food or drink if surgery may be needed. Watch breathing and bleeding.',
      },
      {
        heading: 'Burns',
        body: 'Cool with clean cool running water about 20 minutes if available. Remove rings/watches near the burn early. Cover loosely with clean non-fluffy cloth. No ice, butter, toothpaste, or oils. Large, facial, or electrical burns need urgent care.',
      },
      {
        heading: 'Choking (conscious adult)',
        body: 'If they cannot cough or speak: stand behind, fist above navel, upward thrusts until object clears or they become unresponsive — then follow local CPR training. Infants and children need age-specific technique — get trained.',
      },
      {
        heading: 'Limits of this guide',
        body: 'This is a reminder sheet, not certification. Take a first-aid/CPR class when you can. Chest pain, stroke signs (face/arm/speech), seizures that do not stop, or uncontrolled bleeding — escalate immediately.',
      },
    ],
  },
  {
    id: 'shelter-warmth',
    title: 'Shelter — stay warm or cool',
    summary: 'One-room strategy, insulation, heat-wave tactics, and safe heating rules.',
    category: 'shelter',
    tags: ['shelter', 'cold', 'heat', 'insulation', 'home', 'carbon monoxide'],
    priority: 'high',
    readMinutes: 6,
    sections: [
      {
        heading: 'One-room plan',
        body: 'Choose a safer interior room (fewer windows, stronger walls). Seal drafts with towels or plastic. Sleep off cold floors. Share blankets. Keep flashlights — candles are a fire risk.',
      },
      {
        heading: 'Heating without killing yourself',
        body: 'Any combustion heater or generator needs outdoor air rules. Carbon monoxide is silent. Use CO alarms if you have fuel heat. Never run a car or charcoal indoors to get warm.',
      },
      {
        heading: 'Heat without AC',
        body: 'Close curtains on sunny sides by day. Cross-ventilate at night if outdoor air is cooler. Wet cloth on neck/wrists. Drink before thirst. Check elderly, infants, and people on fluid-limiting meds often.',
      },
      {
        heading: 'If you leave home',
        body: 'Layers you can shed, compact tarp/poncho, cord, emergency blanket. Stay dry — wet cold drains heat fast. Agree a meeting point with family.',
      },
    ],
  },
  {
    id: 'power-light',
    title: 'Power, light & charging',
    summary: 'Torches, banks, radios, phone battery discipline, generator safety.',
    category: 'power',
    tags: ['power', 'battery', 'torch', 'generator', 'radio', 'phone', 'usb'],
    priority: 'high',
    readMinutes: 5,
    sections: [
      {
        heading: 'Core kit',
        body: 'LED headlamp + spare batteries (or USB rechargeable). Power bank charged monthly. Hand-crank or battery radio for official updates. Keep one light per floor if you can.',
      },
      {
        heading: 'Phone discipline',
        body: 'Low power mode. Dim screen. Airplane mode when you only need offline guides. Charge from car USB only with engine running outdoors — never in a closed garage.',
      },
      {
        heading: 'Generators',
        body: 'Outdoors only, away from windows and doors. Rated extension cords. Cool before refuelling. CO kills — no exceptions. Do not backfeed your house wiring unless a licensed transfer switch exists.',
      },
      {
        heading: 'Lighting safety',
        body: 'Prefer LEDs. Candles and oil lamps tip and ignite. Keep flammables away. Have a fire extinguisher if you use open flame at all.',
      },
    ],
  },
  {
    id: 'go-bag',
    title: 'Go-bag — leave in 10 minutes',
    summary: 'Documents, meds, kit, people and pets — a grab list under stress.',
    category: 'evacuate',
    tags: ['evacuate', 'go bag', 'bug out', 'checklist', 'documents', 'meds'],
    priority: 'critical',
    readMinutes: 5,
    sections: [
      {
        heading: 'Documents & money',
        body: 'IDs, some cash in small notes, key paper copies in a zip bag, emergency contacts written on paper (phones die). Photos of documents on an offline folder help as backup.',
      },
      {
        heading: 'Health',
        body: 'As many days of critical meds as you can, prescription copies, basic first-aid, glasses/contacts, masks if air is bad, personal hygiene.',
      },
      {
        heading: 'Kit',
        body: 'Water bottle, snacks, torch, power bank + cable, lighter, multi-tool, whistle, change of clothes, sturdy shoes, rain layer, small radio, trash bags.',
      },
      {
        heading: 'People & pets',
        body: 'Meeting point outside the neighbourhood. Who collects children. Pets: carrier, leash, food, water, meds. Tell one out-of-area person your plan if you can.',
      },
      {
        heading: 'Practice once',
        body: 'Walk through packing once on a calm day. Fix what does not fit. Re-check meds expiry every 6 months.',
      },
    ],
  },
  {
    id: 'home-prep',
    title: 'Home readiness (calm week)',
    summary: 'Risk list, family plan, shutoffs, and quiet stocks before a crisis.',
    category: 'home',
    tags: ['prepare', 'home', 'checklist', 'family plan', 'shutoff'],
    priority: 'standard',
    readMinutes: 6,
    sections: [
      {
        heading: 'Know your top risks',
        body: 'Write your top 3 local risks (heat, flood, quake, long outage, unrest, storms). One action for each. Vague fear wastes energy — named risks drive prep.',
      },
      {
        heading: 'Family communications plan',
        body: 'Two meeting points (near + far). One out-of-area contact. Who picks up kids. Print it. Do not rely on chat apps alone when towers fail.',
      },
      {
        heading: 'House checks',
        body: 'Smoke and CO alarms tested. Extinguisher accessible. Know gas/water/electric shutoffs. Torch on each floor. Power banks charged. Water + pantry rotation dates on a calendar.',
      },
      {
        heading: 'Neighbourhood',
        body: 'Know who nearby might need help (elderly, disability, infants). Share a spare key with someone you trust if that fits your culture and security.',
      },
    ],
  },
  {
    id: 'hygiene-waste',
    title: 'Hygiene when water is scarce',
    summary: 'Hands, toilet backup, trash, and stopping disease when plumbing fails.',
    category: 'hygiene',
    tags: ['hygiene', 'sanitation', 'toilet', 'waste', 'disease', 'soap'],
    priority: 'high',
    readMinutes: 5,
    sections: [
      {
        heading: 'Hands first',
        body: 'Soap + water when possible. ≥60% alcohol gel when hands are not visibly dirty. Always before eating and after toilet or waste handling.',
      },
      {
        heading: 'Toilet backup',
        body: 'If sewers fail: sturdy bucket, heavy bags, absorbent (sawdust/kitty litter), tight lid. Store tied bags away from food and water. Wash hands after. Follow local disposal rules when services return.',
      },
      {
        heading: 'Body & laundry',
        body: 'Sponge baths save water. Prioritise hands, face, groin, feet. Laundry can wait unless soiled with waste or blood — then bag separately.',
      },
      {
        heading: 'Pests & trash',
        body: 'Seal food waste. Closed bins. Flies and rodents spread disease fast in outages — deny them food and water.',
      },
    ],
  },
  {
    id: 'fire-safety',
    title: 'Fire & smoke — get out alive',
    summary: 'Escape first. Fight only tiny fires with a clear exit behind you.',
    category: 'safety',
    tags: ['fire', 'smoke', 'escape', 'extinguisher', 'pass'],
    priority: 'critical',
    readMinutes: 4,
    sections: [
      {
        heading: 'Escape beats heroics',
        body: 'Smoke kills — stay low. Feel doors with the back of your hand. If hot, use another exit. Close doors behind you. Meeting point outside. Never go back for things.',
      },
      {
        heading: 'Small fire only',
        body: 'Extinguisher only if the fire is tiny, you know PASS (Pull, Aim at base, Squeeze, Sweep), and you have a clear exit behind you. Otherwise get out and call help.',
      },
      {
        heading: 'Prevention',
        body: 'No overloaded sockets. Keep heaters clear. Kitchen: stay with cooking. Matches away from children. Test smoke alarms.',
      },
    ],
  },
  {
    id: 'comms-offline',
    title: 'Staying informed when networks fail',
    summary: 'Radio, SMS realities, rumour control, and how this offline app fits.',
    category: 'comms',
    tags: ['radio', 'news', 'offline', 'rumour', 'comms', 'sms'],
    priority: 'standard',
    readMinutes: 4,
    sections: [
      {
        heading: 'Channels that still work',
        body: 'Battery/hand-crank radio for official broadcasts. SMS sometimes works when data does not. Face-to-face neighbourhood updates — verify before acting.',
      },
      {
        heading: 'Rumour control',
        body: 'False “evacuate now” tips spread fast. Prefer official sources. Do not forward unverified panic. Write down what you heard and from whom.',
      },
      {
        heading: 'This app',
        body: 'Guides and search are stored on this device in the app. They do not need the internet. Optional AI later would be separate — search works without it.',
      },
    ],
  },
  {
    id: 'heat-wave',
    title: 'Heat wave — stay safe without AC',
    summary: 'Cooling the body, protecting vulnerable people, and heat illness signs.',
    category: 'shelter',
    tags: ['heat', 'heatstroke', 'summer', 'hydration', 'elderly'],
    priority: 'high',
    readMinutes: 5,
    sections: [
      {
        heading: 'Cool the person',
        body: 'Shade, loose light clothes, cool wet cloths on neck/armpits/groin, fan if air is not hotter than skin. Sip water often. Avoid heavy meals and alcohol.',
      },
      {
        heading: 'Cool the room',
        body: 'Block sun by day. Open windows when outside is cooler. One cooler room strategy. Limit oven use. Check fridge/freezer only briefly.',
      },
      {
        heading: 'Danger signs',
        body: 'Confusion, fainting, hot dry skin or continuous vomiting, seizures — cool aggressively and seek emergency care. Heat stroke is a medical emergency.',
      },
      {
        heading: 'Who to check',
        body: 'Elderly living alone, infants, outdoor workers, people on diuretics or heart meds. A twice-daily check-in saves lives.',
      },
    ],
  },
  {
    id: 'flood-basics',
    title: 'Flood & contaminated water',
    summary: 'Turn around, don’t drown. Contaminated surfaces, power, and cleanup basics.',
    category: 'safety',
    tags: ['flood', 'water', 'evacuate', 'electric', 'mould'],
    priority: 'critical',
    readMinutes: 5,
    sections: [
      {
        heading: 'Moving water',
        body: 'Do not walk or drive through flood water. Depth is deceptive; currents sweep people and cars. Turn around.',
      },
      {
        heading: 'Power & gas',
        body: 'If water entered the building, treat electricity as dangerous until checked. Shut off power at the main if you can do so dry and safe. Report gas smells — leave immediately.',
      },
      {
        heading: 'Contamination',
        body: 'Flood water can carry sewage and chemicals. Keep kids and pets out. Boil or use safe bottled water. Discard porous food that contacted flood water.',
      },
      {
        heading: 'Afterward',
        body: 'Dry fast to limit mould. Wear gloves/boots for cleanup. Photos for insurance if relevant. Follow local health notices on vaccines or water advisories.',
      },
    ],
  },
  {
    id: 'kids-elderly',
    title: 'Kids & elderly in a crisis',
    summary: 'Different needs: meds, mobility, calm routines, and who checks on whom.',
    category: 'home',
    tags: ['kids', 'elderly', 'family', 'meds', 'care'],
    priority: 'high',
    readMinutes: 5,
    sections: [
      {
        heading: 'Children',
        body: 'Keep a comfort item, simple explanations, and a name card with contact info if separated. Never leave children near flood, fire, or open flame “just a minute.” Formula and diapers in the go-bag.',
      },
      {
        heading: 'Elderly & disability',
        body: 'Extra meds, glasses, hearing aids + batteries, mobility aids, written medication list. Plan how to move downstairs without lift power. Assign a check-in buddy.',
      },
      {
        heading: 'Calm routines',
        body: 'Meals, hydration, and sleep matter more under stress. Limit graphic news around children. Give helpers one clear job each.',
      },
    ],
  },
  {
    id: 'mental-calm',
    title: 'Stress, panic & decision fatigue',
    summary: 'Steady the mind so you can act. Simple grounding when fear spikes.',
    category: 'comms',
    tags: ['stress', 'panic', 'mental', 'calm', 'sleep'],
    priority: 'standard',
    readMinutes: 4,
    sections: [
      {
        heading: 'When panic rises',
        body: 'Name five things you see, four you feel, three you hear. Slow exhale longer than inhale. Panic wants speed — give yourself 60 seconds before big moves.',
      },
      {
        heading: 'Decide in small steps',
        body: 'Write: safety now → water/food → information → next 24 hours. One page beats a racing mind. Share the plan so others stop guessing.',
      },
      {
        heading: 'Sleep & morale',
        body: 'Rest in shifts if you must watch. Sugar and caffeine help briefly then crash. Connection (even brief) lowers fear. Grief and anger are normal — they are not failure.',
      },
      {
        heading: 'Get help',
        body: 'If someone talks about wanting to die or cannot stop panic for hours, treat it as urgent and seek professional/emergency help when reachable.',
      },
    ],
  },
  {
    id: 'digital-prep',
    title: 'Phones & digital prep (offline)',
    summary: 'What to download before signal dies, and how to use a phone sparingly.',
    category: 'comms',
    tags: ['phone', 'maps', 'offline', 'battery', 'contacts', 'documents'],
    priority: 'standard',
    readMinutes: 4,
    sections: [
      {
        heading: 'Before the outage',
        body: 'Download offline maps for your city. Save key contacts on paper. Keep document photos in an offline album. Charge power banks. Learn how to enable hotspot for one essential device only.',
      },
      {
        heading: 'During the outage',
        body: 'This Survival Kit works offline. Use radio for news. Send short SMS when needed. Avoid video calls that burn battery and congest towers.',
      },
      {
        heading: 'Privacy & scams',
        body: 'Crises attract phishing (“urgent aid” links). Do not share OTPs. Prefer official channels for donations and instructions.',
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
