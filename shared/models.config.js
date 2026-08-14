// Single source of truth for which Hugging Face model each starter app uses.
// The download script stages these under <repo-root>/models/<owner>/<name>/
// and every app's Vite dev server serves that shared folder at /models/.

export const MODELS = {
  health: {
    app: 'health-voice-journal',
    id: 'onnx-community/whisper-tiny.en',
    task: 'automatic-speech-recognition',
  },
  finance: {
    app: 'finance-expense-sorter',
    id: 'MoritzLaurer/deberta-v3-xsmall-zeroshot-v1.1-all-33',
    task: 'zero-shot-classification',
  },
  technology: {
    app: 'technology-offline-helpdesk',
    id: 'Supabase/gte-small',
    task: 'feature-extraction',
  },
  sustainability: {
    app: 'sustainability-recycling-assistant',
    id: 'Xenova/detr-resnet-50',
    task: 'object-detection',
  },
};
