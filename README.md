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

## What’s in v1

- 10 bundled guides (water, food, first aid, shelter, power, go-bag, home prep, hygiene, fire, comms)
- Full-text style search on device
- Home critical queue · Guides browse · Search · Settings
- Light / dark / system theme
- Auth left **off** (foundation stub unused)

## Not in v1

- On-device LLM / chat (optional later)
- Live emergency APIs
- Medical certification claims

## Scripts

| Command | Purpose |
|---------|---------|
| `npm start` | Expo |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | Expo lint |
