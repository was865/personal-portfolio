import { useCallback, useState } from "react"

/** 要素の中身の幅。測るまでは undefined。 */
export default function useElementWidth<T extends HTMLElement>() {
  const [width, setWidth] = useState<number | undefined>(undefined)
  const ref = useCallback((el: T | null) => {
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}
