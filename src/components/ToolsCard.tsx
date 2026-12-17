import { useState } from 'react'
import type { Tools } from '../lib/api'

// 도구마다 설치 안내 주소. Ego는 citrolabs/ego-lite 저장소가 공식 사이트로 가리키는 주소
const items: { key: keyof Tools; name: string; need: string; href: string }[] = [
  { key: 'ego', name: 'Ego 브라우저', need: '테스트 실행에 필요', href: 'https://lite.ego.app' },
  { key: 'claude', name: 'Claude Code', need: 'AI 단계 만들기·실패 원인 찾기에 필요', href: 'https://claude.com/claude-code' },
  { key: 'git', name: 'git', need: 'GitHub 소스 연결에 필요', href: 'https://git-scm.com/download/win' },
]

/** 설치되지 않은 도구가 하나라도 있으면 보이는 준비물 카드 */
export function ToolsCard({ tools, onRecheck }: { tools: Tools; onRecheck: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  if (items.every((i) => tools[i.key])) return null

  const recheck = async () => {
    setBusy(true)
    try {
      await onRecheck()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section role="alert" className="border-b border-sun/40 bg-sun/10 px-8 py-4 text-body text-ink">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">준비물이 더 필요합니다</h2>
        <button
          type="button"
          onClick={recheck}
          disabled={busy}
          className="h-8 rounded-lg border border-line bg-panel px-3 text-caption font-medium text-ink hover:bg-raised disabled:opacity-60"
        >
          {busy ? '확인하는 중…' : '다시 확인'}
        </button>
      </div>
      <ul className="mt-2 flex flex-col gap-1">
        {items
          .filter((i) => !tools[i.key])
          .map((i) => (
            <li key={i.key} className="text-meta text-ink-2">
              <span className="font-medium text-ink">{i.name}</span> 없음 · {i.need} ·{' '}
              <a href={i.href} target="_blank" rel="noreferrer" className="text-orbit underline">
                설치 안내
              </a>
            </li>
          ))}
      </ul>
    </section>
  )
}
