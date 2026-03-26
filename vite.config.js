import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  // Relative asset URLs so CSS/JS load from subpaths (e.g. GitHub Pages) and local static servers.
  base: './',
  // Use Lightning CSS instead of PostCSS for plain CSS — avoids "[postcss] Parser is not a constructor"
  // when processing large vendor styles (e.g. @carbon/styles) under Vite 8.
  css: {
    transformer: 'lightningcss',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8100',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        internet: resolve(__dirname, 'internet.html'),
        postal: resolve(__dirname, 'postal.html'),
        broadcasting: resolve(__dirname, 'broadcasting.html'),
        telecommunications: resolve(__dirname, 'telecommunications.html'),
      },
    },
  },
});
