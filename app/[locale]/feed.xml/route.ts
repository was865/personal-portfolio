import { siteUrl } from "@/config/site"
import { getLatestPosts } from "@/lib/notion/latest"

export const revalidate = 3600

const TITLE = { en: "Ansen Wang's blog", ja: "オウ アンシンのブログ", zh: "汪安森的博客" }

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }
/** XML 1.0 で使えない制御文字が 1 つでもあると、フィード全体が読めなくなる。 */
const escape = (s: string) =>
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"]/g, (c) => ENTITIES[c])

/** その言語の記事だけの RSS。 */
export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale
  if (!(locale in TITLE)) return new Response("Not found", { status: 404 })
  const lang = locale as keyof typeof TITLE

  // getLatestPosts は、その言語の記事が無いとほかの言語を返す。
  const posts = (await getLatestPosts(lang, 30)).filter((p) => p.lang === lang)
  const items = posts.map((p) => {
    const url = `${siteUrl}/${lang}/blog/${p.id.replace(/-/g, "")}`
    return `<item><title>${escape(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${escape(p.summary)}</description></item>`
  })
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${TITLE[lang]}</title><link>${siteUrl}/${lang}/blog</link><description>${TITLE[lang]}</description><language>${lang}</language><atom:link href="${siteUrl}/${lang}/feed.xml" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
