import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // eland-mall 등 다른 Vite 앱(5173)과 겹치지 않게 고정. /api 는 로컬 서버(npm run server)로 넘긴다
    port: 5180,
    proxy: { '/api': 'http://127.0.0.1:4317' },
  },
  // data/repos 에 받아 둔 다른 저장소의 테스트, 앱 빌드 폴더에 복사된 server/ 테스트는 돌리지 않는다
  test: { exclude: [...configDefaults.exclude, 'data/**', 'src-tauri/**'] },
})
