import { locales } from "@/i18n/routing"

/** 共有カードや sitemap で使う絶対 URL の基点。 */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/** 3 言語版が互いの翻訳であることを検索エンジンに伝える。path は "/blog" のような言語より後ろ。 */
export function localizedAlternates(locale: string, path = "") {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
      "x-default": `/en${path}`,
    },
  }
}

export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Ansen Wang - Full Stack Developer",
  description: "Personal website of Ansen Wang",
  links: {
    // 職務経歴書。自己紹介カードのアイコンから開く。
    resume: "/ja/resume" as string | undefined,
    github: "https://github.com/was865",
    email: "mailto:wangansen865@gmail.com",
    // 取得した資格の検証ページ。About のバッジとヒーローの両方から参照する。
    openBadge:
      "https://www.openbadge-global.com/api/v1.0/openBadge/v2/Wallet/Public/GetAssertionShare/SU02RC9nakE3Y3dNeWVOMTMxUEhnZz09",
  },
};

