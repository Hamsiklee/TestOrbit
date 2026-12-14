import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { btn, field } from '../components/styles'
import { Panel, Toggle } from '../components/ui'
import { demoRun, draftSteps, examplePrompt, exampleUrl, generateSteps } from '../mocks/data'
import type { Browser } from '../types'

const browsers: { id: Browser; label: string }[] = [
  { id: 'chrome', label: 'Chrome' },
  { id: 'edge', label: 'Edge' },
]

function isHttpUrl(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export function NewTest() {
  const navigate = useNavigate()
  const [url, setUrl] = useState(exampleUrl)
  const [prompt, setPrompt] = useState('')
  const [browser, setBrowser] = useState<Browser>('chrome')
  const [record, setRecord] = useState(true)
  const [trace, setTrace] = useState(true)
  const [steps, setSteps] = useState<typeof draftSteps | null>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ url?: string; prompt?: string }>({})

  async function handleGenerate(e: FormEvent) {
    e.preventDefault()
    const next = {
      url: isHttpUrl(url) ? undefined : 'http:// 또는 https://로 시작하는 주소를 입력하세요.',
      prompt: prompt.trim() ? undefined : '테스트할 내용을 한 문장 이상 적어 주세요.',
    }
    setErrors(next)
    if (next.url || next.prompt) return
    setLoading(true)
    setSteps(null)
    setSteps(await generateSteps())
    setLoading(false)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <form onSubmit={handleGenerate} noValidate className="flex flex-col gap-6">
        <div>
          <label htmlFor="url" className="mb-2 block text-[14px] font-medium text-ink-2">
            대상 URL
          </label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.example.com"
            aria-invalid={!!errors.url}
            aria-describedby={errors.url ? 'url-error' : undefined}
            className={`${field} h-11 font-mono text-[14px]`}
          />
          {errors.url && <p id="url-error" className="mt-2 text-[13px] text-fail">{errors.url}</p>}
        </div>

        <div>
          <label htmlFor="prompt" className="mb-2 block text-[14px] font-medium text-ink-2">
            무엇을 테스트할까요?
          </label>
          <textarea
            id="prompt"
            rows={6}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="예: 이랜드몰 상품 상세 페이지에서 사이즈를 선택한 뒤 장바구니에 담고, 장바구니 수량이 1로 바뀌는지 확인해 줘."
            aria-invalid={!!errors.prompt}
            aria-describedby={errors.prompt ? 'prompt-error' : 'prompt-hint'}
            className={`${field} resize-y py-3 leading-relaxed`}
          />
          {errors.prompt ? (
            <p id="prompt-error" className="mt-2 text-[13px] text-fail">{errors.prompt}</p>
          ) : (
            <p id="prompt-hint" className="mt-2 text-[13px] text-mute">
              평소 말하듯 적으면 됩니다. 확인할 결과(무엇이 보여야 하는지)를 함께 적으면 단계가 더 정확해집니다.
            </p>
          )}
          {!prompt && (
            <button type="button" onClick={() => setPrompt(examplePrompt)} className="mt-2 text-[13px] text-sun underline-offset-4 hover:underline">
              예시 문장 넣기
            </button>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-[14px] font-medium text-ink-2">브라우저</legend>
          <div className="inline-flex rounded-full border border-line-strong p-1">
            {browsers.map((b) => (
              <label
                key={b.id}
                className={`flex h-8 cursor-pointer items-center rounded-full px-5 text-[14px] transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sun ${
                  browser === b.id ? 'bg-raised text-ink' : 'text-ink-2 hover:text-ink'
                }`}
              >
                <input type="radio" name="browser" value={b.id} checked={browser === b.id} onChange={() => setBrowser(b.id)} className="sr-only" />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex max-w-xl flex-col gap-4">
          <Toggle checked={record} onChange={setRecord} label="영상 녹화" hint="실행 과정을 영상으로 남깁니다." />
          <Toggle checked={trace} onChange={setTrace} label="Trace 저장" hint="Playwright Trace Viewer로 단계별 상태를 다시 볼 수 있습니다." />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <button type="submit" className={btn.secondary} disabled={loading}>
            {loading ? '단계를 만드는 중…' : steps ? '단계 다시 만들기' : '테스트 단계 만들기'}
          </button>
          <button type="button" className={btn.primary} disabled={!steps || loading} onClick={() => navigate(`/app/runs/${demoRun.id}/live`)}>
            실행
          </button>
          {!steps && !loading && <span className="text-[13px] text-mute">단계를 만들어 검토한 뒤 실행할 수 있습니다.</span>}
        </div>
      </form>

      <Panel className="self-start p-5">
        <h2 className="text-[15px] font-semibold">AI가 만든 테스트 단계</h2>
        {loading && (
          <ul className="mt-4 flex flex-col gap-3" aria-label="단계를 만드는 중">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="h-12 animate-pulse rounded-lg bg-raised motion-reduce:animate-none" />
            ))}
          </ul>
        )}
        {!loading && !steps && (
          <p className="mt-3 text-[14px] leading-relaxed text-mute">
            URL과 테스트 내용을 적고 ‘테스트 단계 만들기’를 누르면, Claude가 만든 단계가 여기에 나타납니다. 실행 전에 순서와 확인 항목을 검토하세요.
          </p>
        )}
        {!loading && steps && (
          <>
            <p className="mt-1 text-[13px] text-mute">{steps.length}단계를 만들었습니다. 실행 전에 순서를 확인하세요.</p>
            <ol className="mt-4 flex flex-col gap-2">
              {steps.map((s, i) => (
                <li key={s.id} className="flex gap-3 rounded-lg border border-line bg-deck px-3 py-2.5">
                  <span className="w-4 pt-0.5 text-right font-mono text-[12px] text-mute">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-[14px]">{s.title}</span>
                    <code className="mt-0.5 block truncate font-mono text-[11.5px] text-mute" title={s.action}>
                      {s.action}
                    </code>
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}
      </Panel>
    </div>
  )
}
