import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: process.env.VITE_HOST || 'localhost',
    port: 5175,
    proxy: {
      '/api': {
        target: process.env.VITE_API_HOST || 'http://localhost:8000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
