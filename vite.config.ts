import { defineConfig } from 'vite';

// BASE_PATH is set to "/forma/" by the GitHub Pages workflow.
// Local dev and preview keep "/" so everything works from the project root.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 2048,
  },
});
