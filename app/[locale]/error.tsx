"use client"

import { useEffect } from "react"
import { useLocale, useTranslations } from "next-intl"
import MessagePage from "@/components/MessagePage"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("ErrorPage")
  const locale = useLocale()
  // 中身は訪問者には見せず、開発者ツールにだけ残す。
  useEffect(() => console.error(error), [error])
  return (
    <MessagePage
      title={t("err_title")}
      body={t("err_body")}
      primary={{ label: t("retry"), onClick: reset }}
      secondary={{ label: t("home"), href: `/${locale}` }}
    />
  )
}
