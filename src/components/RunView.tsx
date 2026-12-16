// 실행 화면의 본체: 왼쪽 단계 목록, 오른쪽 가상 화면, 아래 로그.
// 앱의 실행 화면과 소개 페이지 히어로가 같은 컴포넌트를 쓴다.
import { useEffect, useRef } from 'react'
import { runFileUrl } from '../lib/api'
import { activeStepAt, clickAt, formatClock, frameAt, stepStatusAt, totalSec } from '../lib/timeline'
import type { LogLine, RunDetail, TestStep } from '../types'
import { FullscreenButton, StatusBadge, StepNode } from './ui'
import { VirtualScreen } from './VirtualScreen'

/** finished: 실행이 끝났는지. 정하지 않으면 모의 재생처럼 마지막 단계 끝 시각으로 판단한다 */
export function RunView({ run, t, finished = t >= totalSec(run.steps) }: { run: RunDetail; t: number; finished?: boolean }) {
  const active = activeStepAt(run.steps, t)
  const activeRunning = stepStatusAt(active, t) === 'running'
  const frame = frameAt(run.frames, t)
  const pressed = clickAt(run.frames, t)
  const screenRef = useRef<HTMLDivElement>(null)

  return (
    <div className="grid min-h-0 grid-cols-[minmax(240px,300px)_1fr] gap-4">
      <StepList steps={run.steps} t={t} />
      <div className="flex min-w-0 flex-col gap-3">
        <div ref={screenRef} className="player">
          <VirtualScreen
            url={run.url}
            frame={active.frame}
            image={frame && runFileUrl(run.id, 'frames', frame.file)}
            pointer={frame?.ptr}
            pointerClick={pressed?.ptr?.click ? { ...pressed.ptr.click, key: pressed.file } : undefined}
            click={activeRunning ? active.click : undefined}
            badge={
              <>
                <div className="flex h-7 shrink-0 items-center gap-2 rounded-md border border-line bg-void/70 px-2.5 text-caption font-medium text-ink">
                  {finished ? (
                    <span className="text-mute">녹화 끝</span>
                  ) : (
                    <>
                      <span className="rec-dot size-1.5 rounded-full bg-fail" aria-hidden="true" />
                      REC
                    </>
                  )}
                  <span className="text-ink-2 tabular-nums">{formatClock(t)}</span>
                </div>
                {/* 실제 녹화가 있을 때만(소개 페이지 모의 화면에는 없음) */}
                {!!run.frames?.length && <FullscreenButton target={screenRef} />}
              </>
            }
          />
        </div>
        <LogPanel logs={run.logs} t={t} />
      </div>
    </div>
  )
}

export function StepList({ steps, t, onSelect, selectedId }: { steps: TestStep[]; t: number; onSelect?: (s: TestStep) => void; selectedId?: string }) {
  return (
    <ol className="flex min-h-0 flex-col gap-1.5" aria-label="테스트 단계">
      {steps.map((s, i) => {
        const status = stepStatusAt(s, t)
        const highlight = status === 'running' || s.id === selectedId
        const body = (
          <>
            <StepNode index={i} status={status} />
            <span className="min-w-0 flex-1 pt-0.5">
              <span className={`block text-body leading-snug ${status === 'pending' ? 'text-ink-2' : 'text-ink'}`}>{s.title}</span>
              <span className="mt-0.5 block text-caption text-mute tabular-nums">{s.startSec === undefined ? '--:--' : formatClock(s.startSec)}</span>
            </span>
            <StatusBadge status={status} />
          </>
        )
        const cls = `flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 ${
          highlight ? 'border-sun/40 bg-sun/[0.06]' : 'border-transparent'
        }`
        // 다음 단계까지 잇는 세로선. 지나온 구간은 그 단계의 결과 색으로 남는다
        const trail = status === 'passed' ? 'bg-pass/40' : status === 'failed' ? 'bg-fail/40' : 'bg-line-strong'
        return (
          <li key={s.id} className="relative">
            {i < steps.length - 1 && <span className={`absolute top-[39px] -bottom-[13px] left-[24.5px] w-px transition-colors duration-300 ${trail}`} aria-hidden="true" />}
            {onSelect ? (
              <button type="button" onClick={() => onSelect(s)} className={`${cls} hover:bg-raised`} aria-label={`${i + 1}단계 ${s.title}, ${formatClock(s.startSec ?? 0)}로 이동`}>
                {body}
              </button>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const levelColor: Record<LogLine['level'], string> = { info: 'text-ink-2', action: 'text-ink', error: 'text-fail' }

function LogPanel({ logs, t }: { logs: LogLine[]; t: number }) {
  const visible = logs.filter((l) => l.atSec <= t)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight // 새 줄이 오면 맨 아래로
  }, [visible.length])

  return (
    <div ref={ref} className="h-[132px] overflow-y-auto rounded-xl border border-line bg-deck px-4 py-3 shadow-[inset_0_1px_3px_rgb(0_0_0/0.4)]" aria-label="실시간 로그" role="log">
      {visible.length === 0 && <div className="text-meta text-mute">브라우저를 준비하고 있습니다.</div>}
      {visible.map((l, i) => (
        <div key={i} className="flex gap-3 font-mono text-caption leading-[1.7]">
          <span className="shrink-0 text-mute tabular-nums">{formatClock(l.atSec)}</span>
          <span className={levelColor[l.level]}>{l.text}</span>
        </div>
      ))}
    </div>
  )
}

/** 단계별 상태를 한 줄 막대로 보여 주는 진행 표시 */
export function StepProgress({ steps, t }: { steps: TestStep[]; t: number }) {
  const done = steps.filter((s) => {
    const st = stepStatusAt(s, t)
    return st === 'passed' || st === 'failed'
  }).length
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1" aria-hidden="true">
        {steps.map((s) => {
          const st = stepStatusAt(s, t)
          const color = { pending: 'bg-ink/12', running: 'bg-sun', passed: 'bg-pass', failed: 'bg-fail' }[st]
          return <span key={s.id} className={`h-1.5 w-6 rounded-full transition-colors duration-200 ${color}`} />
        })}
      </div>
      <span className="text-meta whitespace-nowrap text-ink-2 tabular-nums">
        {done} / {steps.length} 단계
      </span>
    </div>
  )
}
