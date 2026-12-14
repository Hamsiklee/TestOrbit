// 모든 모의 데이터는 이 파일 한 곳에만 둔다.
// 백엔드가 생기면 아래 export(함수·상수)를 실제 API 호출로 바꾸면 된다.
import type { RunDetail, RunSummary, TestStep } from '../types'

export const exampleUrl = 'https://www.elandmall.co.kr'
export const examplePrompt =
  '상품 상세 페이지에서 사이즈를 고른 뒤 장바구니에 담고, 장바구니 아이콘의 수량이 1로 바뀌는지 확인해 줘.'

/** 데모 실행: 마지막 단계에서 실패하도록 만든 장바구니 시나리오 (총 24초) */
const demoSteps: TestStep[] = [
  { id: 's1', title: '시작 페이지 열기', action: 'page.goto(대상 URL)', startSec: 0, durationSec: 3, frame: 'home', result: 'passed' },
  { id: 's2', title: '첫 번째 상품 클릭', action: "getByRole('link', { name: '린넨 셔츠' }).click()", startSec: 3, durationSec: 3, frame: 'home', click: { x: 147, y: 250 }, result: 'passed' },
  { id: 's3', title: '상품 상세 페이지 확인', action: "expect(getByRole('heading')).toHaveText('린넨 셔츠')", startSec: 6, durationSec: 3, frame: 'detail', result: 'passed' },
  { id: 's4', title: "사이즈 'M' 선택", action: "getByRole('button', { name: 'M' }).click()", startSec: 9, durationSec: 4, frame: 'detail', click: { x: 642, y: 282 }, result: 'passed' },
  { id: 's5', title: '장바구니 담기 클릭', action: "getByRole('button', { name: '장바구니 담기' }).click()", startSec: 13, durationSec: 4, frame: 'size-selected', click: { x: 750, y: 368 }, result: 'passed' },
  { id: 's6', title: '담기 완료 안내 확인', action: "expect(getByText('장바구니에 담았습니다')).toBeVisible()", startSec: 17, durationSec: 3, frame: 'added', result: 'passed' },
  { id: 's7', title: '장바구니 수량이 1인지 확인', action: "expect(getByTestId('cart-count')).toHaveText('1')", startSec: 20, durationSec: 4, frame: 'added', result: 'failed' },
]

export const demoRun: RunDetail = {
  id: 'run-0142',
  title: '사이즈 선택 후 장바구니 담기',
  url: exampleUrl,
  browser: 'chrome',
  status: 'failed',
  startedAt: '2026-12-14T16:42:00+09:00',
  durationSec: 24,
  stepCount: demoSteps.length,
  steps: demoSteps,
  logs: [
    { atSec: 0, level: 'info', text: 'Chrome 실행 (headed, 1280×800)' },
    { atSec: 0.4, level: 'action', text: 'goto https://www.elandmall.co.kr' },
    { atSec: 2.6, level: 'info', text: '페이지 로드 완료 (DOMContentLoaded 1.9초)' },
    { atSec: 3.2, level: 'action', text: "click getByRole('link', { name: '린넨 셔츠' })" },
    { atSec: 6.1, level: 'info', text: '상세 페이지로 이동함' },
    { atSec: 7.0, level: 'action', text: "expect heading toHaveText '린넨 셔츠' → 통과" },
    { atSec: 9.4, level: 'action', text: "click getByRole('button', { name: 'M' })" },
    { atSec: 13.3, level: 'action', text: "click getByRole('button', { name: '장바구니 담기' })" },
    { atSec: 17.5, level: 'action', text: "expect getByText('장바구니에 담았습니다') visible → 통과" },
    { atSec: 20.4, level: 'action', text: "expect getByTestId('cart-count') toHaveText '1'" },
    { atSec: 23.8, level: 'error', text: "실패: 기대값 '1', 실제값 '0' (5초 대기 후 시간 초과)" },
  ],
  failure: {
    stepId: 's7',
    message: '장바구니 수량 배지가 0에서 바뀌지 않았습니다.',
    expected: "cart-count = '1'",
    actual: "cart-count = '0'",
    analysis: {
      cause:
        '담기 요청은 성공했고 완료 안내도 떴지만, 헤더의 수량 배지는 페이지를 새로 불러올 때만 다시 그려집니다. 담기 응답 뒤 배지를 갱신하는 이벤트가 발생하지 않은 것으로 보입니다.',
      fix: '장바구니 담기 성공 응답에서 헤더 수량 상태를 갱신하도록 수정하세요. 테스트만 고친다면 배지 확인 전에 page.reload()를 넣을 수 있지만, 실제 사용자도 같은 문제를 겪으므로 앱 수정을 권합니다.',
    },
  },
}

