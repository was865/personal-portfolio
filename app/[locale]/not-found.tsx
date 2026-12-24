import { useLocale, useTranslations } from "next-intl"
import MessagePage from "@/components/MessagePage"

export default function NotFound() {
  const t = useTranslations("ErrorPage")
  const locale = useLocale()
  return (
    <MessagePage
      code="404"
      title={t("nf_title")}
      body={t("nf_body")}
      primary={{ label: t("home"), href: `/${locale}` }}
      secondary={{ label: t("blog"), href: `/${locale}/blog` }}
    />
  )
}
