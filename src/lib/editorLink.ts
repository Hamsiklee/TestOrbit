/** VS Code에서 파일의 그 줄을 여는 링크. 예: vscode://file/C:/work/site/src/a.tsx:84 */
export function vscodeHref(sourceDir: string, file: string, line?: number) {
  const dir = sourceDir.replaceAll('\\', '/').replace(/\/+$/, '')
  return `vscode://file/${dir}/${file.replace(/^\/+/, '')}${line ? `:${line}` : ''}`
}
