import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { RunView, StepProgress } from '../components/RunView'
import { btn } from '../components/styles'
import type { Frame, RunDetail } from '../types'

/** 실행 화면: 서버가 SSE로 보내는 진행 상황(run)과 화면 프레임(frame)을 받아 그린다 */
export function LiveRun() {
  const id = useParams().id ?? ''
  // key: 다른 실행으로 이동하면 상태를 처음부터 다시 받는다
  return <LiveRunStream key={id} id={id} />
}

function LiveRunStream({ id }: { id: string }) {
  const [run, setRun] = useState<RunDetail | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const es = new EventSource(`/api/runs/${id}/events`)
    let received = false
    es.addEventListener('run', (e) => {
      received = true
      const next = JSON.parse(e.data) as RunDetail
      setRun(next)
      if (next.status !== 'running') es.close() // 끝난 실행은 다시 연결하지 않는다
    })
    es.addEventListener('frame', (e) => {
      const frame = JSON.parse(e.data) as Frame
      setRun((r) => r && { ...r, frames: [...(r.frames ?? []), frame] })
    })
    es.onerror = () => {
      if (!received) {
        es.close()
        setMissing(true)
      }
    }
    return () => es.close()
  }, [id])

  if (missing) return <RunNotFound />
  if (!run) return <p className="text-[14px] text-mute">실행 정보를 불러오는 중입니다.</p>
  return <LiveRunBody run={run} />
}

function LiveRunBody({ run }: { run: RunDetail }) {
  const done = run.status !== 'running'
  // 실행 중에는 서버가 보낸 가장 늦은 시각(화면 프레임·로그)을 현재 시각으로 쓴다
  const t = done ? run.durationSec : Math.max(0, run.frames?.at(-1)?.atSec ?? 0, run.logs.at(-1)?.atSec ?? 0)
  const failed = run.steps.filter((s) => s.result === 'failed').length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="truncate text-[20px] font-semibold tracking-[-0.01em]">{run.title}</h2>
          <p className="mt-0.5 truncate text-[13px] text-mute">
            <span className="font-mono">{run.url}</span>
            <span className="mx-2 text-line-strong">|</span>
            Ego
          </p>
        </div>
        <div className="flex items-center gap-4">
          <StepProgress steps={run.steps} t={t} />
          {done && (
            <Link to={`/app/runs/${run.id}/result`} className={btn.primary}>
              결과 보기
            </Link>
          )}
        </div>
      </div>
      {done && (
        <p role="status" className={`rounded-xl border px-4 py-3 text-[14px] ${run.status === 'failed' ? 'border-fail/40 bg-fail/10 text-ink' : 'border-pass/40 bg-pass/10 text-ink'}`}>
          {run.status === 'passed'
            ? '실행이 끝났습니다. 모든 단계가 성공했습니다.'
            : `실행이 끝났습니다. ${failed ? `${failed}개 단계가 실패했습니다.` : '끝까지 실행하지 못했습니다.'}${run.failure ? ` ${run.failure.message}` : ''}`}
        </p>
      )}
      <RunView run={run} t={t} finished={done} />
    </div>
  )
}

export function RunNotFound() {
  return (
    <div className="mt-16 text-center">
      <p className="text-[15px] text-ink-2">이 실행 기록을 찾을 수 없습니다. 삭제되었거나 주소가 잘못되었습니다.</p>
      <Link to="/app/history" className={`${btn.secondary} mt-5`}>
        실행 기록으로 가기
      </Link>
    </div>
  )
}
