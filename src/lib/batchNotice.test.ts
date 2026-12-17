import { describe, expect, it } from 'vitest'
import type { ProjectView } from '../../shared/project.ts'
import { batchNotice } from './batchNotice'

const view = (status: 'running' | 'done' | 'stopped') =>
  ({
    name: '이랜드몰',
    batch: { id: 'b1', status, results: [{ status: 'passed' }, { status: 'failed' }] },
  }) as unknown as ProjectView

describe('batchNotice', () => {
  it('끝난 전체 실행은 알림 글을 만든다', () => {
    expect(batchNotice(view('done'), 'b1')).toEqual({ title: '전체 실행 끝: 이랜드몰', body: '성공 1 / 실패 1' })
  })
  it('중지로 끝났으면 알리지 않는다', () => {
    expect(batchNotice(view('stopped'), 'b1')).toBeNull()
  })
  it('다른 전체 실행이면 알리지 않는다', () => {
    expect(batchNotice(view('done'), 'b2')).toBeNull()
  })
})
