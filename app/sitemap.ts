import type { MetadataRoute } from "next"
import { siteUrl } from "@/config/site"
import { locales } from "@/i18n/routing"
import { projectsData } from "@/lib/data"
import { getLatestPosts } from "@/lib/notion/latest"

export const revalidate = 3600

/** 3 言語版を互いの翻訳として登録する。 */
function localized(path: string): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`]))
  return locales.map((l) => ({ url: `${siteUrl}/${l}${path}`, alternates: { languages } }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await Promise.all(locales.map((l) => getLatestPosts(l, 1000)))).flat()
  const unique = [...new Map(posts.map((p) => [p.id, p])).values()]

  return [
    ...localized(""),
    ...localized("/blog"),
    { url: `${siteUrl}/ja/resume` },
    ...projectsData.flatMap((p) => localized(`/projects/${p.slug}`)),
    // 記事は本文の言語の URL だけを載せる（UI の言語違いは中身が同じ）。
    ...unique.map((p) => ({ url: `${siteUrl}/${p.lang}/blog/${p.id.replace(/-/g, "")}`, lastModified: p.publishedAt })),
  ]
}
