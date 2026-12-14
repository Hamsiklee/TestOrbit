import { useState, type FormEvent } from 'react'
import { btn, field } from '../components/styles'
import { Panel, Toggle } from '../components/ui'
import { useToast } from '../lib/useToast'
import type { Browser } from '../types'

export function Settings() {
  // 주의: 이 화면은 모의다. API 키를 어디에도 저장하지 않는다(메모리의 화면 상태에만 있다).
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [browser, setBrowser] = useState<Browser>('chrome')
  const [failedOnly, setFailedOnly] = useState(false)
  const { show, toast } = useToast()

  function handleSave(e: FormEvent) {
    e.preventDefault()
    show('설정을 확인했습니다. 지금은 모의 화면이라 실제로 저장하지 않습니다.')
  }

  return (
    <form onSubmit={handleSave} className="flex max-w-2xl flex-col gap-5">
      {toast}
      <Panel className="p-6">
        <h2 className="text-[15px] font-semibold">Claude API 키</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
          테스트 단계를 만들고 실패 원인을 분석할 때 씁니다. 앱이 완성되면 이 PC의 보안 저장소(Windows 자격 증명)에 암호화해 보관할 예정입니다. 지금은 저장하지 않습니다.
        </p>
        <label htmlFor="api-key" className="mt-4 mb-2 block text-[14px] font-medium text-ink-2">
          API 키
        </label>
        <div className="flex gap-2">
          <input
            id="api-key"
            type={showKey ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
            className={`${field} h-11 font-mono text-[14px]`}
          />
          <button type="button" className={`${btn.secondary} h-11 shrink-0`} onClick={() => setShowKey(!showKey)} aria-pressed={showKey}>
            {showKey ? '숨기기' : '보기'}
          </button>
        </div>
      </Panel>

      <Panel className="p-6">
        <h2 className="text-[15px] font-semibold">실행 기본값</h2>
        <label htmlFor="default-browser" className="mt-4 mb-2 block text-[14px] font-medium text-ink-2">
          기본 브라우저
        </label>
        <select id="default-browser" value={browser} onChange={(e) => setBrowser(e.target.value as Browser)} className={`${field} h-11 max-w-xs`}>
          <option value="chrome">Chrome</option>
          <option value="edge">Edge</option>
        </select>
        <div className="mt-6">
          <Toggle checked={failedOnly} onChange={setFailedOnly} label="실패한 테스트만 영상 보관" hint="성공한 실행의 녹화는 결과를 확인한 뒤 지워 저장 공간을 아낍니다." />
        </div>
      </Panel>

      <div>
        <button type="submit" className={btn.primary}>
          설정 저장
        </button>
      </div>
    </form>
  )
}
