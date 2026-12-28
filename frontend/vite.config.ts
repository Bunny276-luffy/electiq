/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion', 'lenis'],
          react: ['react', 'react-dom', 'react-router-dom'],
          data: ['./src/data/asia_electoral_commissions.json'],
          geo: ['./src/data/asia_geo.json', 'world-atlas/countries-110m.json', 'topojson-client'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    css: false,
  },
})
