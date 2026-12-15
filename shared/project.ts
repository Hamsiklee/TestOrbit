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
  createdAt: string
  tests: TestCase[]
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
