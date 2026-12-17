import type { ReactNode } from 'react'
import { Panel } from '../components/ui'
import { api, useServerStatus } from '../lib/api'

export function Settings() {
  const status = useServerStatus()
  const ok = status !== null && status !== 'offline'
  const tool = (v: string | null | undefined) =>
    status === 'offline' ? '로컬 서버에 연결하지 못했습니다.' : status === null ? '확인하는 중…' : (v ?? '설치되어 있지 않습니다.')
  const dot = (v: string | null | undefined) => (status === null ? 'bg-mute/60' : status === 'offline' ? 'bg-fail' : v ? 'bg-pass' : 'bg-sun')

  return (
    <Panel className="max-w-3xl divide-y divide-line">
      <Row
        title="브라우저"
        description="테스트는 Ego 브라우저의 기본 프로필에서 실행됩니다. 로그인된 사이트도 그대로 쓰므로, 실행 전에 단계를 꼭 검토하세요."
      >
        <ToolStatus dot={dot(ok ? status.tools.ego : null)} text={tool(ok ? status.tools.ego : null)} />
      </Row>
      <Row
        title="AI 단계 생성"
        description={
          <>
            이 PC에 설치된 Claude Code(<code className="font-mono">claude -p</code>)로 단계를 만듭니다. 따로 API 키를 넣을 필요가 없습니다.
          </>
        }
      >
        <ToolStatus dot={dot(ok ? status.tools.claude : null)} text={tool(ok ? status.tools.claude : null)} />
      </Row>
      <Row
        title="git"
        description="GitHub 소스 연결에 필요합니다."
      >
        <ToolStatus dot={dot(ok ? status.tools.git : null)} text={tool(ok ? status.tools.git : null)} />
      </Row>
      <Row
        title="저장 위치"
        description="실행 기록, 녹화 프레임, 스크린샷, 내보낸 파일 정보는 아래 폴더에만 저장됩니다. 지우려면 그 폴더를 지우면 됩니다."
      >
        {ok && (
          <div className="flex flex-wrap items-center gap-3">
            <code className="font-mono text-meta break-all text-ink">{status.dataDir}</code>
            <button
              type="button"
              onClick={() => void api('/open-data-dir', {})}
              className="h-8 rounded-lg border border-line bg-panel px-3 text-caption font-medium text-ink hover:bg-raised"
            >
              폴더 열기
            </button>
          </div>
        )}
      </Row>
    </Panel>
  )
}

function Row({ title, description, children }: { title: string; description: ReactNode; children?: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-2 px-6 py-5 md:grid-cols-[160px_minmax(0,1fr)]">
      <h2 className="text-body font-semibold">{title}</h2>
      <div className="min-w-0">
        <p className="max-w-[60ch] text-meta leading-relaxed text-mute">{description}</p>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  )
}

function ToolStatus({ dot, text }: { dot: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-meta text-ink">
      <span className={`size-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
      {text}
    </span>
  )
}
