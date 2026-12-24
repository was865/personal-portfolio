import "server-only"

import { unstable_cache } from "next/cache"
import { getPublishedPosts, type Post } from "./posts"

/** Webhook（/api/revalidate）から捨てるための印。 */
export const POSTS_TAG = "posts"

// トップページはリクエストごとに描くので、Notion への問い合わせは別にキャッシュする。
const cachedPosts = unstable_cache(getPublishedPosts, ["published-posts"], {
  revalidate: 300,
  tags: [POSTS_TAG],
})

/**
 * 見ている言語の新しい記事。その言語の記事が無ければ全言語から出す。
 * 飾りの欄なので、Notion が落ちていてもページは出す（空を返す）。
 */
export async function getLatestPosts(locale: string, limit: number): Promise<Post[]> {
  try {
    const posts = await cachedPosts()
    const own = posts.filter((p) => p.lang === locale)
    return (own.length > 0 ? own : posts).slice(0, limit)
  } catch (error) {
    console.error("[latest-posts]", error instanceof Error ? error.message : error)
    return []
  }
}
