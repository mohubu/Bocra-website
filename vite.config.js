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
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        internet: resolve(__dirname, 'internet.html'),
        licensing: resolve(__dirname, 'ict-licensing-frameworks.html'),
        signin: resolve(__dirname, 'auth/signin.html'),
        signup: resolve(__dirname, 'auth/signup.html'),
        forgotPassword: resolve(__dirname, 'auth/forgot-password.html'),
        resetPassword: resolve(__dirname, 'auth/reset-password.html'),
        dashboard: resolve(__dirname, 'portal/dashboard.html'),
        complaints: resolve(__dirname, 'portal/complaints.html'),
        myComplaints: resolve(__dirname, 'portal/my-complaints.html'),
        trackComplaint: resolve(__dirname, 'portal/track-complaint.html'),
        account: resolve(__dirname, 'portal/account.html'),
      },
    },
  },
});
