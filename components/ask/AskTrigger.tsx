"use client"

import { useTranslations } from "next-intl"
import { HiOutlineSearch } from "react-icons/hi"
import { fontSourceCodePro } from "@/config/fonts"
import { cn } from "@/lib/utils"
import { ASK_OPEN_EVENT } from "./Ask"

const openAsk = () => window.dispatchEvent(new Event(ASK_OPEN_EVENT))

/** ヒーローに置く、入力欄の見た目のボタン。 */
export function AskBar() {
  const t = useTranslations("Ask")
  return (
    <button
      type="button"
      onClick={openAsk}
      className={cn(
        "mx-auto flex h-14 w-full max-w-md cursor-text items-center gap-3 rounded-full px-5 text-left text-base",
        "border border-black/10 bg-white/80 text-gray-600 shadow-[0_14px_40px_-24px_rgba(0,0,0,0.5)] transition",
        "hover:border-[#e9882a]/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9882a]",
        "dark:border-white/15 dark:bg-white/10 dark:text-white/65",
      )}
    >
      <HiOutlineSearch aria-hidden className="h-5 w-5 shrink-0 text-[#c96a10] dark:text-[#f0a352]" />
      <span className="min-w-0 flex-1 truncate">{t("placeholder")}</span>
      <kbd
        aria-hidden
        className={cn(
          fontSourceCodePro.className,
          "hidden rounded-md border border-black/10 px-1.5 py-0.5 text-[11px] text-gray-500 sm:block dark:border-white/15 dark:text-white/50",
        )}
      >
        /
      </kbd>
    </button>
  )
}

/** 右下のウィジェットに並べる小さい入口。どのページからでも聞ける。 */
export function AskButton() {
  const t = useTranslations("Ask")
  return (
    <button
      type="button"
      onClick={openAsk}
      aria-label={t("open")}
      className="flex h-11 w-11 items-center justify-center transition-all hover:scale-[1.15] active:scale-105"
    >
      <HiOutlineSearch aria-hidden />
    </button>
  )
}
