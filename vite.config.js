import os from 'node:os';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Place Vite's dependency cache outside OneDrive-synced node_modules to prevent EPERM rmdir locks on Windows.
export default defineConfig({
  plugins: [react()],
  cacheDir: path.join(os.tmpdir(), 'vite-moss-meridian'),
});
