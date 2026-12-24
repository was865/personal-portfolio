"use client"

import { useRef } from "react"
import { useInView } from "motion/react"
import { useLocale, useTranslations } from "next-intl"
import {
  experiencesData,
  experiencesDataZn as experiencesDataZh,
  experiencesDataJa,
  type ExperienceItem,
} from "@/lib/data"
import { useSectionInView } from "@/lib/hooks"
import Phrase from "./Phrase"
import { cn } from "@/lib/utils"
import SectionHeading from "./SectionHeading"

/**
 * 1 つのマークアップを CSS だけで 3 通りに見せる。
 *   〜sm   : カード。アイコンはカードの左上、見出しの横。
 *   sm〜lg : 左に 1 本の線、右にカード。
 *   lg〜   : 中央の線から左右交互。
 * 以前は User-Agent で出し分けていて、横向きのスマホや、幅を狭めた PC では
 * アイコンが潰れたり、日付が細切れに折り返したりしていた。
 */
function TimelineItem({ item, onLeft }: { item: ExperienceItem; onLeft: boolean }) {
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })

  return (
    <li ref={ref} className="relative sm:pl-16 lg:pl-0">
      <span
        aria-hidden
        className={cn(
          "absolute left-5 top-5 z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl",
          "border border-black/10 bg-white text-gray-800",
          // 不透明にする。透けると後ろの線がアイコンを貫いて見える。
          "dark:border-white/15 dark:bg-[#22272b] dark:text-white/90",
          "sm:left-0 lg:left-1/2 lg:h-14 lg:w-14 lg:-translate-x-1/2 lg:text-2xl",
        )}
      >
        {item.icon}
      </span>

      <p
        className={cn(
          "absolute top-8 hidden text-sm font-medium tabular-nums text-gray-600 lg:block dark:text-white/65",
          onLeft ? "left-[calc(50%+3rem)]" : "right-[calc(50%+3rem)]",
        )}
      >
        {item.date}
      </p>

      <div
        className={cn(
          "rounded-2xl border border-black/5 bg-gray-100 p-5 text-left sm:p-6 dark:border-white/10 dark:bg-white/5",
          "transition-[translate] duration-500 ease-out motion-reduce:transition-none lg:w-[calc(50%-3rem)]",
          !onLeft && "lg:ml-auto",
          // 左右から滑り込む動きは広い画面だけ。透明からは始めない。
          !inView && (onLeft ? "lg:-translate-x-14" : "lg:translate-x-14"),
        )}
      >
        <div className="flex min-h-11 flex-col justify-center pl-14 sm:min-h-0 sm:pl-0">
          <p className="text-[13px] leading-snug tabular-nums text-gray-500 lg:hidden dark:text-white/55">
            {item.date}
          </p>
          <h3 className="mt-0.5 font-bold leading-snug lg:mt-0"><Phrase>{item.title}</Phrase></h3>
          <p className="mt-0.5 text-sm leading-snug text-gray-700 dark:text-white/75">
            <Phrase>{item.location}</Phrase>
          </p>
        </div>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-gray-700 dark:text-white/75">
          {item.description}
        </p>
        {item.points && (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-gray-700 marker:text-[#e9882a] dark:text-white/75">
            {item.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
        {item.stack && (
          <p className="mt-4 border-t border-black/5 pt-3 text-[13px] leading-relaxed text-gray-600 dark:border-white/10 dark:text-white/60">
            {item.stack}
          </p>
        )}
      </div>
    </li>
  )
}

export default function Experience() {
  const { ref } = useSectionInView("Experiences")
  const locale = useLocale()
  const t = useTranslations("SectionName")

  const items: ExperienceItem[] =
    locale === "zh" ? experiencesDataZh : locale === "ja" ? experiencesDataJa : experiencesData

  return (
    <section
      ref={ref}
      id="experience"
      className="mb-20 w-full max-w-[70rem] scroll-mt-28 px-4 sm:mb-40"
    >
      <SectionHeading>{t("experiences")}</SectionHeading>
      <ol
        className={cn(
          "relative flex flex-col gap-4 sm:gap-8 lg:gap-12",
          "before:absolute before:inset-y-0 before:hidden before:w-0.5 before:bg-black/10 before:content-['']",
          "sm:before:left-[1.3125rem] sm:before:block lg:before:left-[calc(50%-1px)] dark:before:bg-white/15",
        )}
      >
        {items.map((item, index) => (
          <TimelineItem key={index} item={item} onLeft={index % 2 === 0} />
        ))}
      </ol>
    </section>
  )
}
