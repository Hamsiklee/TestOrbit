import type { ProjectView } from '../../shared/project.ts'

/** 전체 실행이 끝났을 때 띄울 알림 글. 끝(done)난 그 실행만, 중지로 끝났으면 알리지 않는다 */
export function batchNotice(view: ProjectView, batchId: string): { title: string; body: string } | null {
  const batch = view.batch
  if (!batch || batch.id !== batchId || batch.status !== 'done') return null
  const passed = batch.results.filter((r) => r.status === 'passed').length
  const failed = batch.results.filter((r) => r.status === 'failed').length
  return { title: `전체 실행 끝: ${view.name}`, body: `성공 ${passed} / 실패 ${failed}` }
}
