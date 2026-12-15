import { useOutletContext } from 'react-router'

// 로컬 서버(server/) 호출. 개발 중에는 vite가 /api 를 서버로 넘긴다.

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, body === undefined ? undefined : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `서버 오류 (${res.status})`)
  return data as T
}

/** 녹화 프레임(frames)이나 단계 스크린샷(screenshots) 주소 */
export const runFileUrl = (runId: string, kind: 'frames' | 'screenshots', file: string) => `/api/runs/${runId}/${kind}/${file}`

/** 서버 상태. offline은 서버에 연결하지 못한 경우 */
export type ServerStatus = { ego: string | null; busy: boolean } | 'offline' | null

/** AppLayout이 가져온 서버 상태 (Ego 설치 여부 등) */
export const useServerStatus = () => useOutletContext<ServerStatus>()
