# Offline AI

## Models (pick one in Settings)

| Model | Storage | RAM (approx while loaded) | Fit |
|-------|---------|---------------------------|-----|
| SmolLM2 135M Q4 | ~101 MB | ~0.5 GB | Weak phones |
| SmolLM2 135M Q8 | ~138 MB | ~0.6 GB | Tiny, sharper |
| SmolLM2 360M Q4 | ~258 MB | ~1.0 GB | Mid phones |
| Qwen2.5 0.5B Q4 | ~379 MB | ~1.5 GB | Stronger chat |
| Llama 3.2 1B Q4 | ~770 MB | ~2.8 GB | High-end only |

Sources: public Hugging Face GGUF (bartowski). Probed HTTP 200 at ship time. No token required.

RAM figures are **rough** (weights + context). Real phones vary.

## Flow

1. Settings → select model → Download (probes URL first).
2. Ask tab → retrieve guide chunks → neural if `llama.rn` native build, else extractive.

## Native build

```bash
npx expo run:android
```
