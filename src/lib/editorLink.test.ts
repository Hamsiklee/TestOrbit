import { expect, it } from 'vitest'
import { vscodeHref } from './editorLink'

it('백슬래시·끝 슬래시를 정리하고 줄 번호를 붙인다', () => {
  expect(vscodeHref('C:\\work\\site\\', 'src/a.tsx', 84)).toBe('vscode://file/C:/work/site/src/a.tsx:84')
})
it('줄 번호가 없으면 파일까지만', () => {
  expect(vscodeHref('/home/u/site', 'src/a.tsx')).toBe('vscode://file//home/u/site/src/a.tsx')
})
