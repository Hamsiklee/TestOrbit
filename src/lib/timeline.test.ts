import { describe, expect, it } from 'vitest'
import { demoRun } from '../mocks/data'
import { activeStepAt, formatClock, frameAt, stepStatusAt, totalSec } from './timeline'

const steps = demoRun.steps

describe('timeline', () => {
  it('단계 상태가 시각에 따라 대기 → 진행 중 → 결과로 바뀐다', () => {
    const s = steps[1]
    const start = s.startSec!
    expect(stepStatusAt(s, start - 0.1)).toBe('pending')
    expect(stepStatusAt(s, start)).toBe('running')
    expect(stepStatusAt(s, start + s.durationSec!)).toBe(s.result)
  })

  it('실제 실행: 시작하지 않은 단계는 대기, 끝 시각이 없는 단계는 진행 중이다', () => {
    expect(stepStatusAt({ id: 'a', title: '', action: '' }, 99)).toBe('pending')
    expect(stepStatusAt({ id: 'a', title: '', action: '', startSec: 1 }, 99)).toBe('running')
  })

  it('마지막 단계는 끝나면 실패로 표시된다 (데모 실행)', () => {
    const last = steps[steps.length - 1]
    expect(stepStatusAt(last, totalSec(steps))).toBe('failed')
  })

  it('시각에 맞는 현재 단계와 녹화 프레임을 고른다', () => {
    expect(activeStepAt(steps, 0).id).toBe(steps[0].id)
    expect(activeStepAt(steps, steps[3].startSec! + 0.5).id).toBe(steps[3].id)
    expect(activeStepAt(steps, 9999).id).toBe(steps[steps.length - 1].id)
    const frames = [{ atSec: 0.5, file: 'a' }, { atSec: 1, file: 'b' }]
    expect(frameAt(frames, 0)?.file).toBe('a')
    expect(frameAt(frames, 1.4)?.file).toBe('b')
    expect(frameAt(undefined, 1)).toBeUndefined()
  })

  it('시계 형식', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(125.9)).toBe('02:05')
  })
})
