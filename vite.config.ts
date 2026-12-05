import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/ir-raman-symmetry-lab/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
