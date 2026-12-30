import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'vendor-charts';
          }
          if (id.includes('node_modules/xlsx') || id.includes('node_modules/mammoth')) {
            return 'vendor-parsers';
          }
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/redux') ||
            id.includes('node_modules/react-redux') ||
            id.includes('node_modules/redux-saga')
          ) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});
