"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"

export const ASK_OPEN_EVENT = "ask:open"

// 開くまで中身は読み込まない。
const AskDialog = dynamic(() => import("./AskDialog"), { ssr: false })

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  )
}

/** 「このサイトに聞く」。ボタンか「/」、⌘K / Ctrl+K で開く。 */
export default function Ask({ ai }: { ai: boolean }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const show = () => setOpen(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing) return
      const slash = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target)
      const commandK = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)
      // 写真のビューアなど、ほかのダイアログの上には重ねない。
      if ((!slash && !commandK) || document.querySelector("dialog[open], [aria-modal='true']")) return
      e.preventDefault()
      show()
    }
    window.addEventListener(ASK_OPEN_EVENT, show)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(ASK_OPEN_EVENT, show)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  return open ? <AskDialog ai={ai} onClose={() => setOpen(false)} /> : null
}
