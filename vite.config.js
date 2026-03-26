import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8100';
  const allowedHosts = (env.VITE_ALLOWED_HOSTS || '').split(',').filter(Boolean);
  const port = parseInt(env.VITE_PORT || '3000');

  return {
    base: './',
    css: {
      transformer: 'lightningcss',
    },
    server: {
      port,
      allowedHosts,
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
    },
    plugins: [react()],
    resolve: {
      alias: { '@': resolve(__dirname, 'src') },
    },
    build: {
      rollupOptions: {
        input: {
          // Public pages
          main: resolve(__dirname, 'index.html'),
          internet: resolve(__dirname, 'internet.html'),
          postal: resolve(__dirname, 'postal.html'),
          broadcasting: resolve(__dirname, 'broadcasting.html'),
          telecommunications: resolve(__dirname, 'telecommunications.html'),
          'ict-licensing': resolve(__dirname, 'ict-licensing-frameworks.html'),
          consultations: resolve(__dirname, 'consultations.html'),
          documents: resolve(__dirname, 'documents.html'),
          news: resolve(__dirname, 'news.html'),
          // Auth pages
          signin: resolve(__dirname, 'auth/signin.html'),
          signup: resolve(__dirname, 'auth/signup.html'),
          'forgot-password': resolve(__dirname, 'auth/forgot-password.html'),
          'reset-password': resolve(__dirname, 'auth/reset-password.html'),
          // Portal pages
          dashboard: resolve(__dirname, 'portal/dashboard.html'),
          complaints: resolve(__dirname, 'portal/complaints.html'),
          'my-complaints': resolve(__dirname, 'portal/my-complaints.html'),
          'track-complaint': resolve(__dirname, 'portal/track-complaint.html'),
          account: resolve(__dirname, 'portal/account.html'),
          'my-licences': resolve(__dirname, 'portal/my-licences.html'),
          'apply-licence': resolve(__dirname, 'portal/apply-licence.html'),
          'verify-licence': resolve(__dirname, 'portal/verify-licence.html'),
          'my-type-approvals': resolve(__dirname, 'portal/my-type-approvals.html'),
          'apply-type-approval': resolve(__dirname, 'portal/apply-type-approval.html'),
          'my-spectrum': resolve(__dirname, 'portal/my-spectrum.html'),
          'apply-spectrum': resolve(__dirname, 'portal/apply-spectrum.html'),
          content: resolve(__dirname, 'portal/content.html'),
        },
      },
    },
  };
});
