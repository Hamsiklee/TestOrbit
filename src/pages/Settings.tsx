import { Panel } from '../components/ui'
import { useServerStatus } from '../lib/api'

export function Settings() {
  const status = useServerStatus()
  const ego = status === 'offline' ? '로컬 서버에 연결하지 못했습니다.' : status === null ? '확인하는 중…' : (status.ego ?? '설치되어 있지 않습니다.')

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <Panel className="p-6">
        <h2 className="text-[15px] font-semibold">브라우저</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
          테스트는 Ego 브라우저의 기본 프로필에서 실행됩니다. 로그인된 사이트도 그대로 쓰므로, 실행 전에 단계를 꼭 검토하세요.
        </p>
        <p className="mt-4 font-mono text-[14px]">{ego}</p>
      </Panel>

      <Panel className="p-6">
        <h2 className="text-[15px] font-semibold">AI 단계 생성</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
          이 PC에 설치된 Claude Code(<code className="font-mono">claude -p</code>)로 단계를 만듭니다. 따로 API 키를 넣을 필요가 없습니다.
        </p>
      </Panel>

      <Panel className="p-6">
        <h2 className="text-[15px] font-semibold">저장 위치</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
          실행 기록, 녹화 프레임, 스크린샷은 TestOrbit 폴더의 <code className="font-mono">data/runs</code>에만 저장됩니다. 지우려면 그 폴더를 지우면 됩니다.
        </p>
      </Panel>
    </div>
  )
}
