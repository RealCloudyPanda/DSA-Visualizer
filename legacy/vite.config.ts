import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ root: __dirname, plugins: [react()], base: '/DSA-Visualizer/', build: { outDir: '../dist', emptyOutDir: true } })
