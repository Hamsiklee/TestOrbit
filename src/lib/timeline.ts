import type { Frame, StepStatus, TestStep } from '../types'

/** 녹화 시각 t(초)에 이 단계가 어떤 상태인지. 끝 시각이 아직 없으면 진행 중이다 */
export function stepStatusAt(step: TestStep, t: number): StepStatus {
  if (step.startSec === undefined || t < step.startSec) return 'pending'
  if (step.durationSec === undefined || t < step.startSec + step.durationSec) return 'running'
  return step.result ?? 'pending'
}

/** 시각 t에 화면에 보여야 할 단계: t 이전에 시작한 마지막 단계 (없으면 첫 단계) */
export function activeStepAt(steps: TestStep[], t: number): TestStep {
  return steps.findLast((s) => s.startSec !== undefined && s.startSec <= t) ?? steps[0]
}

/** 전체 실행 길이(초): 끝난 단계 중 가장 늦게 끝난 시각 */
export function totalSec(steps: TestStep[]): number {
  return Math.max(0, ...steps.map((s) => (s.startSec ?? 0) + (s.durationSec ?? 0)))
}

/** 시각 t에 보여 줄 녹화 프레임: t 이전의 마지막 프레임 */
export function frameAt(frames: Frame[] | undefined, t: number): Frame | undefined {
  return frames?.findLast((f) => f.atSec <= t) ?? frames?.[0]
}

/** 시각 t에 클릭 표시를 보여 줄 프레임: t 전 within초 안에 누른 마지막 클릭(누른 시각 기준) */
export function clickAt(frames: Frame[] | undefined, t: number, within = 0.6): Frame | undefined {
  return frames?.findLast((f) => !!f.ptr?.click && f.ptr.click.atSec <= t && t - f.ptr.click.atSec <= within)
}

/** 125초 → "02:05" */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
