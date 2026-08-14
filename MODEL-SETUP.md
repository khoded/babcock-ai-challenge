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

### Download models once, share across all apps

Instead of staging files per app, download them once into a shared `models/`
directory at the repo root. Every app's dev server serves that folder at
`/models/`, so all four starters reuse a single copy.

```bash
npm run download:models          # all four models
npm run download:technology      # just one app's model
# also: download:health / download:finance / download:sustainability
```

This stages files as:

```text
models/<model-owner>/<model-name>/
```

which is exactly what `env.localModelPath = '/models/'` + the model id resolves
to. Files are cached — re-running skips anything already downloaded. The
`models/` directory is git-ignored.

Then run any app in local mode:

```bash
VITE_MODEL_MODE=local npm run dev:technology
```

The app config sets a local model path and disables remote models when `local`
is selected. In `remote`/`auto` mode a missing local file returns a clean 404 so
the app transparently falls back to downloading from Hugging Face.

A production `npm run build` copies the shared `models/` folder into the app's
`dist/models` so the built app stays self-contained.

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
