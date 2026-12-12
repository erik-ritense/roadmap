import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Fixed port, so the URL (and later the Keycloak redirect URL) stays the same
    port: 5173,
    strictPort: true,
    // The Spring Boot backend; going through Vite avoids CORS in development
    proxy: { '/api': 'http://localhost:8095' },
  },
})
