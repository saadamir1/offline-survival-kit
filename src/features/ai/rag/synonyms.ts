/**
 * Domain synonym expansion — cheap query rewrite for survival intents.
 * Lets BM25 match “how do I purify water” ↔ boil / bleach / filter sections.
 */

const GROUPS: string[][] = [
  ['water', 'drink', 'drinking', 'hydrate', 'hydration', 'thirst', 'litre', 'liter', 'purify', 'purification', 'boil', 'boiling', 'bleach', 'filter', 'filtration', 'dehydration'],
  ['food', 'eat', 'eating', 'pantry', 'canned', 'rations', 'fridge', 'freezer', 'cook', 'cooking', 'stove', 'outage'],
  ['bleed', 'bleeding', 'blood', 'wound', 'wounds', 'tourniquet', 'pressure', 'bandage', 'firstaid', 'aid', 'cpr', 'shock', 'burn', 'burns', 'stroke', 'seizure', 'chest'],
  ['heat', 'hot', 'heatstroke', 'sun', 'shade', 'cooling', 'sweat'],
  ['cold', 'hypothermia', 'freeze', 'freezing', 'warmth', 'blanket'],
  ['shelter', 'tent', 'roof', 'home', 'house', 'evacuate', 'evacuation', 'bag', 'gobag', 'bugout', 'kit'],
  ['power', 'electric', 'electricity', 'battery', 'batteries', 'generator', 'phone', 'charge', 'charging', 'light', 'flashlight'],
  ['radio', 'comms', 'communication', 'signal', 'network', 'news', 'informed'],
  ['hygiene', 'sanitation', 'toilet', 'wash', 'soap', 'trash', 'waste', 'pest'],
  ['safety', 'secure', 'security', 'lock', 'danger', 'hazard'],
];

const LOOKUP = new Map<string, string[]>();
for (const group of GROUPS) {
  for (const term of group) {
    LOOKUP.set(term, group);
  }
}

/** Expand query tokens with domain synonyms (capped). */
export function expandQueryTokens(tokens: string[], maxExtra = 8): string[] {
  const out = new Set(tokens);
  let added = 0;
  for (const t of tokens) {
    const group = LOOKUP.get(t);
    if (!group) continue;
    for (const g of group) {
      if (out.has(g)) continue;
      out.add(g);
      added += 1;
      if (added >= maxExtra) return [...out];
    }
  }
  return [...out];
}
