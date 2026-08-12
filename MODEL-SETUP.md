# Model Setup

## Default: remote download, local inference

This is the recommended workshop path.

The browser downloads the model from Hugging Face the first time it is needed. After loading, inference happens locally on the laptop using WebGPU where available, otherwise WASM/CPU.

This gives the fastest bootstrap while keeping user inputs on the machine.

## Fully local / offline mode

Each project reads `VITE_MODEL_MODE`:

- `remote` — download from Hugging Face at startup (default)
- `local` — allow only locally staged model files
- `auto` — prefer local files, allow remote fallback

Example:

```bash
VITE_MODEL_MODE=local npm run dev:technology
```

For local mode, put the matching model repository contents under:

```text
apps/<project>/public/models/<model-owner>/<model-name>/
```

The app config sets a local model path and disables remote models when `local` is selected.

## Laptop guidance

| Laptop | Recommended runtime |
|---|---|
| Modern laptop with supported GPU/browser | WebGPU |
| Older/basic laptop | Smaller/quantized model + WASM |
| Weak internet | Pre-download model locally |
| No internet | Local model + WebGPU/WASM |

## Important distinction

**Remote model source does not mean remote inference.**

Remote mode:

`Hugging Face → model download → browser → local inference`

Local mode:

`local model folder → browser → local inference`
