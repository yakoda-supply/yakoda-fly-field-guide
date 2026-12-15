import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import offlineBuild from './scripts/pwa/build-plugin.mjs';

export default defineConfig({
  plugins: [react(), offlineBuild()],
  base: './',
  server: {
    // Poll because filesystem events can be missed by the desktop workspace.
    watch: { usePolling: true, interval: 300 },
  },
});
