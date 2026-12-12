# Terminal trace — Offline Survival Kit

Newest on top.

## 2026-12-13 — Offline maps

```powershell
cd D:\MYAPPS\offline-survival-kit
npm install @maplibre/maplibre-react-native
npm run typecheck
npm run smoke:maps
# EAS preview required for real map + pack download (not web)
```

## 2026-12-13 — Web UI preview (no phone)

```powershell
cd D:\MYAPPS\offline-survival-kit
$env:npm_config_cache = "D:\MYAPPS\.npm-cache"
$env:TEMP = "D:\MYAPPS\.tmp"; $env:TMP = "D:\MYAPPS\.tmp"
npx expo start --web --port 8082 --clear
# open http://localhost:8082/
# note: native AI download/compass sensors limited on web; UI layout works
```

## 2026-12-11 — Offline tools pack

```powershell
cd D:\MYAPPS\offline-survival-kit
# already: expo-sensors, expo-brightness, expo-keep-awake
npm run typecheck
# then: personal gh → commit/push → office gh → eas preview (no wait)
```

## 2026-12-11 — Scaffold from foundation

```powershell
$env:npm_config_cache = "D:\MYAPPS\.npm-cache"
robocopy D:\MYAPPS\mobile-foundation D:\MYAPPS\offline-survival-kit /E /XD node_modules .git .expo dist
cd D:\MYAPPS\offline-survival-kit
npm install
npx expo start
```
