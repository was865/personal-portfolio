"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { motion } from "motion/react"
import { HiArrowRight, HiX } from "react-icons/hi"
import { siteConfig } from "@/config/site"
import { ask, type AskCitation, type AskDoc, type AskResult } from "@/lib/ask/engine"
import { MAX_QUESTION } from "@/lib/ask/chat"
import { highlightWhenReady } from "@/lib/ask/highlight"
import { cn } from "@/lib/utils"
import { clearChat, useChat, type Turn } from "./use-chat"

/** 言語ごとの索引。開き直したときに取り直さない。 */
const cache = new Map<string, AskDoc[]>()

const SUGGESTIONS = ["s1", "s2", "s3", "s4"] as const
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a]"

export default function AskDialog({ ai, onClose }: { ai: boolean; onClose: () => void }) {
  const t = useTranslations("Ask")
  const locale = useLocale()
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [docs, setDocs] = useState<AskDoc[] | null>(() => cache.get(locale) ?? null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState("")
  const [asked, setAsked] = useState("")
  const { turns, send, busy } = useChat(locale)

  const load = useCallback(() => {
    fetch(`/api/ask-index/${locale}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: AskDoc[]) => {
        cache.set(locale, data)
        setDocs(data)
      })
      .catch(() => setFailed(true))
  }, [locale])

  useEffect(() => {
    if (!cache.has(locale)) load()
  }, [locale, load])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    inputRef.current?.focus()
    // 後ろのページが一緒に動かないようにする。
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = overflow
    }
  }, [])

  const submit = (text: string) => {
    const question = text.trim()
    if (!question || busy) return
    if (ai) {
      setQuery("")
      send(question)
      return
    }
    setQuery(text)
    setAsked(question)
  }

  const jump = (href: string, sentence: string) => {
    onClose()
    if (/^https?:/.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer")
      return
    }
    router.push(href)
    highlightWhenReady(sentence)
  }

  const started = ai ? turns.length > 0 : asked !== ""
  const result = asked && docs ? ask(asked, docs) : null

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("title")}
      onClose={onClose}
      // 余白（::backdrop）を押したら閉じる。中身は内側の div が受ける。
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        "m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-gray-950 dark:text-gray-50",
        "sm:mx-auto sm:mt-[10vh] sm:h-auto sm:max-h-[80vh] sm:max-w-[min(42rem,calc(100vw-2*max(var(--safe-left),var(--safe-right))-2rem))] sm:rounded-3xl",
        "backdrop:bg-black/45 backdrop:backdrop-blur-sm",
      )}
    >
      <div className="flex h-full flex-col bg-[#fbf9f8] pl-[var(--safe-left)] pr-[var(--safe-right)] pt-[var(--safe-top)] sm:px-0 sm:max-h-[80vh] sm:rounded-3xl sm:border sm:border-black/10 dark:bg-[#12171a] sm:dark:border-white/10">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(query)
          }}
          className="flex items-center gap-2 border-b border-black/10 p-3 sm:p-4 dark:border-white/10"
        >
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t("input")}
            placeholder={t(ai && started ? "follow_up" : "placeholder")}
            enterKeyHint={ai ? "send" : "search"}
            autoComplete="off"
            maxLength={MAX_QUESTION}
            // 16px 未満だと iOS が入力時に画面を拡大する。
            className="h-11 min-w-0 flex-1 bg-transparent px-2 text-lg outline-hidden placeholder:text-gray-500 dark:placeholder:text-white/45"
          />
          <button
            type="submit"
            disabled={!query.trim() || busy}
            className={cn(
              "h-11 shrink-0 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white transition disabled:opacity-35 dark:bg-white dark:text-gray-900",
              focusRing,
            )}
          >
            {t(ai ? "submit_ai" : "submit")}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-black/5 dark:text-white/65 dark:hover:bg-white/10",
              focusRing,
            )}
          >
            <HiX aria-hidden className="h-5 w-5" />
          </button>
        </form>

        <div
          className="flex-1 overflow-y-auto overscroll-contain p-5 pb-[calc(var(--safe-bottom)+1.5rem)] sm:p-7"
          aria-live="polite"
          aria-busy={busy}
        >
          {!started && (
            <>
              <p className="max-w-prose text-sm leading-relaxed text-gray-600 dark:text-white/60">{t(ai ? "intro_ai" : "intro")}</p>
              <p className="mt-7 text-xs text-gray-500 dark:text-white/50">{t("try")}</p>
              <ul className="mt-2">
                {SUGGESTIONS.map((key) => (
                  <li key={key} className="border-b border-black/5 last:border-0 dark:border-white/5">
                    <button
                      type="button"
                      onClick={() => submit(t(key))}
                      className={cn(
                        "group flex min-h-12 w-full items-center justify-between gap-3 text-left transition hover:text-[#b85c0a] dark:hover:text-[#f0a352]",
                        focusRing,
                      )}
                    >
                      {t(key)}
                      <HiArrowRight
                        aria-hidden
                        className="h-4 w-4 shrink-0 opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {asked && !docs && !failed && (
            <p className="text-sm text-gray-600 dark:text-white/60">{t("loading")}</p>
          )}
          {asked && !docs && failed && (
            <div className="text-sm">
              <p>{t("failed")}</p>
              <button
                type="button"
                onClick={() => {
                  setFailed(false)
                  load()
                }}
                className={cn("mt-3 h-11 rounded-full border border-black/15 px-5 dark:border-white/20", focusRing)}
              >
                {t("retry")}
              </button>
            </div>
          )}

          {/* 質問が変わるたびに作り直して、手順を頭から見せる。 */}
          {result && <Answer key={asked} result={result} onJump={jump} />}

          {/* 新しい質問を上に置く。スマホでキーボードが出ても、入力欄と答えが並んで見える。 */}
          {ai && started && (
            <>
              <ol className="space-y-9">
                {turns.toReversed().map((turn) => (
                  <li key={turn.id}>
                    <ChatTurn turn={turn} docs={docs} onJump={jump} />
                  </li>
                ))}
              </ol>
              <div className="mt-9 flex flex-wrap items-center justify-between gap-x-4 border-t border-black/10 pt-3 text-xs text-gray-600 dark:border-white/10 dark:text-white/55">
                <p>{t("disclaimer")}</p>
                <button
                  type="button"
                  onClick={() => {
                    clearChat()
                    inputRef.current?.focus()
                  }}
                  className={cn("h-11 underline underline-offset-4", focusRing)}
                >
                  {t("clear")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}

type Jump = (href: string, sentence: string) => void

function ChatTurn({ turn, docs, onJump }: { turn: Turn; docs: AskDoc[] | null; onJump: Jump }) {
  const t = useTranslations("Ask")
  const { question, segments, sources, status } = turn
  const pending = status === "streaming" && !segments.some((s) => s.text)
  const failed = status === "error" || status === "limited"

  return (
    <>
      <h3 className="text-sm font-semibold text-gray-600 dark:text-white/60">{question}</h3>

      {pending && (
        <p className="mt-3 flex items-center gap-2 text-sm text-gray-600 dark:text-white/60">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#e9882a] motion-safe:animate-pulse" />
          {t("thinking")}
        </p>
      )}

      {!pending && segments.length > 0 && (
        <p className="mt-3 leading-relaxed whitespace-pre-wrap">
          {segments.map((segment, i) => (
            <span key={i}>
              {segment.text}
              {segment.refs.map((ref) => (
                <button
                  key={ref}
                  type="button"
                  onClick={() => onJump(sources[ref].href, sources[ref].sentence)}
                  aria-label={`${t("jump", { n: ref + 1 })}: ${sources[ref].sentence}`}
                  title={sources[ref].sentence}
                  className={cn(
                    "px-0.5 align-super text-xs font-semibold text-[#b85c0a] hover:underline dark:text-[#f0a352]",
                    focusRing,
                  )}
                >
                  [{ref + 1}]
                </button>
              ))}
            </span>
          ))}
        </p>
      )}

      {status === "cut" && <p className="mt-2 text-xs text-gray-600 dark:text-white/55">{t("cut")}</p>}

      {sources.length > 0 && (
        <ol className="mt-4 border-l-2 border-[#e9882a]/50 pl-3">
          {sources.map((source, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onJump(source.href, source.sentence)}
                className={cn("group flex min-h-11 w-full items-center gap-2 text-left text-xs", focusRing)}
              >
                <span className="shrink-0 font-semibold text-[#b85c0a] dark:text-[#f0a352]">[{i + 1}]</span>
                <span className="min-w-0 flex-1 text-gray-600 dark:text-white/60">
                  <span className="block truncate text-gray-900 dark:text-white/90">{source.title}</span>
                  <span className="block truncate">{source.sentence}</span>
                </span>
                <HiArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-1" />
              </button>
            </li>
          ))}
        </ol>
      )}

      {/* 出典の無い答えは、そうと分かるようにする。 */}
      {(status === "done" || status === "refused") && sources.length === 0 && (
        <div className="mt-3 text-sm text-gray-600 dark:text-white/60">
          <p>{t(status === "refused" ? "refused" : "no_source")}</p>
          <EmailLink />
        </div>
      )}

      {/* AI が使えないときも、原文の引用で答える。 */}
      {failed && (
        <div className="mt-3">
          <p className="mb-4 text-sm text-gray-600 dark:text-white/60">
            {t(status === "limited" ? "limited" : "ai_failed")}
          </p>
          {docs && <Answer result={ask(question, docs)} onJump={onJump} />}
        </div>
      )}
    </>
  )
}

function EmailLink() {
  const t = useTranslations("Ask")
  return (
    <a
      href={siteConfig.links.email}
      className={cn(
        "mt-4 inline-flex h-11 items-center rounded-full border border-black/15 px-5 text-sm transition hover:border-[#e9882a] dark:border-white/20",
        focusRing,
      )}
    >
      {t("email")}
    </a>
  )
}

function Answer({ result, onJump }: { result: AskResult; onJump: Jump }) {
  const t = useTranslations("Ask")
  const { terms, searched, matched, citations } = result

  const steps = [
    ...(terms.length > 0 ? [`${t("step_understand")}: ${terms.join(" / ")}`] : []),
    t("step_search", { searched, matched }),
    t("step_check", { kept: citations.length }),
  ]

  return (
    <>
      {/* 実際に行った処理と件数をそのまま出す。演出のための待ち時間は入れない。 */}
      <ol
        className={cn(
          "label-mono",
          "space-y-1 border-l-2 border-[#e9882a]/50 pl-3 text-xs leading-relaxed text-gray-600 dark:text-white/55",
        )}
      >
        {steps.map((step, i) => (
          <motion.li key={step} initial={{ x: -8 }} animate={{ x: 0 }} transition={{ delay: i * 0.08 }}>
            {step}
          </motion.li>
        ))}
      </ol>

      {citations.length === 0 ? (
        <div className="mt-6">
          <p className="text-lg font-medium">{t("none")}</p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-white/60">{t("none_hint")}</p>
          <EmailLink />
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-gray-600 dark:text-white/60">{t("found")}</p>
          <ol className="mt-1">
            {citations.map((citation, i) => (
              <motion.li
                key={citation.doc.id}
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.12 + i * 0.07 }}
                className="border-b border-black/10 last:border-0 dark:border-white/10"
              >
                <button
                  type="button"
                  onClick={() => onJump(citation.doc.href, citation.sentence)}
                  aria-label={`${t("jump", { n: i + 1 })}: ${citation.sentence}`}
                  className={cn("group block w-full py-4 text-left", focusRing)}
                >
                  <span className="block leading-relaxed">
                    <Marked citation={citation} />
                    <sup className="ml-1 font-semibold text-[#b85c0a] dark:text-[#f0a352]">[{i + 1}]</sup>
                  </span>
                  <span className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-white/55">
                    <span className="shrink-0">{t(`kind_${citation.doc.kind}`)}</span>
                    <span aria-hidden>/</span>
                    <span className="truncate transition group-hover:text-[#b85c0a] dark:group-hover:text-[#f0a352]">
                      {citation.doc.title}
                    </span>
                    <HiArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-1" />
                  </span>
                </button>
              </motion.li>
            ))}
          </ol>
        </>
      )}
    </>
  )
}

function Marked({ citation: { sentence, marks } }: { citation: AskCitation }) {
  const parts: React.ReactNode[] = []
  let at = 0
  for (const [start, end] of marks) {
    parts.push(sentence.slice(at, start))
    parts.push(
      <mark key={start} className="rounded-sm bg-[#ffe1bf] px-0.5 text-inherit dark:bg-[#e9882a]/35">
        {sentence.slice(start, end)}
      </mark>,
    )
    at = end
  }
  parts.push(sentence.slice(at))
  return <>{parts}</>
}
