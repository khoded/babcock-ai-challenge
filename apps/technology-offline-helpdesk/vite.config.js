import { defineConfig } from 'vite';
import { sharedModels } from '../../shared/vite-shared-models.js';

// sharedModels() serves the repo-root `models/` folder at /models/ so every
// starter can reuse one downloaded copy (see: npm run download:models).
export default defineConfig({
  plugins: [sharedModels()],
});
