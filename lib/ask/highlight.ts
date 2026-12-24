const NAME = "ask-citation"

/** 画面上の文字をつなげて sentence を探し、その範囲を返す。要素をまたいでもよい。 */
function findRange(root: Node, sentence: string): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: { node: Text; start: number }[] = []
  let text = ""
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    // 幅によって隠している文字（スマホ用・PC 用の重複など）は飛ばす。
    if (!n.parentElement?.offsetParent) continue
    nodes.push({ node: n, start: text.length })
    text += n.data
  }
  const at = text.indexOf(sentence)
  if (at === -1) return null

  const locate = (index: number) => {
    let hit = nodes[0]
    for (const n of nodes) {
      if (n.start > index) break
      hit = n
    }
    return hit
  }
  const first = locate(at)
  const last = locate(at + sentence.length - 1)
  const range = document.createRange()
  range.setStart(first.node, at - first.start)
  range.setEnd(last.node, at + sentence.length - last.start)
  return range
}

let cancelPrevious: (() => void) | null = null

/**
 * 移動先のページに sentence が現れるのを待ち、そこまで動いて印を付ける。
 * 見つからなければ何もしない（ページには着いているので、読むのに困らない）。
 */
export function highlightWhenReady(sentence: string) {
  cancelPrevious?.()
  const started = Date.now()
  let timer: ReturnType<typeof setTimeout>
  const clear = () => CSS.highlights?.delete(NAME)
  cancelPrevious = () => {
    clearTimeout(timer)
    clear()
  }

  const attempt = () => {
    const root = document.querySelector("main")
    const range = root && findRange(root, sentence)
    if (!range) {
      if (Date.now() - started < 6000) timer = setTimeout(attempt, 150)
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const box = range.getBoundingClientRect()
    const top = window.scrollY + box.top - Math.max((window.innerHeight - box.height) / 2, 96)
    window.scrollTo({ top, behavior: reduce ? "instant" : "smooth" })
    // Custom Highlight API が無いブラウザでは、移動だけする。
    if (typeof Highlight === "undefined" || !CSS.highlights) return
    CSS.highlights.set(NAME, new Highlight(range))
    timer = setTimeout(clear, 9000)
  }
  // ルート遷移と、#ハッシュへの移動が始まってから探す。
  timer = setTimeout(attempt, 350)
}
