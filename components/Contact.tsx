"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import SectionHeading from "@/components/SectionHeading"
import { useSectionInView } from "@/lib/hooks"
import { siteConfig } from "@/config/site"

const button =
  "inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold transition" +
  " focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a]"

/** ページの終わり。最後まで読んだ人の次の一歩を置く。 */
export default function Contact() {
  const t = useTranslations("Contact")
  const { ref } = useSectionInView("Contact")
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const address = siteConfig.links.email.replace(/^mailto:/, "")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // 権限が無いときは、メールソフトを開くほうへ回す。
      window.location.href = siteConfig.links.email
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    // 高さが足りないと、ページの下端まで来ても画面の中ほどに届かず、ナビが切り替わらない。
    <section ref={ref} id="contact" className="mb-16 flex min-h-[60svh] w-full max-w-[40rem] scroll-mt-28 flex-col justify-center px-4 text-center">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-balance leading-relaxed text-gray-700 dark:text-white/70">{t("body")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={siteConfig.links.email} className={`${button} bg-gray-900 text-white hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200`}>
          {t("email")}
        </a>
        {/* メールソフトを使っていない人のため。 */}
        <button type="button" onClick={copy} className={`${button} border border-black/15 hover:border-[#e9882a] dark:border-white/20`}>
          <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
        </button>
      </div>
    </section>
  )
}
