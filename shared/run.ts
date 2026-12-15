// 실행 기록(data/runs/<id>/run.json)의 모양과, 실행기가 서버로 보내는 진행 이벤트.
import type { Step } from './steps.ts'

export type RunStatus = 'running' | 'passed' | 'failed'
export type StepResult = 'passed' | 'failed'

export interface RunStep extends Step {
  /** 사람이 읽을 한 줄 동작. 예: click text=장바구니 담기 */
  action: string
  /** 실행 시작 기준 초. 아직 시작하지 않은 단계는 없다 */
  startSec?: number
  durationSec?: number
  result?: StepResult
  /** 단계가 끝난 뒤 찍은 스크린샷 파일 이름 (screenshots/ 안) */
  screenshot?: string
}

export interface LogLine {
  atSec: number
  level: 'info' | 'action' | 'error'
  text: string
}

export interface RunFailure {
  stepId: string
  message: string
  expected?: string
  actual?: string
}

export interface Frame {
  atSec: number
  /** frames/ 안의 파일 이름 */
  file: string
}

export interface RunRecord {
  id: string
  title: string
  url: string
  /** 어느 프로젝트의 어느 테스트를 돌린 기록인지 */
  projectId?: string
  testId?: string
  /** 전체 실행의 일부였다면 그 묶음 */
  batchId?: string
  status: RunStatus
  /** ISO 날짜 문자열 */
  startedAt: string
  durationSec: number
  stepCount: number
  steps: RunStep[]
  logs: LogLine[]
  frames: Frame[]
  failure?: RunFailure
}

/** 실행기(Ego 안에서 도는 runner.ts) → 서버 */
export type RunnerEvent =
  | { type: 'log'; line: LogLine }
  | { type: 'frame'; frame: Frame }
  | { type: 'step'; index: number; startSec: number; durationSec?: number; result?: StepResult; screenshot?: string }
  | { type: 'failure'; failure: RunFailure }
  | { type: 'end'; durationSec: number }
