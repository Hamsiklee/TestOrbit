import { describe, expect, it } from 'vitest'
import { demoRun } from '../mocks/data'
import { activeStepAt, formatClock, stepStatusAt, totalSec } from './timeline'

const steps = demoRun.steps

describe('timeline', () => {
  it('단계 상태가 시각에 따라 대기 → 진행 중 → 결과로 바뀐다', () => {
    const s = steps[1]
    expect(stepStatusAt(s, s.startSec - 0.1)).toBe('pending')
    expect(stepStatusAt(s, s.startSec)).toBe('running')
    expect(stepStatusAt(s, s.startSec + s.durationSec)).toBe(s.result)
  })

  it('마지막 단계는 끝나면 실패로 표시된다 (데모 실행)', () => {
    const last = steps[steps.length - 1]
    expect(stepStatusAt(last, totalSec(steps))).toBe('failed')
  })

  it('시각에 맞는 현재 단계를 고른다', () => {
    expect(activeStepAt(steps, 0).id).toBe(steps[0].id)
    expect(activeStepAt(steps, steps[3].startSec + 0.5).id).toBe(steps[3].id)
    expect(activeStepAt(steps, 9999).id).toBe(steps[steps.length - 1].id)
  })

  it('시계 형식', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(125.9)).toBe('02:05')
  })
})
