import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { webcrypto } from 'node:crypto'

if (!globalThis.crypto) {
  // @ts-ignore
  globalThis.crypto = webcrypto
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3005,
    open: true,
  },
})
