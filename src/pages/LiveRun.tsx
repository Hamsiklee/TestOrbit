import { Link, useParams } from 'react-router'
import { RunView, StepProgress } from '../components/RunView'
import { btn } from '../components/styles'
import { totalSec } from '../lib/timeline'
import { usePlayback } from '../lib/usePlayback'
import { getRunDetail } from '../mocks/data'
import type { RunDetail } from '../types'

export function LiveRun() {
  const run = getRunDetail(useParams().id ?? '')
  if (!run) return <RunNotFound />
  // key: 다른 실행으로 이동하면 재생 시계를 처음부터 다시 시작한다
  return <LiveRunBody key={run.id} run={run} />
}

function LiveRunBody({ run }: { run: RunDetail }) {
  const { t, done } = usePlayback(totalSec(run.steps), { autoplay: true })
  const failed = run.steps.filter((s) => s.result === 'failed').length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="truncate text-[20px] font-semibold tracking-[-0.01em]">{run.title}</h2>
          <p className="mt-0.5 truncate text-[13px] text-mute">
            <span className="font-mono">{run.url}</span>
            <span className="mx-2 text-line-strong">|</span>
            {run.browser === 'chrome' ? 'Chrome' : 'Edge'}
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
        <p role="status" className={`rounded-xl border px-4 py-3 text-[14px] ${failed ? 'border-fail/40 bg-fail/10 text-ink' : 'border-pass/40 bg-pass/10 text-ink'}`}>
          {failed ? `실행이 끝났습니다. ${failed}개 단계가 실패했습니다.` : '실행이 끝났습니다. 모든 단계가 성공했습니다.'}
        </p>
      )}
      <RunView run={run} t={t} />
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
