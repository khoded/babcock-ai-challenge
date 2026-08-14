// Vite plugin: serve the repo-root `models/` directory at the `/models/` URL
// for every app, so a single downloaded copy is shared across all starters.
//
// Each app sets env.localModelPath = '/models/'. In dev this middleware answers
// those requests from <repo-root>/models/. On build, the folder is copied into
// the app's dist/models so a production build stays self-contained.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHARED_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SHARED_DIR, '..');
const MODELS_DIR = path.join(REPO_ROOT, 'models');

const MIME = {
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.onnx': 'application/octet-stream',
  '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm',
};

export function sharedModels() {
  let outDir;

  return {
    name: 'shared-models',

    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },

    configureServer(server) {
      server.middlewares.use('/models', (req, res, next) => {
        const rel = decodeURIComponent((req.url || '/').split('?')[0]);
        const filePath = path.normalize(path.join(MODELS_DIR, rel));

        // Prevent path traversal outside the models directory.
        if (filePath !== MODELS_DIR && !filePath.startsWith(MODELS_DIR + path.sep)) {
          res.statusCode = 403;
          return res.end('Forbidden');
        }

        fs.stat(filePath, (err, stat) => {
          if (err || !stat.isFile()) {
            // Return a real 404 (not Vite's SPA index.html fallback) so
            // transformers.js falls back to the remote model in remote/auto mode.
            res.statusCode = 404;
            return res.end('Not found');
          }
          res.setHeader(
            'Content-Type',
            MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
          );
          res.setHeader('Content-Length', stat.size);
          fs.createReadStream(filePath).pipe(res);
        });
      });
    },

    async closeBundle() {
      if (!fs.existsSync(MODELS_DIR)) return;
      const dest = path.join(outDir, 'models');
      await fsp.cp(MODELS_DIR, dest, { recursive: true });
    },
  };
}
