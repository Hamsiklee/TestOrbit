// ego-browser CLI 부르기
import { execFile, spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'

/** 설치되어 있으면 버전 문자열("ego-browser 0.6.4.33"), 없으면 null */
export function egoVersion(): Promise<string | null> {
  return new Promise((resolve) => {
    // 버전은 stderr로 나온다
    execFile('ego-browser', ['--version'], { timeout: 15000, windowsHide: true }, (err, stdout, stderr) => {
      resolve(err ? null : `${stdout}${stderr}`.split('\n')[0].trim() || null)
    })
  })
}

/**
 * Ego 안에서 TS 스크립트 하나를 실행한다. 스크립트는 globalThis.TESTORBIT 으로 설정을 받는다.
 * (ego-browser nodejs 는 환경 변수와 인자를 넘겨 주지 않는다)
 */
export function runEgoScript(scriptPath: string, config: object) {
  // 명령줄에는 ASCII만 싣는다 (한글 등은 \uXXXX 로)
  const json = JSON.stringify(config).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)
  const code = `globalThis.TESTORBIT = ${json}; await import(${JSON.stringify(pathToFileURL(scriptPath).href)})`
  return spawn('ego-browser', ['nodejs', '-e', code], { windowsHide: true })
}

/** 끝날 때까지 기다리고, 실패하면 출력 끝부분을 담아 던진다 */
export function waitForExit(child: ReturnType<typeof spawn>): Promise<void> {
  let output = ''
  child.stdout?.on('data', (d) => (output += d))
  child.stderr?.on('data', (d) => (output += d))
  return new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(output.trim().slice(-500) || `ego-browser 종료 코드 ${code}`))))
  })
}
