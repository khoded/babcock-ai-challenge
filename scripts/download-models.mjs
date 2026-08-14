#!/usr/bin/env node
// Download Hugging Face model files needed for transformers.js into the
// repo-root `models/` directory so every app can share one local copy.
//
// Usage:
//   node scripts/download-models.mjs               # all apps
//   node scripts/download-models.mjs finance       # one app (key from models.config.js)
//   node scripts/download-models.mjs finance tech  # several
//
// Files are staged as: <repo-root>/models/<owner>/<name>/<file>
// which is exactly what env.localModelPath='/models/' + the model id resolves to.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from '../shared/models.config.js';

const HF_BASE = process.env.HF_ENDPOINT || 'https://huggingface.co';
const REPO_ROOT = path.resolve(fileURLToPath(import.meta.url), '../..');
const MODELS_DIR = path.join(REPO_ROOT, 'models');

// transformers.js only needs ONNX weights + config/tokenizer/vocab files.
// Skip the heavy PyTorch / TensorFlow / Flax weights that also live in the repo.
const SKIP_EXT = new Set([
  '.bin', '.safetensors', '.pt', '.pth', '.ckpt', '.h5',
  '.msgpack', '.ot', '.tflite', '.pb', '.gguf',
]);
// Repo housekeeping files transformers.js never reads.
const SKIP_FILES = new Set(['.gitattributes', 'README.md', 'LICENSE']);

function selectApps(argv) {
  const keys = argv.filter((a) => !a.startsWith('-'));
  if (keys.length === 0) return Object.entries(MODELS);
  const picked = [];
  for (const raw of keys) {
    const key = Object.keys(MODELS).find(
      (k) => k === raw || k.startsWith(raw) || MODELS[k].app === raw,
    );
    if (!key) {
      console.error(`Unknown app "${raw}". Known: ${Object.keys(MODELS).join(', ')}`);
      process.exit(1);
    }
    if (!picked.includes(key)) picked.push(key);
  }
  return picked.map((k) => [k, MODELS[k]]);
}

async function listRepoFiles(id) {
  const res = await fetch(`${HF_BASE}/api/models/${id}`);
  if (!res.ok) throw new Error(`HF API ${res.status} for ${id}`);
  const data = await res.json();
  return (data.siblings || [])
    .map((s) => s.rfilename)
    .filter((f) => !SKIP_EXT.has(path.extname(f).toLowerCase()))
    .filter((f) => !SKIP_FILES.has(path.basename(f)));
}

async function downloadFile(id, rfilename, destDir) {
  const dest = path.join(destDir, rfilename);
  await fsp.mkdir(path.dirname(dest), { recursive: true });

  const url = `${HF_BASE}/${id}/resolve/main/${rfilename}?download=true`;
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${res.status} downloading ${rfilename}`);

  const size = Number(res.headers.get('content-length')) || 0;
  process.stdout.write(`  ↓ ${rfilename}${size ? ` (${(size / 1e6).toFixed(1)} MB)` : ''}\n`);

  const tmp = `${dest}.part`;
  await fsp.writeFile(tmp, res.body);
  await fsp.rename(tmp, dest);
}

async function stageModel(id) {
  const destDir = path.join(MODELS_DIR, id);
  const files = await listRepoFiles(id);
  if (files.length === 0) throw new Error(`No downloadable files found for ${id}`);
  for (const f of files) {
    const existing = path.join(destDir, f);
    if (fs.existsSync(existing)) {
      process.stdout.write(`  = ${f} (cached)\n`);
      continue;
    }
    await downloadFile(id, f, destDir);
  }
  return destDir;
}

async function main() {
  const apps = selectApps(process.argv.slice(2));
  await fsp.mkdir(MODELS_DIR, { recursive: true });

  console.log(`Staging models into ${path.relative(REPO_ROOT, MODELS_DIR)}/\n`);
  for (const [key, m] of apps) {
    console.log(`• ${key} — ${m.id}`);
    const dir = await stageModel(m.id);
    console.log(`  ✓ ${path.relative(REPO_ROOT, dir)}\n`);
  }
  console.log('Done. Run any app with VITE_MODEL_MODE=local to use these files.');
}

main().catch((err) => {
  console.error(`\nDownload failed: ${err.message}`);
  process.exit(1);
});
