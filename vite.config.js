import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  build: {
    rollupOptions: {
      output: {
        // three.js liegt in einem eigenen Paket. Es lädt nur, wenn eine Bühne sichtbar wird,
        // und bleibt beim Wechsel zwischen den Seiten im Cache.
        manualChunks: (id) => (id.includes('node_modules/three/') ? 'three' : undefined),
      },
    },
  },
})
