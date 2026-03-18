import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['echarts', 'echarts-for-react'],
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:59999',
        changeOrigin: true,
        secure: false,
        // 如果需要保留路径，可以配置 rewrite
        // rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
