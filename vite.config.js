import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import offlineBuild from './scripts/pwa/build-plugin.mjs';

export default defineConfig({
  plugins: [react(), offlineBuild()],
  base: './',
});
