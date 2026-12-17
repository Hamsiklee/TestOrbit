import { useEffect, useRef } from 'react'
import type { ProjectView } from '../../shared/project.ts'
import { api, type ServerStatus } from './api'
import { batchNotice } from './batchNotice'

/** 전체 실행이 끝나면 어느 화면에 있든 알림을 띄운다. 앱에서는 플러그인이 표준 Notification을 Windows 알림으로 바꿔 준다 */
export function useBatchNotify(status: ServerStatus, refresh: () => void) {
  const batch = status && status !== 'offline' ? status.batch : null
  const batchId = batch?.id
  const prev = useRef<{ id: string; projectId: string } | null>(null)

  // 도는 동안 3초마다 상태를 다시 읽는다
  useEffect(() => {
    if (!batchId) return
    const timer = setInterval(refresh, 3000)
    return () => clearInterval(timer)
  }, [batchId, refresh])

  useEffect(() => {
    // 상태를 못 읽은 때는 prev를 그대로 둔다(잠깐 끊겨도 끝난 실행을 놓치지 않게)
    if (status === null || status === 'offline') return
    const ended = prev.current
    prev.current = batch ? { id: batch.id, projectId: batch.projectId } : null
    // 같은 전체 실행은 prev가 한 번만 비워지므로 한 번만 알린다
    if (batch || !ended) return
    api<ProjectView>(`/projects/${ended.projectId}`)
      .then((view) => {
        const notice = batchNotice(view, ended.id)
        if (notice && typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(notice.title, { body: notice.body })
      })
      .catch(() => {})
  }, [status, batch])
}
