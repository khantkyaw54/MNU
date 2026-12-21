
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The production site is hosted in this subdirectory on Lolipop.
  base: '/Palette_Hunt/',
})
