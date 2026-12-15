import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // eland-mall 등 다른 Vite 앱(5173)과 겹치지 않게 고정. /api 는 로컬 서버(npm run server)로 넘긴다
    port: 5180,
    proxy: { '/api': 'http://127.0.0.1:4317' },
  },
})
