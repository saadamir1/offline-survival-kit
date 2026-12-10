# Survival Kit (offline)

Offline preparedness guides + on-device search. Forked from [mobile-foundation](https://github.com/saadamir1/mobile-foundation).

**No account. No network required for core use.**

## Run

```bash
cd D:\MYAPPS\offline-survival-kit
npm install
npx expo start
```

Open with **Expo Go**.

## Where content lives

**On the phone, inside the app** — TypeScript modules bundled at build time.  
Not a server. Not “in the browser” (web demo still uses the same JS bundle on device/PC).  
Bookmarks + checklist ticks use **AsyncStorage** on the device.

## What’s in

- 15 detailed offline guides (water, food, first aid, shelter, power, go-bag, home, hygiene, fire, comms, heat, flood, kids/elderly, stress, digital prep)
- On-device search
- **My kit:** checklists, saved guides, recently opened
- Home · Guides · My kit · Search · Settings
- Light / dark / system
- Auth left **off**

## Not yet

- On-device LLM / RAG chat
- Cloud sync
- Live emergency APIs

## Scripts

| Command | Purpose |
|---------|---------|
| `npm start` | Expo |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | Expo lint |
