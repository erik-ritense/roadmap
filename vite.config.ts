import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fixed port: localStorage is tied to the origin (host + port),
  // so a changing port would make saved data "disappear".
  server: { port: 5173, strictPort: true },
})
