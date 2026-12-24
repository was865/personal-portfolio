import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { FaAngleRight } from "react-icons/fa6"
import SectionHeading from "@/components/SectionHeading"
import { getLatestPosts } from "@/lib/notion/latest"

const DATE_LOCALE: Record<string, string> = { zh: "zh-CN", ja: "ja-JP", en: "en-US" }

/** トップに出す最近の記事。記事が取れないときは欄ごと出さない。 */
export default async function LatestPosts({ locale }: { locale: string }) {
  const posts = await getLatestPosts(locale, 4)
  if (posts.length === 0) return null

  const t = await getTranslations({ locale, namespace: "Writing" })
  const date = new Intl.DateTimeFormat(DATE_LOCALE[locale] ?? "en-US", { month: "short", day: "numeric", timeZone: "Asia/Tokyo" })

  return (
    <section id="writing" className="mb-28 w-full max-w-[52rem] scroll-mt-28 px-4">
      <SectionHeading>{t("title")}</SectionHeading>
      <ul>
        {posts.map((post) => (
          <li key={post.id} lang={post.lang} className="border-t border-black/10 last:border-b dark:border-white/10">
            <Link
              href={`/${locale}/blog/${post.id.replace(/-/g, "")}`}
              className="group grid gap-x-8 gap-y-1 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a] sm:grid-cols-[6rem_1fr] sm:py-6"
            >
              <time dateTime={post.publishedAt} className="text-sm tabular-nums text-gray-600 sm:pt-1 dark:text-white/55">
                {date.format(new Date(post.publishedAt))}
              </time>
              <span className="min-w-0">
                <span className="block text-lg font-medium leading-snug transition group-hover:text-[#b85c0a] dark:group-hover:text-[#f0a352]">
                  {post.title}
                </span>
                {post.summary && (
                  <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">
                    {post.summary}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/${locale}/blog`}
        className="group mx-auto mt-6 flex h-11 w-fit items-center gap-1 font-semibold text-slate-800 hover:underline hover:underline-offset-4 dark:text-slate-300"
      >
        {t("all")}
        <FaAngleRight aria-hidden className="transition group-hover:translate-x-1" />
      </Link>
    </section>
  )
}
