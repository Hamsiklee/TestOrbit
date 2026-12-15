// 프로젝트(태양계)와 그 안의 테스트(행성). data/projects.json 과 data/batches.json 의 모양.
import type { RunStatus } from './run.ts'
import type { Step } from './steps.ts'

export interface TestCase {
  id: string
  title: string
  /** 시작 주소. 보통 프로젝트 주소와 같다 */
  url: string
  steps: Step[]
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  /** 대상 사이트 주소. 새 테스트의 기본 시작 주소 */
  url: string
  /** 이 PC의 소스 폴더(절대 경로). 실패 원인 분석이 읽는다 */
  sourceDir?: string
  createdAt: string
  tests: TestCase[]
}

/** ids가 tests의 id를 빠짐·중복 없이 담은 순열이면 그 순서로, 아니면 null */
export function reorderedTests(tests: TestCase[], ids: string[]): TestCase[] | null {
  if (ids.length !== tests.length || new Set(ids).size !== ids.length) return null
  const byId = new Map(tests.map((t) => [t.id, t]))
  const out = ids.map((id) => byId.get(id))
  return out.every((t) => !!t) ? (out as TestCase[]) : null
}

/** 프로젝트 주소가 from → to로 바뀔 때, 테스트 시작 주소와 goto 단계의 주소 앞부분을 따라 바꾼다. 바뀐 테스트 수를 돌려준다 */
export function retargetTests(tests: TestCase[], from: string, to: string): number {
  const prefix = from.replace(/\/$/, '')
  const swap = (v: string) => (v.startsWith(prefix) && /^$|^[/?#]/.test(v.slice(prefix.length)) ? to.replace(/\/$/, '') + v.slice(prefix.length) : null)
  let n = 0
  for (const t of tests) {
    let changed = false
    const u = swap(t.url)
    if (u !== null) {
      t.url = u
      changed = true
    }
    for (const s of t.steps) {
      if (s.type !== 'goto' || !s.value) continue
      const v = swap(s.value)
      if (v !== null) {
        s.value = v
        changed = true
      }
    }
    if (changed) n++
  }
  return n
}

/** 전체 실행 한 번: 프로젝트의 테스트를 순서대로 하나씩 돌린 묶음 */
export interface BatchRecord {
  id: string
  projectId: string
  startedAt: string
  endedAt?: string
  status: 'running' | 'done' | 'stopped'
  testIds: string[]
  runIds: string[]
  /** 지금 돌고 있는 테스트 */
  current?: string
}

/** 화면용: 테스트 + 마지막 실행 */
export interface TestSummary extends TestCase {
  lastRun?: { id: string; status: RunStatus; startedAt: string; durationSec: number }
}

/** 화면용: 프로젝트 + 테스트 요약 + 가장 최근 전체 실행 */
export interface ProjectView extends Omit<Project, 'tests'> {
  tests: TestSummary[]
  batch?: BatchRecord & { results: { testId: string; runId: string; status: RunStatus }[] }
}
