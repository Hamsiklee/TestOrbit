// TestOrbit 로컬 서버. 실행: npm run server (node가 TypeScript를 바로 실행한다)
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, join } from 'node:path'
import type { RunnerEvent } from '../shared/run.ts'
import { findDangerWords, isHttpUrl, stepError, type Step } from '../shared/steps.ts'
import { egoVersion } from './ego.ts'
import { generateSteps } from './generate.ts'
import { applyEvent, currentRun, isBusy, listRuns, readRun, RUNS_DIR, startRun, type Listener } from './runs.ts'

const PORT = Number(process.env.PORT) || 4317
const DIST = join(import.meta.dirname, '..', 'dist')

const ego = await egoVersion()
console.log(ego ? `Ego 브라우저 확인: ${ego}` : 'Ego 브라우저(ego-browser)를 찾지 못했습니다. 설치 전에는 테스트를 실행할 수 없습니다.')

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

async function sendFile(res: ServerResponse, path: string) {
  const s = await stat(path).catch(() => null)
  if (!s?.isFile()) return json(res, 404, { error: '파일이 없습니다.' })
  res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream', 'content-length': s.size })
  createReadStream(path).pipe(res)
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > 1_000_000) throw new Error('too large')
  }
  return JSON.parse(body)
}

/**
 * 다른 웹사이트가 이 PC의 서버를 쓰지 못하게 막는다(로그인된 Ego 프로필로 실행하고, 기록에 그 화면이 남기 때문).
 * 모든 요청은 Host가 이 PC 주소여야 하고(DNS 리바인딩 방지), POST는 JSON만 받으며 Origin도 이 PC 주소여야 한다.
 */
const local = (h?: string) => !h || /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/.test(h)
function trusted(req: IncomingMessage) {
  if (!local(req.headers.host)) return false
  return req.method !== 'POST' || (local(req.headers.origin) && req.headers['content-type']?.startsWith('application/json'))
}

const safeName = /^[\w.-]+$/

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const parts = url.pathname.split('/').filter(Boolean)
  try {
    if (!trusted(req)) return json(res, 403, { error: '허용되지 않은 요청입니다.' })

    // 실행기(runner.ts) → 서버
    if (req.method === 'POST' && parts[0] === 'internal' && parts[1] === 'runs' && parts[3] === 'events') {
      const ok = applyEvent(parts[2], String(req.headers['x-runner-token']), (await readBody(req)) as RunnerEvent)
      return json(res, ok ? 200 : 404, {})
    }

    if (parts[0] !== 'api') {
      // 빌드된 화면(dist). 개발 중에는 vite가 화면을 맡는다
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
      if (file.split('/').some((p) => !safeName.test(p))) return json(res, 404, {})
      return sendFile(res, join(DIST, file))
    }

    const route = `${req.method} /${parts.slice(1, 2).join('/')}`
    if (route === 'GET /status') return json(res, 200, { ego, busy: isBusy() })

    if (route === 'POST /steps') {
      const { url: target, goal } = (await readBody(req)) as { url?: string; goal?: string }
      if (!target || !isHttpUrl(target)) return json(res, 400, { error: 'http:// 또는 https:// 주소를 입력하세요.' })
      if (!goal?.trim()) return json(res, 400, { error: '테스트할 내용을 적어 주세요.' })
      return json(res, 200, { steps: await generateSteps(target, goal.trim()) })
    }

    if (route === 'POST /runs') {
      if (!ego) return json(res, 409, { error: 'Ego 브라우저가 설치되어 있지 않습니다.' })
      if (isBusy()) return json(res, 409, { error: '이미 실행 중인 테스트가 있습니다. 끝난 뒤 다시 실행하세요.' })
      const body = (await readBody(req)) as { title?: string; url?: string; steps?: Step[]; confirmDanger?: boolean }
      const steps = body.steps ?? []
      if (!body.url || !isHttpUrl(body.url)) return json(res, 400, { error: 'http:// 또는 https:// 주소만 테스트할 수 있습니다.' })
      if (steps.length === 0 || steps.length > 50) return json(res, 400, { error: '단계는 1~50개여야 합니다.' })
      const bad = steps.findIndex((s) => stepError(s, body.url!))
      if (bad >= 0) return json(res, 400, { error: `${bad + 1}단계: ${stepError(steps[bad], body.url)}` })
      if (findDangerWords(steps).length && body.confirmDanger !== true) return json(res, 400, { error: '위험할 수 있는 클릭 단계가 있어 확인이 필요합니다.' })
      const clean = steps.map(({ id, type, title, target, value }) => ({ id: String(id), type, title, target, value }))
      const record = await startRun({ title: body.title?.trim() || clean[0].title, url: body.url, steps: clean }, PORT).catch((e: Error) => e)
      if (record instanceof Error) {
        if (record.message === 'busy') return json(res, 409, { error: '이미 실행 중인 테스트가 있습니다.' })
        throw record
      }
      return json(res, 201, { id: record.id })
    }

    if (route === 'GET /runs' && parts.length === 2) return json(res, 200, await listRuns())

    if (req.method === 'GET' && parts[1] === 'runs' && parts[2] && safeName.test(parts[2])) {
      const id = parts[2]
      // 녹화 프레임과 단계 스크린샷
      if ((parts[3] === 'frames' || parts[3] === 'screenshots') && parts[4] && safeName.test(parts[4])) return sendFile(res, join(RUNS_DIR, id, parts[3], parts[4]))

      const record = await readRun(id)
      if (!record) return json(res, 404, { error: '실행 기록이 없습니다.' })
      if (parts[3] !== 'events') return json(res, 200, record)

      // SSE: 실행 중이면 진행 상황(run)과 화면(frame)을 계속 보내고, 끝난 기록은 한 번 보내고 닫는다
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
      const listener: Listener = (event, data) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        if (event === 'run' && 'status' in data && data.status !== 'running') res.end()
      }
      listener('run', record)
      const live = currentRun(id)
      if (!live || record.status !== 'running') return
      live.listeners.add(listener)
      req.on('close', () => live.listeners.delete(listener))
      return
    }

    return json(res, 404, { error: '없는 주소입니다.' })
  } catch (e) {
    console.error(e)
    if (!res.headersSent) json(res, 500, { error: (e as Error).message })
  }
}).listen(PORT, '127.0.0.1', () => console.log(`TestOrbit 서버: http://localhost:${PORT}`))
