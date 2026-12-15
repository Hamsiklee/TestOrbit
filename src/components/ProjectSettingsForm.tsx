// 프로젝트 설정: 이름·주소·소스 폴더. 주소를 바꾸면 테스트 주소도 따라가므로 저장 전에 한 번 묻는다.
import { useState, type FormEvent } from 'react'
import type { ProjectView } from '../../shared/project.ts'
import { api } from '../lib/api'
import { btn, field } from './styles'

export function ProjectSettingsForm({ project, onSaved, onCancel }: { project: ProjectView; onSaved: () => void; onCancel: () => void }) {
  const [name, setName] = useState(project.name)
  const [url, setUrl] = useState(project.url)
  const [sourceDir, setSourceDir] = useState(project.sourceDir ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const n = project.tests.length
    if (url !== project.url && n > 0 && !confirm(`테스트 ${n}개의 주소도 함께 바뀝니다. 계속할까요?`)) return
    setSaving(true)
    setError(null)
    try {
      await api(`/projects/${project.id}`, { name, url, sourceDir })
      onSaved()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-3">
      <div>
        <label htmlFor="ps-name" className="mb-2 block text-body font-medium text-ink-2">
          프로젝트 이름
        </label>
        <input id="ps-name" value={name} onChange={(e) => setName(e.target.value)} className={`${field} h-11`} autoFocus />
      </div>
      <div>
        <label htmlFor="ps-url" className="mb-2 block text-body font-medium text-ink-2">
          대상 사이트 주소
        </label>
        <input id="ps-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} className={`${field} h-11 font-mono text-body`} />
        <p className="mt-1.5 text-caption text-mute">바꾸면 테스트들의 시작 주소도 같이 바뀝니다.</p>
      </div>
      <div>
        <label htmlFor="ps-dir" className="mb-2 block text-body font-medium text-ink-2">
          소스 폴더 <span className="font-normal text-mute">(선택)</span>
        </label>
        <input id="ps-dir" value={sourceDir} onChange={(e) => setSourceDir(e.target.value)} placeholder="예: C:\work\my-site" className={`${field} h-11 font-mono text-body`} />
        <p className="mt-1.5 text-caption text-mute">실패 원인을 찾을 때 이 폴더를 읽습니다. 고치지는 않습니다.</p>
      </div>
      <div className="flex gap-2 md:col-span-3">
        <button type="submit" className={btn.primary} disabled={saving || !name.trim()}>
          {saving ? '저장하는 중…' : '저장'}
        </button>
        <button type="button" className={btn.secondary} onClick={onCancel}>
          취소
        </button>
      </div>
      {error && (
        <p role="alert" className="text-meta text-fail md:col-span-3">
          {error}
        </p>
      )}
    </form>
  )
}
