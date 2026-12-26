import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import BackLink from "@/components/BackLink"
import PrintButton from "@/components/PrintButton"
import { siteConfig, siteUrl } from "@/config/site"
import { experiencesDataJa, projectsData, skillGroups, skillsDataWithIcons } from "@/lib/data"
import messages from "@/messages/ja.json"

/**
 * 職務経歴書。日本の採用で使う書類なので日本語だけ。
 * 内容はトップページと同じデータから組み、印刷（PDF 保存）すると A4 に収まる。
 */
export function generateStaticParams() {
  return [{ locale: "ja" }]
}

export const metadata: Metadata = {
  title: "職務経歴書 — オウ アンシン",
  description: "フルスタックエンジニア / AIエンジニア、オウ アンシンの職務経歴書。",
  alternates: { canonical: "/ja/resume" },
}

const email = siteConfig.links.email.replace("mailto:", "")
const isSchool = (title: string) => /大学/.test(title)
const work = experiencesDataJa.filter((e) => !isSchool(e.title))
const schools = experiencesDataJa.filter((e) => isSchool(e.title))
const skillName = new Map(skillsDataWithIcons.map((s) => [s.id, s.name]))

const h2 = "break-after-avoid mt-10 border-b border-gray-900 pb-1 text-lg font-bold print:mt-4 print:text-[12pt] dark:border-white/70 print:border-black"
const row = "grid gap-x-6 gap-y-0.5 sm:grid-cols-[11rem_1fr] print:grid-cols-[11rem_1fr]"
const muted = "text-gray-600 dark:text-white/60 print:text-gray-700"

export default async function ResumePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (locale !== "ja") notFound()
  setRequestLocale(locale)

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-8 text-[0.95rem] leading-relaxed sm:px-6 print:max-w-none print:p-0 print:text-[9pt] print:leading-[1.5]">
      <div className="mb-8 flex items-center justify-between print:hidden">
        <BackLink href="/ja">ホームへ</BackLink>
        <PrintButton>印刷・PDFで保存</PrintButton>
      </div>

      <header>
        <h1 className="text-2xl font-bold print:text-[18pt]">職務経歴書</h1>
        <p className="mt-4 text-lg font-bold print:mt-2 print:text-[12pt]">
          {messages.IntroSection.name}
          <span className={`ml-3 text-sm print:text-[8.5pt] font-normal ${muted}`}>{messages.IntroSection.name_sub}</span>
        </p>
        <p>{messages.IntroSection.role}</p>
        <p className={`mt-1 break-all text-sm print:text-[8.5pt] ${muted}`}>
          <a href={siteConfig.links.email}>{email}</a>
          {" ／ "}
          <a href={siteConfig.links.github}>{siteConfig.links.github.replace("https://", "")}</a>
          {" ／ "}
          <a href={`${siteUrl}/ja`}>{siteUrl.replace(/^https?:\/\//, "")}</a>
        </p>
      </header>

      <h2 className={h2}>職務要約</h2>
      <p className="mt-3">
        2020年から、工場向け業務管理、大手商社向けの連結会計、ガス・電気の契約者向けポータルなど、業務システムのWeb開発に携わってきました。設計から開発、テスト、本番運用までを経験し、インドのオフショアチームのテックリードも担当しました。現在は、大手企業の基幹システムのモダナイゼーションをテクニカルリードとして進めています。あわせて、社内文書を出典付きで検索するRAGや、ERPを操作するAIエージェントを開発しています。
      </p>

      <h2 className={h2}>職務経歴</h2>
      {work.map((e) => (
        <section key={e.title} className="mt-5 break-inside-avoid print:mt-3">
          <div className={row}>
            <p className={`text-sm print:text-[8.5pt] tabular-nums whitespace-nowrap ${muted}`}>{e.date}</p>
            <div>
              <h3 className="font-bold">{e.title}</h3>
              <p className={`text-sm print:text-[8.5pt] ${muted}`}>{e.location}</p>
              <p className="mt-1.5">{e.description}</p>
              {e.points && (
                <ul className="mt-1.5 list-disc pl-5">
                  {e.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {e.stack && <p className={`mt-1.5 text-sm print:text-[8.5pt] ${muted}`}>使用技術：{e.stack}</p>}
            </div>
          </div>
        </section>
      ))}

      <h2 className={h2}>開発事例</h2>
      {projectsData.map((p) => (
        <section key={p.slug} className="mt-4 break-inside-avoid print:mt-2.5">
          <h3 className="font-bold">
            <a href={`/ja/projects/${p.slug}`} className="underline-offset-4 hover:underline">
              {p.title_ja}
            </a>
          </h3>
          <p>{p.desc_ja}</p>
          <p className={`text-sm print:text-[8.5pt] ${muted}`}>使用技術：{p.tags.join(" / ")}</p>
        </section>
      ))}

      <h2 className={h2}>技術</h2>
      <dl className="mt-3 space-y-1.5">
        {skillGroups.map((group) => (
          <div key={group.key} className={row}>
            <dt className={`text-sm print:text-[8.5pt] ${muted}`}>{messages.SkillsSection[group.key]}</dt>
            <dd>{group.ids.flatMap((id) => skillName.get(id) ?? []).join(" / ")}</dd>
          </div>
        ))}
      </dl>

      <div className="break-inside-avoid">
        <h2 className={h2}>資格</h2>
        <ul className="mt-3 list-disc pl-5">
          <li>JDLA Deep Learning for ENGINEER（E資格、2022年3月14日取得）</li>
          <li>日本語能力試験 N1</li>
          <li>国家公共栄養師 三級（中国）</li>
        </ul>
      </div>

      <div className="break-inside-avoid">
        <h2 className={h2}>学歴</h2>
        <div className="mt-3 space-y-3">
          {schools.map((e) => (
            <div key={e.title} className={row}>
              <p className={`text-sm print:text-[8.5pt] tabular-nums whitespace-nowrap ${muted}`}>{e.date}</p>
              <p>
                <span className="font-bold">{e.title}</span> {e.location}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
