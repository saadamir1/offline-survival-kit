/**
 * Local RAG smoke — no phone needed.
 * Run: npx --yes tsx scripts/smoke-rag.ts
 */
import { searchGuideChunks } from '../src/features/ai/rag/guide-index';

const cases: { q: string; expectEmpty?: boolean; expectTopic?: string }[] = [
  { q: 'Hi there', expectEmpty: true },
  { q: 'hello', expectEmpty: true },
  { q: 'How do I store water?', expectTopic: 'water' },
  { q: 'purify drinking water boil', expectTopic: 'water' },
  { q: 'someone is bleeding badly', expectTopic: 'first' },
  { q: 'go bag what to pack', expectTopic: 'evacu' },
];

let failed = 0;
for (const c of cases) {
  const hits = searchGuideChunks(c.q, 2);
  const titles = hits.map((h) => h.guideTitle).join(' | ') || '(none)';
  const okEmpty = c.expectEmpty ? hits.length === 0 : true;
  const okTopic = c.expectTopic
    ? hits.some(
        (h) =>
          h.guideId.includes(c.expectTopic!) ||
          h.guideTitle.toLowerCase().includes(c.expectTopic!) ||
          h.category.includes(c.expectTopic!),
      )
    : true;
  const pass = okEmpty && okTopic;
  if (!pass) failed += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  "${c.q}" → ${titles}`);
}

process.exit(failed ? 1 : 0);
