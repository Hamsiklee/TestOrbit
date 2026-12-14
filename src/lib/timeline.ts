import type { StepStatus, TestStep } from '../types'

/** 녹화 시각 t(초)에 이 단계가 어떤 상태인지 */
export function stepStatusAt(step: TestStep, t: number): StepStatus {
  if (t < step.startSec) return 'pending'
  if (t < step.startSec + step.durationSec) return 'running'
  return step.result
}

/** 시각 t에 화면에 보여야 할 단계: t 이전에 시작한 마지막 단계 (없으면 첫 단계) */
export function activeStepAt(steps: TestStep[], t: number): TestStep {
  return steps.findLast((s) => s.startSec <= t) ?? steps[0]
}

/** 전체 실행 길이(초) */
export function totalSec(steps: TestStep[]): number {
  const last = steps[steps.length - 1]
  return last ? last.startSec + last.durationSec : 0
}

/** 125초 → "02:05" */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
