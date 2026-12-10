# Offline AI

## Flow

1. **Settings → Download model** — probes Hugging Face, then downloads ~100MB GGUF into app document storage.
2. **Ask tab** — retrieves matching guide sections (keyword RAG), then:
   - **Native / dev build** (`llama.rn` linked): neural completion with that context.
   - **Expo Go**: same retrieval; **extractive** answers from guide text (GGUF cannot run inside Expo Go).

## Model source (verified)

- Primary: `bartowski/SmolLM2-135M-Instruct-GGUF` → `SmolLM2-135M-Instruct-Q4_K_M.gguf` (~105MB, HTTP 200)
- Fallback: `QuantFactory/SmolLM2-135M-Instruct-GGUF`

No HF token required for these public files.

## Native build (full neural)

```bash
cd D:\MYAPPS\offline-survival-kit
npx expo prebuild
npx expo run:android
# or EAS: eas build -p android --profile development
```

Then open the **dev client** (not Expo Go), download the model once, use Ask.
