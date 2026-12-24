import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "Ansen Wang, full-stack and AI engineer"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** SNS やチャットに貼ったときの画像。既定の書体に CJK が無いので英語だけで組む。 */
export default async function Image() {
  const avatar = await readFile(join(process.cwd(), "public/profile-512x512.png"), "base64")
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          color: "#14181b",
          backgroundColor: "#f6f2f2",
          backgroundImage: "linear-gradient(120deg, #d9f3f2 0%, #f6f2f2 45%, #fdf0cf 100%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 104, letterSpacing: -3 }}>Ansen Wang</div>
          <div style={{ fontSize: 40, marginTop: 12, color: "#4a5157" }}>Full-stack / AI engineer</div>
          <div style={{ fontSize: 30, marginTop: 56, color: "#a8560c" }}>RAG and agents whose answers you can check</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${avatar}`} width={260} height={260} style={{ borderRadius: 260, border: "10px solid #fff" }} />
      </div>
    ),
    size,
  )
}
