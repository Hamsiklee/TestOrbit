import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { RunRecord } from '../../shared/run.ts'
import { describeStep, findDangerWords, isHttpUrl, stepError, stepTypeLabels, stepTypes, type Step, type StepType } from '../../shared/steps.ts'
import { btn, field } from '../components/styles'
import { Panel } from '../components/ui'
import { api, useServerStatus } from '../lib/api'
import { examplePrompt, exampleUrl } from '../mocks/data'

/** 단계 종류마다 보여 줄 입력칸과 안내 문구 */
const fieldsFor: Record<StepType, { target?: string; value?: string }> = {
  goto: { value: '주소 예: http://localhost:5173/cart 또는 /cart' },
  click: { target: '선택자 예: text=장바구니 담기' },
  fill: { target: '입력칸 선택자 예: loc=role:textbox', value: '넣을 글자' },
  press: { target: '선택자 (비우면 현재 포커스)', value: '키 예: Enter' },
  wait: { target: '보일 때까지 기다릴 선택자 (선택)', value: '또는 밀리초 예: 1000' },
  expectText: { value: '화면에 보여야 하는 글자' },
  expectUrl: { value: '주소에 들어 있어야 하는 글자 예: /cart' },
}

const newId = () => `s${crypto.randomUUID().slice(0, 8)}`
const small = `${field} h-9 text-[13px]`

