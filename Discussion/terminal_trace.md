# Terminal trace — Offline Survival Kit

Newest on top.

## 2026-12-11 — Scaffold from foundation

```powershell
$env:npm_config_cache = "D:\MYAPPS\.npm-cache"
robocopy D:\MYAPPS\mobile-foundation D:\MYAPPS\offline-survival-kit /E /XD node_modules .git .expo dist
cd D:\MYAPPS\offline-survival-kit
npm install
npx expo start
```
