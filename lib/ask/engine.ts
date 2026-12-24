/**
 * 「このサイトに聞く」の検索。ブラウザの中だけで動き、言語モデルは使わない。
 * AI の回答（/api/ask）を使えないときの受け皿でもある。
 *
 * 文章を作らず、サイトに書いてある文をそのまま引いて答える。だから
 * 書いていないことは答えられず、根拠が足りなければ「無い」と返す。
 */

export type AskKind = "project" | "experience" | "skill" | "contact" | "post"

export type AskDoc = {
  id: string
  kind: AskKind
  title: string
  /** 引用の候補。1 要素 = 1 文。 */
  sentences: string[]
  /** 本文には出さないが検索には効かせる語（タグや言い換え）。 */
  keywords?: string
  href: string
}

export type AskCitation = {
  doc: AskDoc
  sentence: string
  /** sentence の中で質問に当たった範囲 [開始, 終了)。 */
  marks: [number, number][]
}

export type AskResult = {
  /** 実際に検索に使った語。 */
  terms: string[]
  searched: number
  matched: number
  citations: AskCitation[]
}

/** 1 つの概念を 3 言語と言い換えで束ねる。どれか 1 語が質問にあれば全部で探す。 */
const CONCEPTS: string[][] = [
  ["rag", "retrieval", "検索拡張", "检索增强", "ナレッジ", "知识库", "knowledge"],
  ["agent", "agents", "エージェント", "智能体"],
  ["経験", "経歴", "職歴", "经验", "经历", "履历", "工作过", "experience", "career", "worked"],
  ["会社", "勤務", "公司", "任职", "company", "companies", "employer", "株式会社", "仕事", "工作", "job"],
  ["現在", "いま", "今の", "至今", "现在", "目前", "current", "currently", "present"],
  ["リード", "リーダー", "技术负责人", "负责人", "带团队", "lead", "leader", "leadership", "テックリード", "テクニカルリード", "チーム", "团队", "team"],
  ["連絡", "連絡先", "メール", "联系", "邮箱", "邮件", "contact", "email", "reach", "hire", "採用", "招聘"],
  ["資格", "認定", "认证", "证书", "资格", "certificate", "certification", "certified", "jdla", "e資格", "e资格"],
  ["日本語", "日语", "japanese", "jlpt", "n1"],
  ["学歴", "大学", "大学院", "学历", "学校", "专业", "education", "degree", "university", "school"],
  ["契約", "契約書", "合同", "contract", "contracts"],
  ["勤怠", "在席", "従業員", "员工", "考勤", "employee", "attendance"],
  ["erp", "kingdee", "金蝶", "受注", "订单"],
  ["会計", "会计", "accounting"],
  ["データベース", "数据库", "database", "databases", "postgres", "postgresql", "sql"],
  ["クラウド", "云", "cloud", "aws", "azure"],
  ["フロントエンド", "前端", "frontend", "front-end", "react", "next.js"],
  ["バックエンド", "后端", "backend", "back-end", "fastapi", "django", "node.js"],
  ["スキル", "技術スタック", "技术栈", "技能", "擅长", "得意", "skill", "skills", "stack", "technologies"],
  ["プロジェクト", "作品", "项目", "project", "projects", "portfolio"],
  ["数字", "数値", "数值", "number", "numbers"],
  ["幻覚", "ハルシネーション", "幻觉", "hallucination", "hallucinations", "正しい", "正确", "可靠", "核对", "照合", "checked"],
  ["引用", "出典", "出处", "citation", "citations", "cited", "source", "sources"],
  ["評価", "评测", "评估", "evaluation", "evaluate", "metrics", "accuracy", "精度", "准确率"],
  ["ローカル", "本地", "local", "on-premise", "自分のマシン", "自己的机器"],
  ["ブログ", "記事", "博客", "文章", "blog", "article", "articles"],
]

/**
 * どの文書にも出そうな語。単独で聞かれたら探すが、「RAG の開発経験」のように
 * 具体的な語と並んだときは、そちらに譲る。
 */
const WEAK = new Set(
  ("経験 经验 experience career worked 仕事 工作 job 開発 开发 build system systems システム 系统 使える 使え 話せ 话せ " +
    "话 相关 相關 避免 避ける run go model development チーム 团队 team 会社 公司 company プロジェクト 项目 project projects " +
    "スキル 技能 skill skills").split(" "),
)
const WEAK_WEIGHT = 0.2

const STOP = new Set(
  ("a an the is are was were be been do does did has have had he she his her him they their you your i me my we our " +
    "of in on at to for from with and or not how what which who when where why can could would should will about any " +
    "it its this that there tell show give please ansen wang use used using know known make made work led").split(" "),
)

/** CJK の問いかけの言い回し。先に落とさないと「どんな」「什么」が本文に当たる。 */
const FILLER =
  /(について|に関する|ですか|ますか|でしょうか|ください|教えて|どんな|どのような|どのように|どうやって|どう|何ですか|何を|何が|何の|なに|ありますか|ある|あります|いる|できる|できます|した|して|する|こと|もの|彼|あなた|アンシン|什么样的|什么|怎么样|怎么|怎样|如何|哪些|哪里|哪个|哪家|多少|有没有|是否|是不是|可以|能不能|能否|请问|介绍一下|介绍|告诉我|一下|做过|用过|会用|他的|你的|他|你|吗|呢|的|了|過|安森|汪|王)/g

const isCjk = (c: string) => /[\u3040-\u30ff\u3400-\u9fff々ー]/.test(c)

export function normalize(text: string): string {
  // 長さを変えない正規化だけを使う（marks の位置が原文とずれないように）。
  return text.toLowerCase().replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0).toLowerCase(),
  )
}

