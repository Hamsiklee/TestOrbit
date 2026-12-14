// 화면과 (나중에 붙을) 백엔드가 주고받을 데이터 모양.

export type Browser = 'chrome' | 'edge'
export type StepStatus = 'pending' | 'running' | 'passed' | 'failed'
export type RunStatus = 'passed' | 'failed'

/** 가상 화면에 그릴 모의 페이지 종류 (실제 앱에서는 Playwright 스크린샷/스트림으로 대체) */
export type FrameId = 'home' | 'detail' | 'size-selected' | 'added'

export interface TestStep {
  id: string
  title: string
  /** Playwright가 실제로 할 동작을 사람이 읽을 수 있게 적은 것 */
  action: string
  /** 녹화 기준 시작 시각(초) */
  startSec: number
  durationSec: number
  frame: FrameId
  /** AI가 클릭한 위치. 모의 화면의 논리 좌표(1000×625) */
  click?: { x: number; y: number }
  result: RunStatus
}

export interface LogLine {
  atSec: number
  level: 'info' | 'action' | 'error'
  text: string
}

export interface RunSummary {
  id: string
  title: string
  url: string
  browser: Browser
  status: RunStatus
  /** ISO 날짜 문자열 */
  startedAt: string
  durationSec: number
  stepCount: number
}

export interface RunFailure {
  stepId: string
  message: string
  expected: string
  actual: string
  analysis: { cause: string; fix: string }
}

export interface RunDetail extends RunSummary {
  steps: TestStep[]
  logs: LogLine[]
  failure?: RunFailure
}
