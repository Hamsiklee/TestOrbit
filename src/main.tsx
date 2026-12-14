import '@fontsource/ibm-plex-sans-kr/400.css'
import '@fontsource/ibm-plex-sans-kr/500.css'
import '@fontsource/ibm-plex-sans-kr/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate, RouterProvider } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { History } from './pages/History'
import { Landing } from './pages/Landing'
import { LiveRun } from './pages/LiveRun'
import { NewTest } from './pages/NewTest'
import { Result } from './pages/Result'
import { Settings } from './pages/Settings'

// Electron에서 file://로 열어도 동작하도록 해시(#) 주소를 쓴다.
const router = createHashRouter([
  { path: '/', element: <Landing /> },
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/app/new" replace /> },
      { path: 'new', element: <NewTest />, handle: { title: '새 테스트' } },
      { path: 'runs/:id/live', element: <LiveRun />, handle: { title: '실행 화면' } },
      { path: 'runs/:id/result', element: <Result />, handle: { title: '실행 결과' } },
      { path: 'history', element: <History />, handle: { title: '실행 기록' } },
      { path: 'settings', element: <Settings />, handle: { title: '설정' } },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