/** 質問を「どれかに当たればよい語の束」の並びにする。 */
function parseQuery(query: string): string[][] {
  let rest = normalize(query)
  const groups: string[][] = []

  for (const concept of CONCEPTS) {
    const hit = concept.filter((word) => includesWord(rest, word))
    if (hit.length === 0) continue
    // 質問に出た語を先頭に。画面の「使った語」にもそれを出す。
    groups.push([...hit, ...concept.filter((w) => !hit.includes(w))])
    for (const word of hit) rest = rest.split(word).join(" ")
  }

  rest = rest.replace(FILLER, " ")
  for (const token of rest.match(/[a-z0-9][a-z0-9+#.\-]*|[\u3040-\u30ff\u3400-\u9fff々ー]+/g) ?? []) {
    const word = token.replace(/[.\-]+$/, "")
    if (!isCjk(word[0])) {
      if (word.length > 1 && !STOP.has(word)) groups.push([word])
      continue
    }
    // 助詞だけの切れ端は捨てる。
    if (word.length < 2 || /^[\u3040-\u309f]{1,3}$/.test(word)) continue
    // ひらがなの助詞で区切り、残った語をそのまま探す。
    for (const part of word.split(/[はがをにでとへもの]/)) if (part.length >= 2) groups.push([part])
  }
  return groups
}

function wordPositions(text: string, word: string): number[] {
  const found: number[] = []
  const latin = !isCjk(word[0])
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + word.length)) {
    if (latin) {
      // "rag" が "storage" に当たらないように、英単語は境界で区切る。
      const before = text[at - 1] ?? " "
      const after = text[at + word.length] ?? " "
      if (/[a-z0-9]/.test(before) || /[a-z0-9]/.test(after)) continue
    }
    found.push(at)
  }
  return found
}

const includesWord = (text: string, word: string) => wordPositions(text, word).length > 0

/** 職歴を聞かれているとき、履歴の文書を前に出す。 */
const CAREER = new Set(["experience", "company"])
const CAREER_BOOST = 1.8

/** これ未満しか質問の語を拾えない文書は、根拠として出さない。 */
const MIN_COVERAGE = 0.5
const MAX_CITATIONS = 3

export function ask(query: string, docs: AskDoc[]): AskResult {
  const groups = parseQuery(query)
  const terms = groups.map((g) => g[0])
  const empty: AskResult = { terms, searched: docs.length, matched: 0, citations: [] }
  if (groups.length === 0) return empty

  const fields = docs.map((doc) => ({
    doc,
    title: normalize(doc.title),
    body: normalize(doc.sentences.join("\n")),
    keywords: normalize(doc.keywords ?? ""),
  }))

  // 多くの文書に出る語ほど軽くする（BM25 の IDF）。
  const weights = groups.map((group) => {
    const df = fields.filter((f) =>
      group.some((w) => includesWord(f.title, w) || includesWord(f.body, w) || includesWord(f.keywords, w)),
    ).length
    // サイトのどこにも無い語は「答えられない」側へ強く効かせる。
    const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
    return WEAK.has(group[0]) ? idf * WEAK_WEIGHT : idf
  })
  const asksCareer = groups.some((group) => group.some((word) => CAREER.has(word)))
  const totalIdf = weights.reduce((sum, w) => sum + w, 0)

  const scored = fields
    .map((f) => {
      let score = 0
      let covered = 0
      groups.forEach((group, i) => {
        // 質問に書かれた語そのものを、言い換えより重く見る。
        let best = 0
        for (const word of group) {
          const factor = word === group[0] ? 1 : 0.7
          const hits = wordPositions(f.body, word).length
          const value =
            (includesWord(f.title, word) ? 1.6 : 0) +
            (hits > 0 ? (hits * 2.2) / (hits + 1.2) : 0) +
            (includesWord(f.keywords, word) ? 1.1 : 0)
          best = Math.max(best, value * factor)
        }
        if (best > 0) covered += weights[i]
        score += best * weights[i]
      })
      if (asksCareer && f.doc.kind === "experience") score *= CAREER_BOOST
      return { ...f, score, coverage: totalIdf > 0 ? covered / totalIdf : 0 }
    })
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score * b.coverage - a.score * a.coverage)

  const top = scored[0]
  const citations = scored
    .filter((f) => f.coverage >= MIN_COVERAGE && f.score * f.coverage >= top.score * top.coverage * 0.35)
    .slice(0, MAX_CITATIONS)
    .map(({ doc }) => cite(doc, groups))

  return { ...empty, matched: scored.length, citations }
}

/** 文書の中から、質問の語をいちばん多く含む文を選ぶ。 */
function cite(doc: AskDoc, groups: string[][]): AskCitation {
  let best = { sentence: doc.sentences[0], value: -1 }
  for (const sentence of doc.sentences) {
    const text = normalize(sentence)
    const value = groups.reduce((sum, group) => {
      const index = group.findIndex((word) => includesWord(text, word))
      return index === -1 ? sum : sum + (index === 0 ? 1 : 0.7)
    }, 0)
    if (value > best.value) best = { sentence, value }
  }
  const text = normalize(best.sentence)
  const marks = groups
    .flat()
    .flatMap((word) => wordPositions(text, word).map((at): [number, number] => [at, at + word.length]))
    .sort((a, b) => a[0] - b[0] || b[1] - a[1])
    .reduce<[number, number][]>((merged, [start, end]) => {
      const last = merged[merged.length - 1]
      if (last && start <= last[1]) last[1] = Math.max(last[1], end)
      else merged.push([start, end])
      return merged
    }, [])
  return { doc, sentence: best.sentence, marks }
}

/** 文に割る。日中は句点、英文は「. 」の後ろが大文字のときだけ（Next.js などで切らない）。 */
export function toSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？])|(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean)
}
