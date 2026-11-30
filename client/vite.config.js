import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // أي request لـ /api يروح للـ Express
    proxy: { '/api': 'http://localhost:3001' },
  },
});
