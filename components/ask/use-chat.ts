"use client"

import { useSyncExternalStore } from "react"
import { MAX_HISTORY, MAX_HISTORY_TEXT, type ChatEvent, type ChatMessage, type ChatSource } from "@/lib/ask/chat"

export type Turn = {
  id: number
  question: string
  /** 回答の断片と、それを支える出典の番号。 */
  segments: { text: string; refs: number[] }[]
  sources: ChatSource[]
  status: "streaming" | "done" | "cut" | "refused" | "limited" | "error"
}

// 出典へ飛ぶとダイアログは閉じる。開き直したときに続きから話せるよう、外に置く。
const NONE: Turn[] = []
let turns = NONE
let controller: AbortController | null = null
let nextId = 0
const listeners = new Set<() => void>()

function setTurns(next: Turn[]) {
  turns = next
  listeners.forEach((listener) => listener())
}

const update = (id: number, change: (turn: Turn) => Turn) =>
  setTurns(turns.map((turn) => (turn.id === id ? change(turn) : turn)))

function applyEvent(turn: Turn, event: ChatEvent): Turn {
  switch (event.type) {
    case "block":
      return { ...turn, segments: [...turn.segments, { text: "", refs: [] }] }
    case "text": {
      const last = turn.segments.at(-1) ?? { text: "", refs: [] }
      return { ...turn, segments: [...turn.segments.slice(0, -1), { ...last, text: last.text + event.text }] }
    }
    case "source": {
      const { source } = event
      const known = turn.sources.findIndex((s) => s.id === source.id && s.sentence === source.sentence)
      const ref = known === -1 ? turn.sources.length : known
      const last = turn.segments.at(-1) ?? { text: "", refs: [] }
      if (last.refs.includes(ref)) return turn
      return {
        ...turn,
        sources: known === -1 ? [...turn.sources, source] : turn.sources,
        segments: [...turn.segments.slice(0, -1), { ...last, refs: [...last.refs, ref] }],
      }
    }
    case "done":
      return { ...turn, status: event.reason === "end" ? "done" : event.reason }
    case "error":
      return { ...turn, status: "error" }
  }
}

function history(): ChatMessage[] {
  return turns
    .filter((turn) => turn.status === "done" && turn.segments.some((s) => s.text.trim()))
    .slice(-MAX_HISTORY / 2)
    .flatMap((turn) => [
      { role: "user" as const, text: turn.question },
      { role: "assistant" as const, text: turn.segments.map((s) => s.text).join("").slice(0, MAX_HISTORY_TEXT) },
    ])
}

async function send(locale: string, question: string) {
  if (turns.at(-1)?.status === "streaming") return
  const messages = [...history(), { role: "user" as const, text: question }]
  const id = nextId++
  const { signal } = (controller = new AbortController())
  setTurns([...turns, { id, question, segments: [], sources: [], status: "streaming" }])

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale, messages }),
      signal,
    })
    if (response.status === 429) {
      update(id, (turn) => ({ ...turn, status: "limited" }))
      return
    }
    if (!response.ok || !response.body) throw new Error(String(response.status))

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
    let buffer = ""
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = (buffer + value).split("\n")
      buffer = lines.pop() ?? ""
      for (const line of lines) {
        const event = JSON.parse(line) as ChatEvent
        update(id, (turn) => applyEvent(turn, event))
      }
    }
    // 終わりの印が来ないまま切れた。
    update(id, (turn) => (turn.status === "streaming" ? { ...turn, status: "error" } : turn))
  } catch {
    if (!signal.aborted) update(id, (turn) => ({ ...turn, status: "error" }))
  }
}

export function clearChat() {
  controller?.abort()
  setTurns(NONE)
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useChat(locale: string) {
  const current = useSyncExternalStore(subscribe, () => turns, () => NONE)
  return {
    turns: current,
    busy: current.at(-1)?.status === "streaming",
    send: (question: string) => void send(locale, question),
  }
}
