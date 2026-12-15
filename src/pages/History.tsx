import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { StatusBadge } from '../components/ui'
import { formatClock } from '../lib/timeline'
import { api } from '../lib/api'
import type { RunStatus, RunSummary } from '../types'

const filters: { id: Exclude<RunStatus, 'running'> | 'all'; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'passed', label: '성공' },
  { id: 'failed', label: '실패' },
]

const dateFmt = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })

export function History() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<RunStatus | 'all'>('all')
  const [runs, setRuns] = useState<RunSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    api<RunSummary[]>('/runs').then(setRuns, (e: Error) => setError(e.message))
  }, [])
  if (!runs) return <p className="text-[14px] text-mute">{error ?? '실행 기록을 불러오는 중입니다.'}</p>

  const shown = runs.filter((r) => filter === 'all' || r.status === filter)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="inline-flex rounded-full border border-line-strong p-1" role="group" aria-label="결과로 거르기">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`h-8 rounded-full px-4 text-[14px] transition-colors duration-150 ${filter === f.id ? 'bg-raised text-ink' : 'text-ink-2 hover:text-ink'}`}
            >
              {f.label}
              <span className="ml-1.5 text-mute tabular-nums">{f.id === 'all' ? runs.length : runs.filter((r) => r.status === f.id).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-panel">
        <table className="w-full text-left text-[14px]">
          <thead className="border-b border-line text-[13px] text-mute">
            <tr>
              <th className="px-5 py-3 font-medium">테스트</th>
              <th className="px-3 py-3 font-medium">결과</th>
              <th className="px-3 py-3 font-medium">브라우저</th>
              <th className="px-3 py-3 font-medium">단계</th>
              <th className="px-3 py-3 font-medium">걸린 시간</th>
              <th className="px-5 py-3 font-medium">실행 시각</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr
                key={r.id}
                onClick={() => navigate(`/app/runs/${r.id}/${r.status === 'running' ? 'live' : 'result'}`)}
                className="cursor-pointer border-b border-line transition-colors duration-150 last:border-0 hover:bg-raised/70"
              >
                <td className="px-5 py-3.5">
                  {/* 키보드 사용자는 제목 링크로 연다 */}
                  <a href={`#/app/runs/${r.id}/${r.status === 'running' ? 'live' : 'result'}`} className="block text-ink" onClick={(e) => e.stopPropagation()}>
                    {r.title}
                  </a>
                  <span className="mt-0.5 block font-mono text-[12px] text-mute">{r.url}</span>
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-3 py-3.5 text-ink-2">Ego</td>
                <td className="px-3 py-3.5 text-ink-2 tabular-nums">{r.stepCount}</td>
                <td className="px-3 py-3.5 font-mono text-[13px] text-ink-2 tabular-nums">{formatClock(r.durationSec)}</td>
                <td className="px-5 py-3.5 text-ink-2 tabular-nums">{dateFmt.format(new Date(r.startedAt))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="px-5 py-10 text-center text-[14px] text-mute">{runs.length === 0 ? '아직 실행 기록이 없습니다. 새 테스트를 만들어 실행해 보세요.' : '이 조건에 맞는 실행 기록이 없습니다.'}</p>
        )}
      </div>
    </div>
  )
}
