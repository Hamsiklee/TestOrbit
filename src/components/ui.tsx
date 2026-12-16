// 여러 화면에서 같이 쓰는 작은 부품들.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import type { StepStatus } from '../types'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* 고리 뒤쪽 → 빛 받은 행성(띠 무늬) → 고리 앞쪽 순서로 그려 고리가 행성을 감싸 보이게 한다. public/favicon.svg와 같은 그림 */}
      <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="logo-planet" cx="0.36" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#fff3dc" />
            <stop offset="0.45" stopColor="#f2b35e" />
            <stop offset="1" stopColor="#8a5418" />
          </radialGradient>
          <clipPath id="logo-clip">
            <circle cx="16" cy="16" r="7.5" />
          </clipPath>
        </defs>
        <g transform="rotate(-24 16 16)">
          <path d="M 1.5 16 A 14.5 5 0 0 1 30.5 16" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4" />
          <circle cx="16" cy="16" r="7.5" fill="url(#logo-planet)" />
          <g clipPath="url(#logo-clip)" stroke="#8a5418" strokeOpacity="0.35" strokeWidth="1.1">
            <path d="M 7 13.2 H 25 M 7 18.6 H 25" />
          </g>
          <path d="M 30.5 16 A 14.5 5 0 0 1 1.5 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="30.5" cy="16" r="1.8" fill="currentColor" />
        </g>
      </svg>
      <span className="text-[17px] font-semibold tracking-[-0.02em]">TestOrbit</span>
    </span>
  )
}

const statusStyle: Record<StepStatus, { label: string; cls: string }> = {
  pending: { label: '대기', cls: 'text-mute border-line-strong' },
  running: { label: '진행 중', cls: 'text-sun border-sun/50 bg-sun/10' },
  passed: { label: '성공', cls: 'text-pass border-pass/40 bg-pass/10' },
  failed: { label: '실패', cls: 'text-fail border-fail/45 bg-fail/10' },
}

export function StatusBadge({ status }: { status: StepStatus }) {
  const s = statusStyle[status]
  return (
    <span className={`inline-flex h-6 shrink-0 items-center rounded-full border px-2.5 text-caption font-medium ${s.cls}`}>
      {s.label}
    </span>
  )
}

const nodeStyle: Record<StepStatus, string> = {
  pending: 'border-line-strong bg-panel text-mute',
  running: 'border-sun/70 bg-sun/15 text-sun',
  passed: 'border-pass/50 bg-pass/12 text-pass',
  failed: 'border-fail/55 bg-fail/12 text-fail',
}

/** 단계 번호 동그라미. 색은 그 단계의 상태 */
export function StepNode({ index, status }: { index: number; status: StepStatus }) {
  return <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-caption font-medium tabular-nums ${nodeStyle[status]}`}>{index + 1}</span>
}

/** 불러오는 중 표시 */
export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none ${className}`} aria-hidden="true" />
}

/** 화면 전체를 불러오는 동안 보여 주는 한 줄 */
export function Loading({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2.5 text-body text-mute">
      <Spinner className="text-ink-2" />
      {children}
    </p>
  )
}

export function StatusDot({ status }: { status: StepStatus }) {
  const color = { pending: 'bg-mute/50', running: 'bg-sun', passed: 'bg-pass', failed: 'bg-fail' }[status]
  return <span className={`inline-block size-2 shrink-0 rounded-full ${color}`} aria-hidden="true" />
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  // 위쪽 가장자리에 아주 옅은 빛(inset)과 아래로 떨어지는 그림자로 바탕에서 한 겹 떠 보이게 한다
  return (
    <section
      className={`rounded-2xl border border-line bg-panel bg-[linear-gradient(180deg,rgb(255_255_255/0.03),transparent_120px)] shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_16px_40px_-20px_rgb(0_0_0/0.7)] ${className}`}
    >
      {children}
    </section>
  )
}

/**
 * 고정된 논리 크기(width×height)로 그린 내용을 부모 너비에 맞춰 통째로 축소한다.
 * 가상 화면의 클릭 좌표가 화면 크기와 상관없이 같은 자리에 찍히게 하려는 것.
 */
/** target(녹화 화면 등)을 전체 화면으로 키우는 버튼. Esc로도 나온다. 브라우저가 막아 두면 숨긴다 */
export function FullscreenButton({ target }: { target: RefObject<HTMLElement | null> }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const sync = () => setOn(!!target.current && document.fullscreenElement === target.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [target])
  if (!document.fullscreenEnabled) return null
  const label = on ? '전체 화면 끝내기' : '전체 화면'
  return (
    <button
      type="button"
      onClick={() => (on ? document.exitFullscreen() : target.current?.requestFullscreen())}
      aria-label={label}
      title={label}
      className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-void/70 text-ink-2 transition-colors hover:text-ink"
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {on ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
      </svg>
    </button>
  )
}

export function ScaledFrame({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={ref} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}
