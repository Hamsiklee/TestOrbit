// 버튼과 입력칸의 공통 클래스. 모든 화면이 같은 모양을 쓰도록 한 곳에 둔다.
export const btn = {
  primary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-sun px-5 text-body font-semibold text-void shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_16px_-6px_rgb(242_179_94/0.45)] transition-[background-color,transform,box-shadow] duration-150 hover:bg-[#f6c37a] active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-raised disabled:text-mute disabled:shadow-none',
  secondary:
    'inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line-strong bg-white/[0.02] px-5 text-body text-ink transition-[background-color,border-color,transform] duration-150 hover:border-ink-2/30 hover:bg-raised active:scale-[0.97] disabled:cursor-not-allowed disabled:text-mute disabled:hover:bg-white/[0.02]',
}

export const field =
  'w-full rounded-xl border border-line-strong bg-deck px-4 text-body text-ink caret-sun shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] placeholder:text-mute/80 transition-[border-color,box-shadow] duration-150 hover:border-ink-2/40 focus:border-sun/60 focus:shadow-[inset_0_1px_2px_rgb(0_0_0/0.35),0_0_0_3px_rgb(242_179_94/0.12)]'
