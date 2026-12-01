import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base './' ensures seamless deployment on GitHub Pages, Vercel, Cloudflare Pages, and Docker
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
