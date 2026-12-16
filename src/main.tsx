// 본문·제목: Pretendard 가변 글꼴(Inter 기반 영문 + 한글, 글자 범위별로 필요한 조각만 받는다). 코드·로그: 한글까지 고정폭인 D2Coding
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource/d2coding/400.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/sora'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate, RouterProvider } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { History } from './pages/History'
import { Landing } from './pages/Landing'
import { LiveRun } from './pages/LiveRun'
import { NewTest } from './pages/NewTest'
import { Project } from './pages/Project'
import { Projects } from './pages/Projects'
import { Result } from './pages/Result'
import { Settings } from './pages/Settings'
import { TestDetail } from './pages/TestDetail'

// Electron에서 file://로 열어도 동작하도록 해시(#) 주소를 쓴다.
const router = createHashRouter([
  { path: '/', element: <Landing /> },
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <Projects />, handle: { title: '프로젝트' } },
      { path: 'new', element: <Navigate to="/app" replace /> },
      { path: 'projects/:pid', element: <Project />, handle: { title: '프로젝트' } },
      { path: 'projects/:pid/tests/new', element: <NewTest />, handle: { title: '새 테스트' } },
      { path: 'projects/:pid/tests/:tid', element: <TestDetail />, handle: { title: '테스트' } },
      { path: 'projects/:pid/tests/:tid/edit', element: <NewTest />, handle: { title: '테스트 편집' } },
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
