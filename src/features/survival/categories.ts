import type { GuideCategory } from '@/features/survival/content/types';

export const CATEGORY_ORDER: GuideCategory[] = [
  'water',
  'food',
  'first_aid',
  'shelter',
  'power',
  'evacuate',
  'home',
  'hygiene',
  'safety',
  'comms',
];

export const CATEGORY_LABEL: Record<GuideCategory, string> = {
  water: 'Water',
  food: 'Food',
  first_aid: 'First aid',
  shelter: 'Shelter',
  power: 'Power',
  evacuate: 'Evacuate',
  home: 'Home prep',
  hygiene: 'Hygiene',
  safety: 'Safety',
  comms: 'Comms',
};