/** "AI가 만든 테스트 단계" 미리보기 (실행 전 검토용) */
export const draftSteps = demoSteps.map(({ id, title, action }) => ({ id, title, action }))

/** 실행 기록 목록 */
export const runs: RunSummary[] = [
  demoRun,
  { id: 'run-0141', title: '로그인 후 마이페이지 이동', url: 'https://www.elandmall.co.kr', browser: 'chrome', status: 'passed', startedAt: '2026-12-14T11:05:00+09:00', durationSec: 18, stepCount: 5 },
  { id: 'run-0140', title: '검색어 입력 후 결과 정렬', url: 'https://www.elandmall.co.kr', browser: 'edge', status: 'passed', startedAt: '2026-12-13T17:20:00+09:00', durationSec: 21, stepCount: 6 },
  { id: 'run-0139', title: '쿠폰 적용 후 결제 금액 확인', url: 'https://shop.example.com', browser: 'chrome', status: 'failed', startedAt: '2026-12-13T10:48:00+09:00', durationSec: 32, stepCount: 8 },
  { id: 'run-0138', title: '회원가입 필수 항목 검증', url: 'https://shop.example.com/join', browser: 'edge', status: 'passed', startedAt: '2026-12-12T15:30:00+09:00', durationSec: 27, stepCount: 7 },
  { id: 'run-0137', title: '모바일 메뉴 펼치기', url: 'https://www.elandmall.co.kr', browser: 'chrome', status: 'passed', startedAt: '2026-12-11T09:12:00+09:00', durationSec: 9, stepCount: 3 },
  { id: 'run-0136', title: '위시리스트 추가와 삭제', url: 'https://www.elandmall.co.kr', browser: 'chrome', status: 'failed', startedAt: '2026-12-10T19:02:00+09:00', durationSec: 15, stepCount: 4 },
]

/**
 * 실행 상세 가져오기. 지금은 모든 기록이 데모 실행의 단계와 녹화를 빌려 쓴다.
 * shortcut: 성공한 기록도 같은 7단계를 보여 준다. 백엔드가 생기면 실제 기록으로 바꾼다.
 */
export function getRunDetail(id: string): RunDetail | undefined {
  const summary = runs.find((r) => r.id === id)
  if (!summary) return undefined
  if (summary.status === 'failed') return { ...demoRun, ...summary, stepCount: demoRun.stepCount, durationSec: demoRun.durationSec }
  return {
    ...demoRun,
    ...summary,
    stepCount: demoRun.stepCount,
    durationSec: demoRun.durationSec,
    steps: demoRun.steps.map((s) => ({ ...s, result: 'passed' })),
    logs: demoRun.logs.map((l) => (l.level === 'error' ? { atSec: l.atSec, level: 'info', text: "expect cart-count toHaveText '1' → 통과" } : l)),
    failure: undefined,
  }
}

/** AI 단계 생성 흉내: 잠깐 기다린 뒤 미리 정해 둔 단계를 돌려준다. */
export function generateSteps(): Promise<typeof draftSteps> {
  return new Promise((resolve) => setTimeout(() => resolve(draftSteps), 900))
}
