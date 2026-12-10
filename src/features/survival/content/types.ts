export type GuideCategory =
  | 'water'
  | 'food'
  | 'first_aid'
  | 'shelter'
  | 'power'
  | 'evacuate'
  | 'home'
  | 'hygiene'
  | 'safety'
  | 'comms';

export type GuideSection = {
  heading: string;
  body: string;
};

export type SurvivalGuide = {
  id: string;
  title: string;
  summary: string;
  category: GuideCategory;
  tags: string[];
  priority: 'critical' | 'high' | 'standard';
  readMinutes: number;
  sections: GuideSection[];
};

export type SearchHit = {
  guide: SurvivalGuide;
  score: number;
  snippet: string;
};
