"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { flushSync } from "react-dom"
import useSound from "use-sound"

// TypeScript の DOM 定義にまだ無い。
type DocumentWithViewTransition = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>
    finished: Promise<void>
  }
}

type ThemeContextType = {
  theme: string
  /** origin は切り替えボタンの中心。そこから円形に広がる。 */
  toggleTheme: (origin?: { x: number; y: number }) => void
}

type ThemeContextProviderProp = {
  children: React.ReactNode
}

const ThemeContext = createContext<ThemeContextType | null>(null)

const ThemeContextProvider = ({ children }: ThemeContextProviderProp) => {
  const [theme, setTheme] = useState("light")
  const [playLight] = useSound("/sounds/light-on.mp3", { volume: 0.2 })
  const [playDark] = useSound("/sounds/light-off.mp3", { volume: 0.2 })

  const toggleTheme = (origin?: { x: number; y: number }) => {
    const next = theme === "light" ? "dark" : "light"
    if (next === "dark") playDark()
    else playLight()
    window.localStorage.setItem("theme", next)

    const apply = () => {
      flushSync(() => setTheme(next))
      document.documentElement.classList.toggle("dark", next === "dark")
    }

    // 非対応のブラウザと、動きを減らす設定では、そのまま切り替える。
    const doc = document as DocumentWithViewTransition
    if (
      !origin ||
      !doc.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply()
      return
    }

    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    )
    const root = document.documentElement
    root.dataset.themeTransition = ""
    const transition = doc.startViewTransition(apply)
    transition.ready
      .then(() => {
        const at = `${origin.x}px ${origin.y}px`
        root.animate(
          { clipPath: [`circle(0px at ${at})`, `circle(${radius}px at ${at})`] },
          { duration: 450, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
        )
      })
      // 連打などで飛ばされたとき。テーマ自体は切り替わっている。
      .catch(() => {})
    transition.finished.finally(() => {
      delete root.dataset.themeTransition
    })
  }

  useEffect(() => {
    const localTheme = window.localStorage.getItem("theme")
    if (localTheme) {
      setTheme(localTheme)
      if (localTheme === "dark") {
        document.documentElement.classList.add("dark")
      } else {
        document.documentElement.classList.remove("dark")
      }
    } else {
      // 如果没有本地存储的主题设置，则默认使用亮色主题
      setTheme("light")
      document.documentElement.classList.remove("dark")
    }
  }, []) // 空数组，确保只在组件挂载时执行一次

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeContextProvider")
  }
  return context
}

export default ThemeContextProvider