export function NewTest() {
  const navigate = useNavigate()
  const status = useServerStatus()
  const rerun = (useLocation().state as { rerun?: string } | null)?.rerun
  const [url, setUrl] = useState(exampleUrl)
  const [prompt, setPrompt] = useState('')
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [starting, setStarting] = useState(false)
  const [errors, setErrors] = useState<{ url?: string; prompt?: string }>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({})
  const [danger, setDanger] = useState<string[] | null>(null)

  // 결과 화면의 "다시 실행": 그 실행의 주소와 단계를 채워 다시 검토하게 한다
  useEffect(() => {
    if (!rerun) return
    api<RunRecord>(`/runs/${rerun}`).then(
      (r) => {
        setUrl(r.url)
        setPrompt(r.title)
        setSteps(r.steps.map(({ id, type, title, target, value }) => ({ id, type, title, target, value })))
      },
      (e: Error) => setNotice(e.message),
    )
  }, [rerun])

  const egoReady = status !== null && status !== 'offline' && !!status.ego

  function checkUrl() {
    const message = isHttpUrl(url) ? undefined : 'http:// 또는 https://로 시작하는 주소를 입력하세요.'
    setErrors((e) => ({ ...e, url: message }))
    return !message
  }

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
    setNotice(null)
    setDanger(null)
    setStepErrors({})
    try {
      setSteps((await api<{ steps: Step[] }>('/steps', { url, goal: prompt.trim() })).steps)
      setEditing(false)
    } catch (err) {
      setNotice(`단계를 만들지 못했습니다. ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  function handleWrite() {
    if (!checkUrl()) return
    setSteps([{ id: newId(), type: 'goto', title: '시작 페이지 열기', value: url }])
    setEditing(true)
    setNotice(null)
    setDanger(null)
    setStepErrors({})
  }

  function updateStep(id: string, patch: Partial<Step>) {
    setSteps((list) => list && list.map((s) => (s.id === id ? { ...s, ...patch } : s)))
    setDanger(null)
  }

  async function handleRun(confirmed = false) {
    if (!steps?.length || !checkUrl()) return
    const found = Object.fromEntries(steps.flatMap((s) => (stepError(s, url) ? [[s.id, stepError(s, url)!]] : [])))
    setStepErrors(found)
    if (Object.keys(found).length) {
      setEditing(true)
      return
    }
    const words = findDangerWords(steps)
    if (words.length && !confirmed) {
      setDanger(words)
      return
    }
    setStarting(true)
    setNotice(null)
    try {
      const { id } = await api<{ id: string }>('/runs', { title: prompt.trim() || '직접 작성한 테스트', url, steps, confirmDanger: confirmed })
      navigate(`/app/runs/${id}/live`)
    } catch (err) {
      setNotice((err as Error).message)
      setStarting(false)
    }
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
            placeholder="http://localhost:5173"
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
            placeholder="예: 상품 목록에서 상품을 열고 사이즈를 고른 뒤 장바구니에 담고, '장바구니에 담았습니다' 안내가 보이는지 확인해 줘."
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

        {notice && (
          <p role="alert" className="rounded-xl border border-fail/40 bg-fail/10 px-4 py-3 text-[14px] text-ink">
            {notice}
          </p>
        )}

        {danger && (
          <div role="alert" className="rounded-xl border border-fail/40 bg-fail/10 px-4 py-3 text-[14px] text-ink">
            <p>
              되돌리기 어려운 동작일 수 있는 클릭 단계가 있습니다 ({danger.join(', ')}). Ego 브라우저의 로그인된 프로필에서 실행되므로 실제 결제·주문·삭제가 일어날 수 있습니다. 그래도 실행할까요?
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className={btn.primary} onClick={() => handleRun(true)} disabled={starting}>
                확인하고 실행
              </button>
              <button type="button" className={btn.secondary} onClick={() => setDanger(null)}>
                취소
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <button type="submit" className={btn.secondary} disabled={loading}>
            {loading ? '단계를 만드는 중…' : steps ? '단계 다시 만들기' : '테스트 단계 만들기'}
          </button>
          <button type="button" className={btn.secondary} disabled={loading} onClick={handleWrite}>
            직접 작성
          </button>
          <button type="button" className={btn.primary} disabled={!steps?.length || loading || starting || !egoReady} onClick={() => handleRun()}>
            {starting ? '실행 준비 중…' : '실행'}
          </button>
          {!steps && !loading && <span className="text-[13px] text-mute">단계를 만들어 검토한 뒤 실행할 수 있습니다.</span>}
          {steps && !loading && <span className="text-[13px] text-mute">Ego 브라우저의 기본 프로필(로그인된 사이트 포함)에서 실행됩니다.</span>}
        </div>
      </form>

      <Panel className="self-start p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold">테스트 단계</h2>
          {steps && !loading && (
            <button type="button" onClick={() => setEditing(!editing)} className="text-[13px] text-sun underline-offset-4 hover:underline" aria-pressed={editing}>
              {editing ? '편집 끝내기' : '편집'}
            </button>
          )}
        </div>
        {loading && (
          <ul className="mt-4 flex flex-col gap-3" aria-label="단계를 만드는 중">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="h-12 animate-pulse rounded-lg bg-raised motion-reduce:animate-none" />
            ))}
          </ul>
        )}
        {!loading && !steps && (
          <p className="mt-3 text-[14px] leading-relaxed text-mute">
            ‘테스트 단계 만들기’를 누르면 Claude가 대상 페이지를 보고 만든 단계가 여기에 나타납니다. ‘직접 작성’으로 처음부터 쓸 수도 있습니다. 실행 전에 순서와 확인 항목을 검토하세요.
          </p>
        )}
        {!loading && steps && (
          <>
            <p className="mt-1 text-[13px] text-mute">{steps.length}단계입니다. 실행 전에 순서를 확인하세요.</p>
            <ol className="mt-4 flex flex-col gap-2">
              {steps.map((s, i) =>
                editing ? (
                  <StepEditor key={s.id} index={i} step={s} error={stepErrors[s.id]} onChange={(patch) => updateStep(s.id, patch)} onRemove={() => setSteps(steps.filter((x) => x.id !== s.id))} />
                ) : (
                  <li key={s.id} className={`flex gap-3 rounded-lg border bg-deck px-3 py-2.5 ${stepErrors[s.id] ? 'border-fail/50' : 'border-line'}`}>
                    <span className="w-4 pt-0.5 text-right font-mono text-[12px] text-mute">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-[14px]">{s.title}</span>
                      <code className="mt-0.5 block truncate font-mono text-[11.5px] text-mute" title={describeStep(s)}>
                        {describeStep(s)}
                      </code>
                    </span>
                  </li>
                ),
              )}
            </ol>
            {editing && (
              <button type="button" className={`${btn.secondary} mt-3 h-9 w-full text-[14px]`} onClick={() => setSteps([...steps, { id: newId(), type: 'click', title: '', target: '' }])}>
                단계 추가
              </button>
            )}
          </>
        )}
      </Panel>
    </div>
  )
}

function StepEditor({ index, step, error, onChange, onRemove }: { index: number; step: Step; error?: string; onChange: (patch: Partial<Step>) => void; onRemove: () => void }) {
  const f = fieldsFor[step.type]
  const n = index + 1
  return (
    <li className={`flex flex-col gap-2 rounded-lg border bg-deck p-3 ${error ? 'border-fail/50' : 'border-line'}`}>
      <div className="flex items-center gap-2">
        <span className="w-4 text-right font-mono text-[12px] text-mute">{n}</span>
        <select
          value={step.type}
          onChange={(e) => {
            const type = e.target.value as StepType
            // 새 종류에 없는 칸의 값은 지운다
            onChange({ type, target: fieldsFor[type].target ? step.target : undefined, value: fieldsFor[type].value ? step.value : undefined })
          }}
          className={small}
          aria-label={`${n}단계 종류`}
        >
          {stepTypes.map((t) => (
            <option key={t} value={t}>
              {stepTypeLabels[t]} ({t})
            </option>
          ))}
        </select>
        <button type="button" onClick={onRemove} className="h-9 shrink-0 rounded-lg px-2 text-[13px] text-mute hover:bg-raised hover:text-fail" aria-label={`${n}단계 삭제`}>
          삭제
        </button>
      </div>
      <input value={step.title} onChange={(e) => onChange({ title: e.target.value })} placeholder="단계 이름 예: 장바구니 담기 누르기" className={small} aria-label={`${n}단계 이름`} />
      {f.target && <input value={step.target ?? ''} onChange={(e) => onChange({ target: e.target.value })} placeholder={f.target} className={`${small} font-mono`} aria-label={`${n}단계 대상`} />}
      {f.value && <input value={step.value ?? ''} onChange={(e) => onChange({ value: e.target.value })} placeholder={f.value} className={`${small} font-mono`} aria-label={`${n}단계 값`} />}
      {error && <p className="text-[12.5px] text-fail">{error}</p>}
    </li>
  )
}
