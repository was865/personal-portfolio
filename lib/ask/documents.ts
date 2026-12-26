import "server-only"

import {
  experiencesData,
  experiencesDataJa,
  experiencesDataZn,
  type ExperienceItem,
  projectsData,
  skillGroups,
  skillsDataWithIcons,
} from "@/lib/data"
import { siteConfig } from "@/config/site"
import { getLatestPosts } from "@/lib/notion/latest"
import { toSentences, type AskDoc } from "./engine"

type Locale = "en" | "ja" | "zh"

/** サイトに載っている内容だけから、質問に答えるための文書を作る。 */
export async function buildAskDocuments(locale: Locale): Promise<AskDoc[]> {
  const messages = (await import(`@/messages/${locale}.json`)).default
  const docs: AskDoc[] = []

  for (const p of projectsData) {
    const href = `/${locale}/projects/${p.slug}`
    const title = { en: p.title, ja: p.title_ja, zh: p.title_zh }[locale]
    const description = { en: p.description, ja: p.desc_ja, zh: p.desc_zh }[locale]
    const { problem, decisions, role, result } = p.caseStudy
    docs.push({
      id: p.slug,
      kind: "project",
      title,
      sentences: [description, problem[locale], decisions[locale], role[locale], result[locale]].flatMap(toSentences),
      keywords: `${p.tags.join(" ")} ${{ en: "project", ja: "プロジェクト", zh: "项目" }[locale]}`,
      href,
    })
    if (!p.details) continue
    for (const point of p.details.points) {
      docs.push({
        id: `${p.slug}/${point.title.en}`,
        kind: "project",
        title: `${p.slug} · ${point.title[locale]}`,
        sentences: toSentences(point.body[locale]),
        href,
      })
    }
    docs.push({
      id: `${p.slug}/evaluation`,
      kind: "project",
      title: `${p.slug} · ${messages.ProjectsSection.details_eval}`,
      sentences: toSentences(p.details.metricsNote[locale]),
      keywords: p.details.metrics.map((m) => `${m.label[locale]} ${m.value}`).join(" "),
      href,
    })
  }

  const experiences: ExperienceItem[] = { en: experiencesData, ja: experiencesDataJa, zh: experiencesDataZn }[locale]
  experiences.forEach((e, i) => {
    docs.push({
      id: `experience-${i}`,
      kind: "experience",
      title: `${e.title} · ${e.location}`,
      sentences: [...toSentences(e.description), ...(e.points ?? []), ...(e.stack ? [e.stack] : [])],
      // 日付（「現在」「至今」を含む）と、職歴か学歴か。
      keywords: `${e.date} ${/大学|大学院|university|研究生院|学院/i.test(e.title) ? "education" : "experience company"}`,
      href: `/${locale}#experience`,
    })
  })

  const skills = new Map(skillsDataWithIcons.map((s) => [s.id, s]))
  for (const group of skillGroups) {
    const items = group.ids.flatMap((id) => skills.get(id) ?? [])
    docs.push({
      id: group.key,
      kind: "skill",
      title: messages.SkillsSection[group.key],
      sentences: [items.map((s) => s.name).join(" · ")],
      keywords: `skills ${items.map((s) => s.desc[locale]).join(" ")}`,
      href: `/${locale}#skills`,
    })
  }

  docs.push({
    id: "badge",
    kind: "experience",
    title: messages.OpenBadge.badgeTitle,
    sentences: [`${messages.OpenBadge.issuer} · ${messages.OpenBadge.issueDate}`],
    keywords: "certification",
    href: siteConfig.links.openBadge,
  })
  docs.push({
    id: "contact",
    kind: "contact",
    title: messages.Contact.title,
    sentences: [messages.Contact.body],
    keywords: "contact email",
    href: `/${locale}#contact`,
  })

  for (const post of await getLatestPosts(locale, 200)) {
    docs.push({
      id: post.id,
      kind: "post",
      title: post.title,
      sentences: post.summary ? toSentences(post.summary) : [post.title],
      keywords: `${post.tags.join(" ")} blog`,
      href: `/${locale}/blog/${post.id.replace(/-/g, "")}`,
    })
  }

  return docs
}
