# Survival Kit

Offline preparedness app for your phone. Guides, checklists, search, and optional on-device AI — **no account and no network** for core use.

Built on [mobile-foundation](https://github.com/saadamir1/mobile-foundation).

---

## What you get

| Area | What it does |
|------|----------------|
| **Guides** | Bundled preparedness topics (water, first aid, heat, go-bag, and more) |
| **Search** | Find sections on the device |
| **My kit** | Checklists, saved guides, recently opened |
| **Ask** | Optional offline Q&A over those guides |
| **Tools** | Compass, screen light, SOS flash (no signal needed) |
| **Map** | Offline city packs (OpenFreeMap / OSM) — download once on Wi‑Fi |
| **Settings** | Theme, model download, developer system prompt |

Content ships **inside the app**. Bookmarks and checklist ticks stay in on-phone storage (AsyncStorage).

---

## Ask / offline AI (optional)

1. **Retrieval:** BM25 + survival synonyms (sparse RAG). No vector database. Light on RAM.
2. **Answer:** On-device GGUF via `llama.rn` when installed; otherwise short extracts from matching guides.
3. **Memory:** Last ~2 chat turns + a short extractive gist of older turns (no second model call to summarize).
4. **Efficiency:** Model loads when needed, unloads after idle / when you leave the app.

Pick a model in Settings (Tiny → Large). Each card shows maker, phone fit, storage, and RAM. Details: [`docs/OFFLINE_AI.md`](docs/OFFLINE_AI.md).

---

## Install on Android (standalone APK)

Expo Go needs the laptop. For real use with the laptop closed:

1. Log in to Expo (`npx eas-cli login`)
2. Build: `npx eas-cli build -p android --profile preview`
3. Install the APK from [EAS builds](https://expo.dev/accounts/saadamir1/projects/offline-survival-kit/builds)

---

## Develop

```bash
cd D:\MYAPPS\offline-survival-kit
npm install
npx expo start
```

| Command | Purpose |
|---------|---------|
| `npm start` | Expo |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Lint |
| `npx --yes tsx scripts/smoke-rag.ts` | Quick retrieval smoke test |

---

## Docs

- [`docs/OFFLINE_AI.md`](docs/OFFLINE_AI.md) — models, RAG, memory, battery notes  
- [`docs/PRODUCT.md`](docs/PRODUCT.md) — product notes  
- [`docs/FOUNDATION.md`](docs/FOUNDATION.md) — foundation fork notes  

---

## Not in scope (yet)

- Cloud sync  
- Live emergency APIs  

Educational preparedness only — not a substitute for professional medical or emergency advice.
