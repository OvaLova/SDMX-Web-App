import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react({
    jsxRuntime: 'automatic',
    jsxImportSource: 'react',
    babel: {
      plugins: ['@babel/plugin-transform-react-jsx']
    }
  })],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',  // Your FastAPI backend
        changeOrigin: true,
      }
    }
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router-dom'] // Force single copies
  }
})