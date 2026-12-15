import { describe, expect, it } from 'vitest'
import { reorderedTests, retargetTests, type TestCase } from './project.ts'

const t = (id: string, url = 'http://localhost:5173', goto?: string): TestCase => ({
  id,
  title: id,
  url,
  steps: [{ id: 's1', type: 'goto', title: '열기', value: goto ?? url }],
  createdAt: '',
  updatedAt: '',
})

describe('reorderedTests', () => {
  it('순열이면 새 순서로 돌려준다', () => {
    expect(reorderedTests([t('a'), t('b'), t('c')], ['c', 'a', 'b'])!.map((x) => x.id)).toEqual(['c', 'a', 'b'])
  })
  it('빠지거나 중복되거나 모르는 id면 null', () => {
    const ts = [t('a'), t('b')]
    expect(reorderedTests(ts, ['a'])).toBeNull()
    expect(reorderedTests(ts, ['a', 'a'])).toBeNull()
    expect(reorderedTests(ts, ['a', 'x'])).toBeNull()
  })
})

describe('retargetTests', () => {
  it('시작 주소와 goto 주소의 앞부분을 바꾸고 뒤 경로는 남긴다', () => {
    const ts = [t('a', 'http://localhost:5173', 'http://localhost:5173/cart'), t('b', 'http://localhost:5173/')]
    expect(retargetTests(ts, 'http://localhost:5173/', 'https://uat.example.com')).toBe(2)
    expect(ts[0].url).toBe('https://uat.example.com')
    expect(ts[0].steps[0].value).toBe('https://uat.example.com/cart')
    expect(ts[1].url).toBe('https://uat.example.com/')
  })
  it('다른 호스트는 건드리지 않고 0을 돌려준다', () => {
    const ts = [t('a', 'http://other:3000', '/cart')]
    expect(retargetTests(ts, 'http://localhost:5173', 'https://uat.example.com')).toBe(0)
    expect(ts[0].url).toBe('http://other:3000')
    expect(ts[0].steps[0].value).toBe('/cart')
  })
  it('localhost:51730처럼 앞글자만 같은 주소는 안 바꾼다', () => {
    const ts = [t('a', 'http://localhost:51730')]
    expect(retargetTests(ts, 'http://localhost:5173', 'https://uat.example.com')).toBe(0)
  })
})
