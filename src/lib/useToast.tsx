import { useEffect, useState } from 'react'

/** 화면 아래쪽에 잠깐 뜨는 안내. 모의 동작의 결과를 알리는 데 쓴다. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null)
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), 2600)
    return () => clearTimeout(t)
  }, [message])
  const toast = (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
      {message && <div className="rounded-full border border-line-strong bg-raised px-5 py-2.5 text-sm text-ink shadow-[0_8px_24px_rgb(0_0_0/0.4)]">{message}</div>}
    </div>
  )
  return { show: setMessage, toast }
}
