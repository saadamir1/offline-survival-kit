# Offline AI

## Diagnosis (why “Hi there” used to dump guides)

| Layer | Role | Issue we fixed |
|-------|------|----------------|
| Retrieval | Find guide sections | Naive keyword match pulled weak hits (`there` in many texts) |
| Prompt | Tell the model how to answer | Needed clearer “answer the user; ignore unrelated context” |
| Model (Qwen 0.5B etc.) | Generate text | Tiny models **copy** bad context — they are not the root cause alone |
| Guides | Source text | Fine — problem was retrieval + grounding |

## RAG (no vector DB)

Professional **sparse** RAG for edge (industry default when dense embeddings are too heavy):

1. Chunk guides by section (bundled offline)
2. **BM25** over body + boosted title/heading/tags
3. **Domain synonym expansion** (water ↔ purify/boil/filter…)
4. Score threshold + light guide diversity
5. Pass **top 2** chunks only into the prompt

No Pinecone / Chroma / SQLite vectors. No second embedding model in RAM.

## Models (pick one in Settings)

| Model | Storage | RAM (approx while loaded) | Fit |
|-------|---------|---------------------------|-----|
| SmolLM2 135M Q4 | ~101 MB | ~0.5 GB | Weak phones |
| SmolLM2 135M Q8 | ~138 MB | ~0.6 GB | Tiny, sharper |
| SmolLM2 360M Q4 | ~258 MB | ~1.0 GB | Mid phones |
| Qwen2.5 0.5B Q4 | ~379 MB | ~1.5 GB | Stronger chat |
| Llama 3.2 1B Q4 | ~770 MB | ~2.8 GB | High-end only |

## Memory / battery patterns we use

- Load GGUF **on demand** for Ask (not forever at app start)
- **Unload after ~90s idle** and when app backgrounds
- Smaller `n_ctx` (1024–1536) + 2 CPU threads → less KV-cache RAM / heat
- Short max tokens + grounded prompt → less generation work
- **Recent chat window:** last ~2 turns, truncated (~480 chars total). Stays inside the same `n_ctx` — extra RAM is roughly **a few MB of KV cache**, not another model copy

Yes: keeping a model loaded uses a large RAM slice and drains battery while inferencing. Unload when idle is the main fix.

## Flow

1. Settings → select model → Download
2. Ask → BM25 RAG → neural if `llama.rn`, else extractive from same chunks

## Smoke

```bash
npx --yes tsx scripts/smoke-rag.ts
```
