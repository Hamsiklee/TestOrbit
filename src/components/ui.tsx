// 여러 화면에서 같이 쓰는 작은 부품들.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { StepStatus } from '../types'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <circle cx="16" cy="16" r="6" fill="var(--color-sun)" />
        <ellipse cx="16" cy="16" rx="14" ry="6" transform="rotate(-24 16 16)" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="28.4" cy="10.6" r="2" fill="currentColor" />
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
    <span className={`inline-flex h-6 shrink-0 items-center rounded-full border px-2.5 text-xs font-medium ${s.cls}`}>
      {s.label}
    </span>
  )
}

export function StatusDot({ status }: { status: StepStatus }) {
  const color = { pending: 'bg-mute/50', running: 'bg-sun', passed: 'bg-pass', failed: 'bg-fail' }[status]
  return <span className={`inline-block size-2 shrink-0 rounded-full ${color}`} aria-hidden="true" />
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <div className="text-[15px] text-ink">{label}</div>
        {hint && <div className="mt-0.5 text-[13px] text-mute">{hint}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 ${checked ? 'border-sun bg-sun' : 'border-line-strong bg-raised'}`}
      >
        <span className={`absolute top-0.5 size-[18px] rounded-full transition-[left] duration-200 ${checked ? 'left-[22px] bg-void' : 'left-0.5 bg-ink-2'}`} />
      </button>
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-panel ${className}`}>{children}</section>
}

/**
 * 고정된 논리 크기(width×height)로 그린 내용을 부모 너비에 맞춰 통째로 축소한다.
 * 가상 화면의 클릭 좌표가 화면 크기와 상관없이 같은 자리에 찍히게 하려는 것.
 */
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
