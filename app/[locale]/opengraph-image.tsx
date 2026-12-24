import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "Ansen Wang, full-stack and AI engineer"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const asset = (path: string) => join(process.cwd(), path)

const EN = { name: "Ansen Wang", role: "Full-stack / AI engineer", line: "RAG and agents whose answers you can check" }
/** assets/og の書体はこの文字だけに絞ってある。文言を変えたら作り直す（同じ場所の README）。 */
const JA = { name: "オウ アンシン", role: "フルスタック / AIエンジニア", line: "答えを確かめられるRAGとAIエージェントを開発" }

/** SNS やチャットに貼ったときの画像。既定の書体に CJK は無く、中国語版は英語で出す。 */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const ja = (await params).locale === "ja"
  const text = ja ? JA : EN
  const avatar = await readFile(asset("public/profile-512x512.png"), "base64")
  const fonts = ja
    ? await Promise.all(
        ["assets/og/noto-sans-jp-latin.woff", "assets/og/noto-sans-jp-japanese.woff"].map(async (path, i) => ({
          name: `Noto ${i}`,
          data: await readFile(asset(path)),
          weight: 700 as const,
        })),
      )
    : undefined
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          ...(ja ? { fontFamily: "'Noto 0', 'Noto 1'" } : {}),
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          color: "#14181b",
          backgroundColor: "#f6f2f2",
          backgroundImage: "linear-gradient(120deg, #d9f3f2 0%, #f6f2f2 45%, #fdf0cf 100%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: ja ? 92 : 104, letterSpacing: ja ? 0 : -3 }}>{text.name}</div>
          <div style={{ fontSize: 40, marginTop: 12, color: "#4a5157" }}>{text.role}</div>
          <div style={{ fontSize: 30, marginTop: 56, color: "#a8560c" }}>{text.line}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${avatar}`} width={260} height={260} style={{ borderRadius: 260, border: "10px solid #fff" }} />
      </div>
    ),
    { ...size, fonts },
  )
}
