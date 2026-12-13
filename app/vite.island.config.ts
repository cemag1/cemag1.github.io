import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds src/island.tsx into ../assets/app/islands.{js,css} for desktop.html.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../assets/app',
    emptyOutDir: true,
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/island.tsx'),
      name: 'Islands',
      formats: ['iife'],
      fileName: () => 'islands.js',
      cssFileName: 'islands',
    },
  },
})
