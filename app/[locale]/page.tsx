import Intro from "@/components/Intro"
import SectionDivider from "@/components/SectionDivider"
import Projects from "@/components/Projects"
import Skills from "@/components/Skills"
import Experience from "@/components/Experience"
import type { Metadata } from "next"
import { connection } from "next/server"
import { locales } from "@/i18n/routing"
import { getRandomPhotos } from "@/lib/utils-server"
import Header from "@/components/Header"
import AboutArea from "@/components/AboutArea"
import { siteConfig } from "@/config/site"

// 3 言語が互いの翻訳版であることを検索エンジンに伝える。
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/en" },
    },
  }
}

export default async function Home() {
  // 写真はリクエストごとに選び直す。静的に焼かれると毎回同じ並びになる。
  await connection()
  // public/images/photosディレクトリからランダムに10枚の写真を取得
  const photos = getRandomPhotos(10)

  // AboutAreaコンポーネントに必要なprops
  const aboutAreaProps = {
    photos: photos,
    avatarUrl: "/images/avatar.jpg",
    dogUrl: "/images/dog.jpg",
    actionImageUrl: "/images/action.jpg",
    resumeUrl: siteConfig.links.resume,
    webagentUrl: "/images/webagent.jpg",
    chatbotUrl: "/images/chatbot.jpg",
    paperUrl: "/images/paper.jpg",
    openBadgeUrl: siteConfig.links.openBadge,
  }

  return (
    <>
      <Header />
      <main className="flex flex-col items-center justify-center overflow-x-hidden">
        <Intro />
        <SectionDivider />
        {/* <About /> */}
        <AboutArea {...aboutAreaProps} />
        <Projects />
        <Skills />
        <Experience />
        {/* <Contact /> */}
      </main>
    </>
  )
}
