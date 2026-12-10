export type ChecklistItem = {
  id: string;
  label: string;
};

export type PrepChecklist = {
  id: string;
  title: string;
  summary: string;
  items: ChecklistItem[];
};

/** Interactive prep lists — progress saved on device (AsyncStorage). */
export const PREP_CHECKLISTS: PrepChecklist[] = [
  {
    id: 'home-72h',
    title: '72-hour home kit',
    summary: 'Minimum stocks if you shelter at home for three days.',
    items: [
      { id: 'w1', label: 'Water: ≥3 litres/person/day for 3 days' },
      { id: 'f1', label: 'Food: 3 days ready-to-eat / low-cook' },
      { id: 'l1', label: 'Light: torch/headlamp + spare power' },
      { id: 'r1', label: 'Radio (battery or crank) for updates' },
      { id: 'm1', label: 'Critical meds + basic first-aid' },
      { id: 'p1', label: 'Power bank charged this month' },
      { id: 'h1', label: 'Hygiene: soap, gel, trash bags' },
      { id: 'c1', label: 'Paper contacts + meeting point written' },
    ],
  },
  {
    id: 'go-bag-pack',
    title: 'Go-bag packed',
    summary: 'Confirm the bag is ready before you need it.',
    items: [
      { id: 'd1', label: 'IDs + cash + document copies in zip bag' },
      { id: 'm2', label: 'Meds / prescriptions / glasses' },
      { id: 'w2', label: 'Water bottle + snacks' },
      { id: 't1', label: 'Torch + power bank + cable' },
      { id: 'c2', label: 'Clothes + sturdy shoes + rain layer' },
      { id: 'k1', label: 'Multi-tool / lighter / whistle' },
      { id: 'a1', label: 'Small first-aid + hygiene' },
      { id: 'p2', label: 'Pet kit if needed (leash, food, water)' },
    ],
  },
  {
    id: 'family-plan',
    title: 'Family plan done',
    summary: 'Everyone knows where to meet and who to call.',
    items: [
      { id: 'm3', label: 'Near meeting point agreed' },
      { id: 'm4', label: 'Far meeting point agreed' },
      { id: 'o1', label: 'Out-of-area contact named' },
      { id: 'k2', label: 'School / childcare pickup plan' },
      { id: 's1', label: 'Plan printed / on fridge' },
      { id: 'n1', label: 'One neighbour who can check on you' },
    ],
  },
  {
    id: 'outage-tonight',
    title: 'Power outage tonight',
    summary: 'Quick actions when the lights just died.',
    items: [
      { id: 'l2', label: 'Find torch / phone light — no open flame first' },
      { id: 'f2', label: 'Keep fridge/freezer closed' },
      { id: 'u1', label: 'Unplug sensitive electronics if storms' },
      { id: 'w3', label: 'Fill clean containers if water still runs' },
      { id: 'i1', label: 'Check on vulnerable household members' },
      { id: 'r2', label: 'Radio / official updates — ignore rumours' },
    ],
  },
];

export function getChecklistById(id: string): PrepChecklist | undefined {
  return PREP_CHECKLISTS.find((c) => c.id === id);
}
