"use client"

import { useRef } from "react"
import { projectsData } from "@/lib/data"
import Image from "next/image"
import { motion, useScroll, useTransform } from "motion/react"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { fontSourceCodePro } from "@/config/fonts"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

type ProjectProps = (typeof projectsData)[number]

/** コンタクトシートに出す枚数。残りは最後のコマに「+N」として畳む。 */
const SHEET_SIZE = 4

export default function Project({
  slug,
  title,
  description,
  title_zh,
  desc_zh,
  title_ja,
  desc_ja,
  tags,
  shots,
  shotKind,
}: ProjectProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["0 1", "0 0.65"] })
  // カードの上端が画面の下から 1/3 に来たところで等倍にする。カードの高さを基準に
  // すると、縦に長いスマホでは読んでいる間ずっと縮んだまま（字もにじむ）になる。
  // 拡大の演出は残す。半透明は外す（読む前からカードが褪せて見えていた）。
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1])
  const locale = useLocale()
  const t = useTranslations("ProjectsSection")

  const localizedTitle = locale === "zh" ? title_zh : locale === "ja" ? title_ja : title
  const localizedDesc = locale === "zh" ? desc_zh : locale === "ja" ? desc_ja : description
  const sheet = shots.slice(0, SHEET_SIZE)
  const overflow = shots.length - sheet.length
  // 枚数が少ないときは 2 列に割らず、元の比のまま大きく見せる。
  const stacked = sheet.length <= 2

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { scale }}
      className="group mb-4 w-full max-w-[52rem] sm:mb-8 last:mb-0"
    >
      <Link
        href={`/${locale}/projects/${slug}`}
        prefetch={true}
        className={cn(
          "block rounded-2xl border border-black/5 bg-[#e8eaea] p-5 transition sm:p-8",
          "hover:border-black/10 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9882a]",
          "dark:border-white/10 dark:bg-white/10 dark:hover:border-white/20",
        )}
      >
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-8">
          {/* 左：見出し・説明・タグ */}
          <div className="flex flex-col items-start">
            <h3 className="text-xl font-semibold leading-snug text-gray-900 transition group-hover:text-[#e9882a] dark:text-white dark:group-hover:text-yellow sm:text-2xl">
              {localizedTitle}
            </h3>

            <p className="mt-3 leading-relaxed text-gray-700 dark:text-white/70">
              {localizedDesc}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-black/[0.7] px-3 py-1 text-[0.7rem] uppercase tracking-wider text-white dark:bg-black/40 dark:text-white/70"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <span
              className={cn(
                fontSourceCodePro.className,
                "mt-auto pt-5 text-[11px] tracking-[0.14em] text-gray-500 transition",
                "group-hover:text-[#e9882a] dark:text-white/50 dark:group-hover:text-yellow",
              )}
            >
              {t(shotKind === "diagram" ? "view_case_diagram" : "view_case", { count: shots.length })} →
            </span>
          </div>

          {/* 右：コンタクトシート（証拠の一覧） */}
          <ul className={cn("grid items-start gap-2 sm:self-center", !stacked && "grid-cols-2")}>
            {sheet.map((shot, i) => {
              const isLast = i === sheet.length - 1 && overflow > 0
              return (
                <li key={i} className="relative overflow-hidden rounded-lg bg-black/5 dark:bg-black/30">
                  <div
                    className={cn("relative", !stacked && "aspect-[16/10]")}
                    style={stacked ? { aspectRatio: shot.src.width / shot.src.height } : undefined}
                  >
                    <Image
                      src={shot.src}
                      alt={locale === "zh" ? shot.caption.zh : locale === "ja" ? shot.caption.ja : shot.caption.en}
                      fill
                      sizes={stacked ? "(max-width: 640px) 90vw, 400px" : "(max-width: 640px) 45vw, 260px"}
                      quality={70}
                      className="object-cover object-left-top transition duration-300 group-hover:scale-[1.03]"
                    />
                    {isLast && (
                      <span
                        className={cn(
                          fontSourceCodePro.className,
                          "absolute inset-0 flex items-center justify-center bg-black/65 text-sm tracking-[0.1em] text-white",
                        )}
                      >
                        +{overflow}
                      </span>
                    )}
                    {!isLast && !stacked && (
                      <span
                        className={cn(
                          fontSourceCodePro.className,
                          "absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] tabular-nums tracking-[0.1em] text-white/90",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </Link>
    </motion.div>
  )
}
