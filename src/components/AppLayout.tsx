import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatches } from 'react-router'
import { api, type ServerStatus } from '../lib/api'
import { useBatchNotify } from '../lib/useBatchNotify'
import { Downloads } from './Downloads'
import { ToolsCard } from './ToolsCard'
import { Logo } from './ui'

const icons = {
  projects: (
    <>
      <circle cx="10" cy="10" r="2.6" fill="currentColor" stroke="none" />
      <ellipse cx="10" cy="10" rx="8.3" ry="3.4" transform="rotate(-24 10 10)" />
    </>
  ),
  history: <path d="M10 5v5l3 2M3.5 10a6.5 6.5 0 1 0 2-4.7M3 3v3.5h3.5" />,
  settings: (
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
    </>
  ),
}

const nav = [
  { to: '/app', label: '프로젝트', icon: icons.projects, match: (p: string) => p === '/app' || p.startsWith('/app/projects') },
  // 실행 화면과 결과 화면은 "실행 기록"에 속한다
  { to: '/app/history', label: '실행 기록', icon: icons.history, match: (p: string) => p.startsWith('/app/history') || p.startsWith('/app/runs') },
  { to: '/app/settings', label: '설정', icon: icons.settings, match: (p: string) => p.startsWith('/app/settings') },
]

export function AppLayout() {
  const { pathname } = useLocation()
  const matches = useMatches()
  const title = (matches.at(-1)?.handle as { title?: string } | undefined)?.title ?? ''
  const [status, setStatus] = useState<ServerStatus>(null)
  const refresh = useCallback(() => api<Exclude<ServerStatus, 'offline' | null>>('/status').then(setStatus, () => setStatus('offline')), [])
  useEffect(() => {
    refresh()
  }, [refresh])
  useBatchNotify(status, refresh)
  // 실패하면 ToolsCard가 안내 문구를 보인다
  const recheck = () => api<Exclude<ServerStatus, 'offline' | null>>('/status/recheck', {}).then(setStatus)

  return (
    <div className="relative flex h-screen min-w-[1000px] overflow-hidden">
      <aside className="relative z-10 flex w-[240px] shrink-0 flex-col border-r border-line bg-deck px-4 py-5">
        <Link to="/" className="rounded-lg px-2 py-1 text-ink" aria-label="TestOrbit 소개 페이지로">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label="주 메뉴">
          {nav.map((item) => {
            const active = item.match(pathname)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`group flex h-10 items-center gap-3 rounded-xl border px-3 text-body font-medium transition-colors duration-150 ${
                  active ? 'border-line bg-raised-2 text-orbit' : 'border-transparent text-ink-2 hover:bg-raised hover:text-ink'
                }`}
              >
                {() => (
                  <>
                    <svg
                      viewBox="0 0 20 20"
                      className={`size-[18px] transition-colors duration-150 ${active ? 'text-orbit' : 'text-mute group-hover:text-ink-2'}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </svg>
                    {item.label}
                    {active && <span className="ml-auto size-1.5 rounded-full bg-orbit" aria-hidden="true" />}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
        <p className="mt-auto flex gap-2 rounded-2xl border border-line bg-panel p-4 text-caption leading-relaxed text-ink-2">
          <svg viewBox="0 0 16 16" className="mt-[3px] size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z" />
          </svg>
          실행 기록(녹화와 스크린샷)은 이 PC에만 저장됩니다.
        </p>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line bg-void/90 px-8">
          <h1 className="text-[18px] leading-[26px] font-semibold">{title}</h1>
          <div className="flex items-center gap-3">
            <Downloads />
            <ServerChip status={status} />
          </div>
        </header>
        {status === 'offline' && (
          <p role="alert" className="border-b border-fail/40 bg-fail/10 px-8 py-3 text-body text-ink">
            로컬 서버에 연결하지 못했습니다. 터미널에서 <code className="font-mono text-meta">npm run server</code>를 실행한 뒤 이 화면을 새로 고치세요.
          </p>
        )}
        {status && status !== 'offline' && <ToolsCard tools={status.tools} onRecheck={recheck} />}
        <main className="min-h-0 flex-1 overflow-y-auto px-8 py-7">
          <Outlet context={status} />
        </main>
      </div>
    </div>
  )
}

/** 머리글 오른쪽: 로컬 서버와 Ego 브라우저 연결 상태 */
function ServerChip({ status }: { status: ServerStatus }) {
  const [dot, label] =
    status === null
      ? ['bg-mute/60', '서버 확인 중']
      : status === 'offline'
        ? ['bg-fail', '서버 연결 안 됨']
        : status.ego
          ? ['bg-pass', 'Ego 준비됨']
          : ['bg-sun', 'Ego 없음']
  return (
    <span
      className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-panel px-3 text-caption font-medium text-ink"
      title={status && status !== 'offline' && status.ego ? status.ego : undefined}
    >
      <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
      {label}
    </span>
  )
}

