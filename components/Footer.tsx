import { useTranslations } from "next-intl"

export default function Footer() {
  const t = useTranslations("Footer")
  return (
    <footer className="mb-10 pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] text-center text-xs text-gray-500 print:hidden dark:text-gray-400">
      <small className="mb-2 block text-xs">
        &copy; {new Date().getFullYear()} Ansen Wang. All rights reserved.
      </small>
      <p>
        <span className="font-semibold">{t("about")}</span> {t("built")}
      </p>
    </footer>
  )
}
