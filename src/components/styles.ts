// 버튼과 입력칸의 공통 클래스. 모든 화면이 같은 모양을 쓰도록 한 곳에 둔다.
export const btn = {
  primary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-sun px-5 text-[15px] font-semibold text-void transition-[background-color,transform] duration-150 hover:bg-[#f6c37a] active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-raised disabled:text-mute',
  secondary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[15px] text-ink transition-[background-color,transform] duration-150 hover:bg-raised active:scale-[0.97] disabled:cursor-not-allowed disabled:text-mute',
}

export const field =
  'w-full rounded-xl border border-line-strong bg-deck px-4 text-[15px] text-ink placeholder:text-mute/80 transition-colors duration-150 hover:border-ink-2/40 focus:border-sun/70'
