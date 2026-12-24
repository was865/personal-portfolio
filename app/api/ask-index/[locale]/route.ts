import { locales } from "@/i18n/routing"
import { buildAskDocuments } from "@/lib/ask/documents"

// 静的に作って CDN から配る。新しい記事は 10 分以内に入る。
export const dynamic = "force-static"
export const revalidate = 600

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (locale !== "en" && locale !== "ja" && locale !== "zh") {
    return new Response("Not found", { status: 404 })
  }
  return Response.json(await buildAskDocuments(locale))
}
