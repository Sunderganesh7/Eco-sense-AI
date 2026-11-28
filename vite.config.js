import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    port: 8000,
    strictPort: true,
    watch: {
      ignored: [
        '**/Agrisense AI/**',
        '**/carbonwise-ai-main/**',
        '**/ECO MIND AI/**',
        '**/geoguardian-main/**',
        '**/GreenPath AI/**',
        '**/Plantwise AI/**',
        '**/Drone-View/**',
        '**/Tree Species/**',
      ],
    },
    proxy: {
      '/api/detect-multi-overview': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      '/outputs': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
