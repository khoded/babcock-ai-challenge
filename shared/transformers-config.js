import { env } from '@huggingface/transformers';

export function configureTransformers() {
  const mode = import.meta.env.VITE_MODEL_MODE || 'remote';
  env.allowLocalModels = true;
  env.localModelPath = '/models/';

  if (mode === 'local') {
    env.allowRemoteModels = false;
  } else if (mode === 'remote') {
    env.allowRemoteModels = true;
  } else {
    // auto: local path is checked first; remote remains available as fallback
    env.allowRemoteModels = true;
  }

  return mode;
}

export function preferredDevice() {
  return typeof navigator !== 'undefined' && navigator.gpu ? 'webgpu' : 'wasm';
}
