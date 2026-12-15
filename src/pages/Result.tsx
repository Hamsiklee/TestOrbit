import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { StepList } from '../components/RunView'
import { btn } from '../components/styles'
import { Panel } from '../components/ui'
import { VirtualScreen } from '../components/VirtualScreen'
import { api, runFileUrl } from '../lib/api'
import { activeStepAt, formatClock, frameAt } from '../lib/timeline'
import { usePlayback } from '../lib/usePlayback'
import type { RunDetail } from '../types'
import { RunNotFound } from './LiveRun'

export function Result() {
  const id = useParams().id ?? ''
  const [run, setRun] = useState<RunDetail | null | 'missing'>(null)
  useEffect(() => {
    api<RunDetail>(`/runs/${id}`).then(setRun, () => setRun('missing'))
  }, [id])
  if (run === 'missing') return <RunNotFound />
  if (!run) return <p className="text-[14px] text-mute">실행 기록을 불러오는 중입니다.</p>
  return <ResultBody key={run.id} run={run} />
}

function ResultBody({ run }: { run: RunDetail }) {
  const navigate = useNavigate()
  const total = run.durationSec
  const player = usePlayback(total)
  const current = activeStepAt(run.steps, player.t)
  const frame = frameAt(run.frames, player.t)
  const failedStep = run.failure && run.steps.find((s) => s.id === run.failure!.stepId)
  const passed = run.status === 'passed'

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-full border ${passed ? 'border-pass/50 bg-pass/10 text-pass' : 'border-fail/50 bg-fail/10 text-fail'}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {passed ? <path d="m5 10.5 3.2 3L15 6.5" /> : <path d="M6 6l8 8M14 6l-8 8" />}
            </svg>
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[20px] font-semibold tracking-[-0.01em]">
              {passed ? '테스트 성공' : '테스트 실패'}: {run.title}
            </h2>
            <p className="mt-0.5 text-[13px] text-mute">
              {run.steps.length}단계 중 {run.steps.filter((s) => s.result === 'passed').length}단계 성공, 걸린 시간 {formatClock(total)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* 같은 단계를 새 테스트 화면에 채워 검토한 뒤 다시 실행한다 */}
          <button type="button" className={btn.primary} onClick={() => navigate('/app/new', { state: { rerun: run.id } })}>
            다시 실행
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel className="self-start p-4">
          <h3 className="sr-only">녹화 영상</h3>
          <VirtualScreen
            url={run.url}
            frame={current.frame}
            image={frame && runFileUrl(run.id, 'frames', frame.file)}
            click={current.click && player.t < (current.startSec ?? 0) + (current.durationSec ?? 0) ? current.click : undefined}
            overlay={<span className="absolute bottom-3 left-3 rounded-full bg-void/85 px-3 py-1 text-[12px] text-ink-2">녹화 재생</span>}
          />
          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={player.toggle} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-void transition-transform duration-150 active:scale-95" aria-label={player.playing ? '일시정지' : '재생'}>
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
                {player.playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
              </svg>
            </button>
            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={total}
                step={0.1}
                value={player.t}
                onChange={(e) => player.seek(Number(e.target.value))}
                aria-label="재생 위치"
                className="w-full accent-[var(--color-sun)]"
              />
              {/* 단계 시작 지점 표시 */}
              <div className="pointer-events-none absolute inset-x-[8px] -bottom-1.5 h-1.5" aria-hidden="true">
                {run.steps.map((s) => (
                  <span key={s.id} className={`absolute h-1.5 w-px ${s.result === 'failed' ? 'bg-fail' : 'bg-mute'}`} style={{ left: `${((s.startSec ?? 0) / (total || 1)) * 100}%` }} />
                ))}
              </div>
            </div>
            <span className="shrink-0 text-right font-mono whitespace-nowrap text-[12px] text-ink-2 tabular-nums">
              {formatClock(player.t)} / {formatClock(total)}
            </span>
          </div>
        </Panel>

        <Panel className="p-4">
          <h3 className="mb-1 text-[15px] font-semibold">단계 타임라인</h3>
          <p className="mb-3 text-[13px] text-mute">단계를 누르면 녹화의 그 시점으로 이동합니다.</p>
          <StepList steps={run.steps} t={total} selectedId={current.id} onSelect={(s) => player.seek(s.startSec ?? 0)} />
        </Panel>
      </div>

      {run.failure && failedStep && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Panel className="p-5">
            <h3 className="text-[15px] font-semibold">실패한 단계: {failedStep.title}</h3>
            <p className="mt-1 text-[14px] text-ink-2">{run.failure.message}</p>
            {(run.failure.expected || run.failure.actual) && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-[12.5px]">
                <dt className="text-mute">기대값</dt>
                <dd>{run.failure.expected ?? '-'}</dd>
                <dt className="text-mute">실제값</dt>
                <dd className="text-fail">{run.failure.actual ?? '-'}</dd>
              </dl>
            )}
            <div className="mt-4">
              <div className="mb-2 text-[13px] text-mute">실패 시점 스크린샷</div>
              <VirtualScreen url={run.url} frame={failedStep.frame} image={failedStep.screenshot && runFileUrl(run.id, 'screenshots', failedStep.screenshot)} />
            </div>
          </Panel>
          {run.failure.analysis && (
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold">
              <svg viewBox="0 0 20 20" className="size-[18px] text-sun" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="10" cy="10" r="3" fill="currentColor" stroke="none" />
                <ellipse cx="10" cy="10" rx="8.5" ry="3.6" transform="rotate(-24 10 10)" />
              </svg>
              AI 분석
            </h3>
            <h4 className="mt-4 text-[14px] font-medium text-ink-2">추정 원인</h4>
            <p className="mt-1 text-[14.5px] leading-relaxed">{run.failure.analysis.cause}</p>
            <h4 className="mt-5 text-[14px] font-medium text-ink-2">수정 제안</h4>
            <p className="mt-1 text-[14.5px] leading-relaxed">{run.failure.analysis.fix}</p>
            <p className="mt-5 border-t border-line pt-3 text-[12.5px] text-mute">AI 분석은 추정입니다. 녹화와 Trace로 직접 확인한 뒤 수정하세요.</p>
          </Panel>
          )}
        </div>
      )}
    </div>
  )
}
