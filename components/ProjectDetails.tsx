import { useLocale, useTranslations } from "next-intl"
import { FaGithub } from "react-icons/fa"
import { HiArrowRight } from "react-icons/hi"
import { fontSourceCodePro } from "@/config/fonts"
import type { LocalizedText, ProjectDetailsData } from "@/lib/data"
import { cn } from "@/lib/utils"

const label = "text-[11px] tracking-[0.16em] text-gray-500 dark:text-white/45"

/** 画面だけでは伝わらない事例の補足（流れ・要点・評価・ソース）。 */
export default function ProjectDetails({ details }: { details: ProjectDetailsData }) {
  const locale = useLocale()
  const t = useTranslations("ProjectsSection")
  const tr = (text: LocalizedText) => text[locale as keyof LocalizedText] ?? text.en

  return (
    <section className="mt-14">
      {/* 回答の流れ。戻りの矢印は線で描かず、下の一文で説明する（狭い画面で折り返すため）。 */}
      <h2 className={cn(fontSourceCodePro.className, label)}>{t("details_flow")}</h2>
      <ol className="mt-4 flex flex-wrap items-center gap-y-3">
        {details.flow.map((step, i) => (
          <li key={step.en} className="flex items-center">
            {i > 0 && (
              <HiArrowRight aria-hidden className="mx-1.5 h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-white/35" />
            )}
            <span className="rounded-lg border border-black/10 bg-white px-3 py-1.5 text-sm text-gray-800 dark:border-white/10 dark:bg-white/5 dark:text-white/80">
              {tr(step)}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-white/55">
        {tr(details.flowNote)}
      </p>

      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {details.points.map((point) => (
          <li key={point.title.en}>
            <h3 className="font-medium text-gray-900 dark:text-white">{tr(point.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-white/70">
              {tr(point.body)}
            </p>
          </li>
        ))}
      </ul>

      <h2 className={cn(fontSourceCodePro.className, label, "mt-10")}>{t("details_eval")}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
        {details.metrics.map((metric) => (
          <div key={metric.label.en} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-xs leading-snug text-gray-600 dark:text-white/55">{tr(metric.label)}</dt>
            <dd className="m-0 text-2xl font-semibold tabular-nums text-gray-900 dark:text-white">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-2xl text-xs leading-relaxed text-gray-600 dark:text-white/55">
        {tr(details.metricsNote)}
      </p>

      <a
        href={details.repoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 px-5 text-sm text-gray-800 transition hover:border-[#e9882a]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a] dark:border-white/15 dark:text-white/80"
      >
        <FaGithub aria-hidden className="h-4 w-4" />
        {t("source")}
      </a>
    </section>
  )
}
