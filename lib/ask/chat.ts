/** AI の回答まわりで、サーバーと画面が共有する型と上限。 */
import type { AskKind } from "./engine"

export const MAX_QUESTION = 300
/** 送る履歴（質問と回答）の件数。長い会話で費用が膨らまないようにする。 */
export const MAX_HISTORY = 6
export const MAX_HISTORY_TEXT = 3000

export type ChatMessage = { role: "user" | "assistant"; text: string }

export type ChatSource = { id: string; kind: AskKind; title: string; sentence: string; href: string }

/** /api/ask が 1 行ずつ返す JSON。 */
export type ChatEvent =
  /** 新しい断片の始まり。続く text と source はこの断片のもの（届く順は決まっていない）。 */
  | { type: "block" }
  | { type: "text"; text: string }
  | { type: "source"; source: ChatSource }
  | { type: "done"; reason: "end" | "cut" | "refused" }
  | { type: "error" }
