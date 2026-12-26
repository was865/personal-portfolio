import { useCallback, useRef } from "react"

/**
 * 短い効果音。最初に鳴らすときに初めて取りに行く（開いただけの人には何も落とさない）。
 * iOS は audio.volume を無視するので、音量はファイル側で下げてある。
 */
export function useLazySound(src: string) {
  const audio = useRef<HTMLAudioElement | null>(null)
  return useCallback(() => {
    audio.current ??= new Audio(src)
    audio.current.currentTime = 0
    // 一度もページに触れていないと、ブラウザが再生を断る。飾りなので黙って諦める。
    audio.current.play().catch(() => {})
  }, [src])
}
