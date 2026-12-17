import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base ensures static builds work out-of-the-box on both
  // GitHub Pages repository subpaths (e.g. /chedy_portfolio/) and Vercel root domains.
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) {
            return 'three-core';
          }
          if (id.includes('node_modules/@react-three/')) {
            return 'r3f-vendor';
          }
          if (
            id.includes('node_modules/gsap/') ||
            id.includes('node_modules/lenis/') ||
            id.includes('node_modules/framer-motion/')
          ) {
            return 'motion-vendor';
          }
        },
      },
    },
  },
});
