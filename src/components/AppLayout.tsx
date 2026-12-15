import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatches } from 'react-router'
import { api, type ServerStatus } from '../lib/api'
import { Logo } from './ui'

const icons = {
  new: <path d="M10 4v12M4 10h12" />,
  history: <path d="M10 5v5l3 2M3.5 10a6.5 6.5 0 1 0 2-4.7M3 3v3.5h3.5" />,
  settings: (
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
    </>
  ),
}

const nav = [
  { to: '/app/new', label: '새 테스트', icon: icons.new },
  { to: '/app/history', label: '실행 기록', icon: icons.history },
  { to: '/app/settings', label: '설정', icon: icons.settings },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const matches = useMatches()
  const title = (matches.at(-1)?.handle as { title?: string } | undefined)?.title ?? ''
  const [status, setStatus] = useState<ServerStatus>(null)
  useEffect(() => {
    api<Exclude<ServerStatus, 'offline' | null>>('/status').then(setStatus, () => setStatus('offline'))
  }, [])

  return (
    <div className="relative flex h-screen min-w-[1000px] overflow-hidden">
      <div className="starfield opacity-50" aria-hidden="true" />
      <aside className="relative z-10 flex w-[232px] shrink-0 flex-col border-r border-line bg-deck/90 px-4 py-5">
        <Link to="/" className="rounded-lg px-2 py-1 text-ink" aria-label="TestOrbit 소개 페이지로">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label="주 메뉴">
          {nav.map((item) => {
            // 실행 화면과 결과 화면은 "실행 기록"에 속한다
            const runsActive = item.to === '/app/history' && pathname.startsWith('/app/runs')
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors duration-150 ${
                    isActive || runsActive ? 'bg-raised text-ink' : 'text-ink-2 hover:bg-raised/60 hover:text-ink'
                  }`
                }
              >
                <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {item.icon}
                </svg>
                {item.label}
              </NavLink>
            )
          })}
        </nav>
        <p className="mt-auto px-3 text-[12.5px] leading-relaxed text-mute">
          실행 기록(녹화와 스크린샷)은 이 PC의 data 폴더에만 저장됩니다.
        </p>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center border-b border-line px-8">
          <h1 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h1>
        </header>
        {status === 'offline' && (
          <p role="alert" className="border-b border-fail/40 bg-fail/10 px-8 py-3 text-[14px] text-ink">
            로컬 서버에 연결하지 못했습니다. 터미널에서 <code className="font-mono text-[13px]">npm run server</code>를 실행한 뒤 이 화면을 새로 고치세요.
          </p>
        )}
        {status && status !== 'offline' && !status.ego && (
          <p role="alert" className="border-b border-sun/40 bg-sun/10 px-8 py-3 text-[14px] text-ink">
            Ego 브라우저가 설치되어 있지 않아 테스트를 실행할 수 없습니다. Ego 브라우저(ego lite)를 설치하고 <code className="font-mono text-[13px]">ego-browser --version</code>이 동작하는지 확인한 뒤 서버를 다시 시작하세요.
          </p>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
          <Outlet context={status} />
        </main>
      </div>
    </div>
  )
}

