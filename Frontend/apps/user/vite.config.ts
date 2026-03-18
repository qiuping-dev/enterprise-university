import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    force: true, // 强制重新预构建依赖
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:59999',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
