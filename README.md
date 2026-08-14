# Babcock University × ZEISS Digital Partners — AI Challenge

A 60-minute multidisciplinary AI innovation sprint for ~30 students split into four teams.

## Workshop principle

Students start from a working AI capability and turn it into a useful product. Coding is optional; product thinking, design, testing, responsible AI, business impact and storytelling all count.

## The four teams

| Group | Sector | Starter | Challenge |
|---|---|---|---|
| 1 | Health & Wellbeing | Speech-to-text | Build a private voice wellbeing journal. Do not diagnose. |
| 2 | Finance | Zero-shot text classification | Build a smart expense sorter or financial triage tool. |
| 3 | Technology | Semantic search | Build an offline help desk over local FAQ content. |
| 4 | Sustainability | Object detection | Build a recycling assistant from camera/image recognition. |

## Fast bootstrap

```bash
npm install
npm run dev:health
# or dev:finance / dev:technology / dev:sustainability
```

By default, models are downloaded from Hugging Face on first run and inference happens on the student's machine in the browser. No cloud inference API is used.

## Local model mode

Each starter supports a local-only mode by setting:

```bash
npm run download:models              # download all models to repo-root models/
VITE_MODEL_MODE=local npm run dev:finance
```

Models are downloaded once into a shared `models/` folder at the repo root, and
every app can access it. See [MODEL-SETUP.md](MODEL-SETUP.md).

## Team deliverable

Each team presents:

- **Problem** — What are you solving?
- **User** — Who needs it?
- **AI Solution** — What does the product do?
- **Prototype** — Show how it could work.
- **Risk** — Where could the AI fail?
- **Impact** — Why is it useful?

## Suggested 60-minute flow

- 10 min — Explore the starter and understand the capability
- 10 min — Define problem, user and outcome
- 20 min — Create / adapt / prototype
- 10 min — Break the AI and identify failure modes
- 10 min — Prepare a 3-minute pitch

See [FACILITATOR-GUIDE.md](FACILITATOR-GUIDE.md) for the full running guide.
