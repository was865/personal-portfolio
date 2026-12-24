import "server-only"

const LIMITS = [
  { window: 60_000, max: 6 },
  { window: 24 * 60 * 60_000, max: 60 },
]
const DAY = LIMITS[1].window
const MAX_KEYS = 5000

const hits = new Map<string, number[]>()

/**
 * 同じ相手からの連打を止める。数えるのはこのインスタンスのメモリの中だけなので、
 * 費用の最終的な歯止めは API 側の利用上限に任せる。
 */
export function allowRequest(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((at) => now - at < DAY)
  if (LIMITS.some(({ window, max }) => recent.filter((at) => now - at < window).length >= max)) return false
  // 入れ直して、しばらく来ていない相手から先に捨てる。
  hits.delete(key)
  hits.set(key, [...recent, now])
  if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value!)
  return true
}
