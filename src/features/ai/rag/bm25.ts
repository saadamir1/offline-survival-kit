/**
 * Okapi BM25 — industry-standard sparse retrieval (Elasticsearch / Lucene family).
 * No embeddings, no vector DB, tiny RAM — fits offline mobile RAG.
 */

export type Bm25Doc = {
  id: string;
  /** Pre-tokenized fields */
  tokens: string[];
};

export type Bm25Hit = {
  id: string;
  score: number;
};

const K1 = 1.2;
const B = 0.75;

export class Bm25Index {
  private readonly docs: Bm25Doc[];
  private readonly df = new Map<string, number>();
  private readonly avgdl: number;
  private readonly N: number;

  constructor(docs: Bm25Doc[]) {
    this.docs = docs;
    this.N = docs.length || 1;
    let totalLen = 0;
    for (const doc of docs) {
      totalLen += doc.tokens.length;
      const seen = new Set(doc.tokens);
      for (const t of seen) {
        this.df.set(t, (this.df.get(t) ?? 0) + 1);
      }
    }
    this.avgdl = docs.length ? totalLen / docs.length : 1;
  }

  search(queryTokens: string[], limit = 5): Bm25Hit[] {
    if (!queryTokens.length || !this.docs.length) return [];
    const qtf = new Map<string, number>();
    for (const t of queryTokens) qtf.set(t, (qtf.get(t) ?? 0) + 1);

    const scored: Bm25Hit[] = [];
    for (const doc of this.docs) {
      const tf = new Map<string, number>();
      for (const t of doc.tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
      const dl = doc.tokens.length || 1;
      let score = 0;
      for (const [term, qCount] of qtf) {
        const f = tf.get(term) ?? 0;
        if (f === 0) continue;
        const n = this.df.get(term) ?? 0;
        const idf = Math.log(1 + (this.N - n + 0.5) / (n + 0.5));
        const denom = f + K1 * (1 - B + B * (dl / this.avgdl));
        score += idf * ((f * (K1 + 1)) / denom) * qCount;
      }
      if (score > 0) scored.push({ id: doc.id, score });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
