import { defineConfig } from 'vite';

export default defineConfig({
  base: '/q-products/',
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/pages/')) {
            const match = id.match(/\/src\/pages\/([^/.]+)/);
            if (match) return `page-${match[1]}`;
          }
        },
      },
    },
  },
  server: {
    port: 5173,
  },
});
