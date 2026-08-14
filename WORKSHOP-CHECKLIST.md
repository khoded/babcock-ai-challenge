# Workshop Readiness Checklist

## Before the visit

- Install Node.js 20+ on facilitator/demo laptops.
- Clone/download this repository.
- Run `npm install` while internet is available.
- Start each of the four apps once so the browser can cache remote model files.
- For laptops that must work offline, run `npm run download:models` once to stage every model into the shared repo-root `models/` folder, then test with `VITE_MODEL_MODE=local`.
- Test Chrome or Edge; WebGPU is preferred where available and WASM is the fallback.
- Test microphone permission for the Health starter.
- Keep 4 facilitator laptops as fallback — one per group if possible.

## On the day

Each team should first run its assigned starter, then spend the majority of the hour changing the product idea rather than debugging setup.

### Group commands

```bash
npm run dev:health
npm run dev:finance
npm run dev:technology
npm run dev:sustainability
```

## Success condition

A team does not need to ship production code. It must be able to explain and demonstrate:

1. the problem,
2. the user,
3. the AI capability,
4. the prototype,
5. one failure/risk,
6. the expected impact.
