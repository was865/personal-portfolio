"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { FaGithubSquare, FaEnvelope } from "react-icons/fa"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { useSectionInView } from "@/lib/hooks"
import { TypeAnimation } from "react-type-animation"
import { useLazySound } from "@/hooks/use-lazy-sound"

import DecryptedText from "@/components/reactbits/DecryptedText"
import { MdVerified } from "react-icons/md"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { siteConfig } from "@/config/site"
import Phrase from "@/components/Phrase"
import { AskBar } from "@/components/ask/AskTrigger"

/**
 * ヒーローの操作ボタン。高さを 44px で揃え、指で押せる大きさを確保する。
 * 色は base に混ぜない。bg-white と bg-[#e9882a] を同じ文字列に並べても
 * どちらが勝つかは生成された CSS の順で決まり、白地に白文字になっていた。
 */
const PILL_BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full" +
  " transition cursor-pointer focus-visible:scale-[1.15] hover:scale-[1.15] active:scale-105"

const PILL =
  PILL_BASE +
  " bg-white text-gray-700 hover:text-gray-950 borderBlack dark:bg-white/10 dark:text-white/60"

/** ページ内で唯一の主ボタン。アクセント色はここだけに使う。 */
const PILL_PRIMARY =
  PILL_BASE + " bg-[#e9882a] text-gray-950 hover:text-gray-950 shadow-sm shadow-black/10"

/** くるくる変わる職種。幅は 22ch に収める（全角は 2ch）。 */
const ROLES = {
  en: ["Full Stack Developer", "Genshin Impact Player", "Digital Nomad"],
  zh: ["RAG 与 AI 智能体", "原神玩家", "爱好摄影"],
  ja: ["RAG・AIエージェント", "原神プレイヤー", "趣味は写真"],
}

const GLANCE = ["now", "since", "field", "cert"] as const

export default function Intro() {
  const { ref } = useSectionInView("Home")
  const activeLocale = useLocale()
  const roles = ROLES[activeLocale as keyof typeof ROLES] ?? ROLES.en
  const reduceMotion = usePrefersReducedMotion()
  const t = useTranslations("IntroSection")
  const badge = useTranslations("OpenBadge")
  const linkLan = useTranslations("Links")
  const playHover = useLazySound("/sounds/bubble.mp3")

  return (
    <section
      ref={ref}
      className="mb-10 w-full max-w-[50rem] text-center sm:mb-0 scroll-mt-28 pt-[7rem]"
      id="home"
    >
      <div className="flex items-center justify-center">
        <div className="relative">
          {/* ここには ClickSpark（クリックで火花を散らす canvas）を被せていた。
              白い火花を白枠のアバターに出しても元々ほぼ見えず、一方で
              canvas が rAF を回し続けて合成レイヤに昇格し、iPad Safari では
              その矩形ぶんだけ背景のぼかしが抜けて灰色の四角になっていた。 */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "tween", duration: 0.2 }}
          >
            <Image
              src="/profile.png"
              alt="developer-image"
              width="250"
              height="250"
              quality="95"
              priority={true}
              className="h-28 w-28 rounded-full object-cover border-[0.35rem] border-white shadow-xl"
            />
          </motion.div>
          <motion.span
            onHoverStart={() => {
              playHover()
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.25, rotate: 15 }}
            className="absolute text-4xl bottom-0 right-0 hover:rotate-2"
            transition={{
              type: "spring",
              duration: 0.7,
              delay: 0.1,
              stiffness: 125,
            }}
          >
            {/* 登場のあと一度だけ手を振る。繰り返すと名前より目立つ。 */}
            <motion.span
              className="inline-block origin-[70%_70%]"
              animate={{ rotate: [0, 16, -10, 16, -6, 10, 0] }}
              transition={{ duration: 1.4, delay: 0.8, ease: "easeInOut" }}
            >
              👋
            </motion.span>
          </motion.span>
        </div>
      </div>
      <motion.div
        className="mb-10 mt-4 flex flex-col items-center justify-center px-4"
        // 静止状態＝読める状態にする。透明から始めると JS が動くまで消えている。
        initial={{ y: 24 }}
        animate={{ y: 0 }}
      >
        <span className={`label-mono text-sm tracking-wider `}>
          {t("hello_im")}
        </span>
        <motion.div
          initial={{ scale: 0.92 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          // 幅は中身に合わせない。Safari は和欧の間の空き（text-autospace）を入れる前の
          // 長さで幅を決めるらしく、数 px 足りずに「AIエ／ンジニア」と折れていた。
          className="w-full text-center"
        >
          {/* このページで最大の文字は名前。以前は下の職種のほうが大きく、
              最初に目に入るのが冗談のほうだった。解密の演出はそのまま。 */}
          <h1 className="text-center text-5xl font-bold leading-[1.15] tracking-tight sm:text-7xl">
            <DecryptedText
              text={t("name")}
              parentClassName="block"
              useOriginalCharsOnly={true}
              speed={80}
              // ホバーの無いスマホでも一度は見えるように、表示時にも回す。
              animateOn="both"
            />
          </h1>
          {t("name_sub") && (
            <p className="mt-2 text-sm tracking-wide text-gray-600 dark:text-white/60">{t("name_sub")}</p>
          )}

          {/* 肩書きと、くるくる変わる職種を同じ行に落とす。
              打字机はそのまま回す（性格として残す）が、主役ではなくなる。 */}
          <p className="mt-3 text-center text-base font-medium text-gray-700 sm:text-lg dark:text-white/75">
            <Phrase>{t("role")}</Phrase>

            {/* 資格は行を1本使うほどのものではない。肩書きの後ろに小さな印を
                置き、ホバー（とキーボードのフォーカス）で正式名称を出す。
                押せば検証ページへ。関于我のバッジカードに完全版がある。 */}
            <Link
              href={siteConfig.links.openBadge}
              target="_blank"
              rel="noopener"
              aria-label={badge("badgeTitle")}
              className="group relative ml-1.5 inline-flex translate-y-[0.08em] items-center align-baseline text-gray-400 transition hover:text-[#e9882a] focus-visible:text-[#e9882a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a] dark:text-white/30 dark:hover:text-[#e9882a]"
            >
              <MdVerified className="h-[0.9em] w-[0.9em]" aria-hidden />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-[11px] font-normal text-white group-hover:block group-focus-visible:block">
                {badge("badgeTitle")}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
              </span>
            </Link>
            {/* スマホの幅では職種が次の行に落ちるので、区切りの点は出さない
                （行末に点だけ残っていた）。 */}
            <span className="mx-2 hidden text-gray-400 sm:inline dark:text-white/30">·</span>
            {/* 幅を最長の文字列ぶん確保する。中央寄せの行で中身が伸び縮み
                すると行全体が測り直され、手前にある資格の印まで左右に 75px
                動いてしまう（押そうとすると逃げる）。等幅なので ch で足りる。
                21ch = "Genshin Impact Player"。カーソル分を足して 22ch。 */}
            <span
              className={`label-mono block text-sm sm:inline-block sm:min-w-[22ch] sm:text-left sm:align-baseline sm:text-base`}
            >
              {/* 無限に動き続けるので、動きを減らす設定では止めた文字を出す。 */}
              {reduceMotion ? (
                roles[0]
              ) : (
                <TypeAnimation
                  sequence={roles.flatMap((role) => [role, 1000])}
                  wrapper="span"
                  speed={50}
                  repeat={Infinity}
                />
              )}
            </span>
          </p>

          {/* 取得資格。検証ページに飛べるようにしておく（見せるだけより強い）。
              職種の行に混ぜるとスマホで折り返すので、独立した行にする。 */}
        </motion.div>

      </motion.div>

      <motion.div
        className="flex flex-wrap items-center justify-center gap-2 px-4 text-lg sm:gap-3 font-medium"
        initial={{ y: 24 }}
        animate={{ y: 0 }}
        transition={{
          delay: 0.1,
        }}
      >
        {/* <Link
          href="#contact"
          onClick={() => {
            setActiveSection("Contact")
            setTimeOfLastClick(Date.now())
          }}
          className="group bg-gray-900 px-4 py-2 text-sm sm:text-lg text-white sm:px-7 sm:py-3 flex items-center gap-2  rounded-full outline-hidden focus:scale-110 hover:scale-110 hover:bg-gray-950 active:scale-105 transition"
        >
          Contact me here
          <BsArrowRight className="opacity-70 group-hover:translate-x-1 transition" />
        </Link> */}

        <Link
          className={`${PILL_PRIMARY} px-4 text-sm sm:px-5 font-semibold`}
          href="#projects"
        >
          {t("view_projects")}
        </Link>
        <Link
          className={`${PILL} w-11 text-[1.35rem]`}
          href={siteConfig.links.github}
          target="_blank"
          rel="noopener"
          aria-label={linkLan("github")}
        >
          <FaGithubSquare />
        </Link>
        {/* <a
          className="bg-white p-3 text-gray-700 flex items-center gap-2 text-[1.35rem] rounded-full focus:scale-[1.15] hover:scale-[1.15] hover:text-gray-950 active:scale-105 transition cursor-pointer borderBlack dark:bg-white/10 dark:text-white/60"
          href="https://space.bilibili.com/"
          target="_blank"
        >
          <FaBilibili />
        </a> */}
        <Link
          className={`${PILL} w-11 text-[1.35rem]`}
          href={siteConfig.links.email}
          aria-label={linkLan("email")}
        >
          <FaEnvelope />
        </Link>
        {/* <Link
          className="bg-white p-3 text-gray-700 flex items-center gap-2 text-[1.35rem] rounded-full focus:scale-[1.15] hover:scale-[1.15] hover:text-gray-950 active:scale-105 transition cursor-pointer borderBlack dark:bg-white/10 dark:text-white/60"
          href="/部署教程指南.docx"
          download
        >
          <FaFileWord />
        </Link> */}
        <Link
          className={`${PILL} px-4 text-sm`}
          href={`/${activeLocale}/blog`}
          prefetch={true}
        >
          {t("blog")}
        </Link>
      </motion.div>

      <div className="mt-8 px-4">
        <AskBar />
      </div>

      {/* 採用担当の人が最初に知りたいことを、スクロールの前に置く。 */}
      <div className="mt-10 px-4">
        <dl className="mx-auto grid max-w-3xl grid-cols-2 gap-x-6 gap-y-5 border-y border-black/10 py-5 pr-14 text-left sm:grid-cols-4 sm:pr-0 dark:border-white/10">
          {GLANCE.map((key) => (
            <div key={key}>
              <dt className="text-xs text-gray-600 dark:text-white/55">{t(`glance_${key}`)}</dt>
              <dd className="mt-1 text-sm font-medium leading-snug">
                <Phrase>{t(`glance_${key}_v`)}</Phrase>
              </dd>
            </div>
          ))}
        </dl>
        <Link
          href="/ja/resume"
          className="mt-1 inline-flex h-11 items-center gap-1 text-sm underline underline-offset-4 transition hover:text-[#b85c0a] focus-visible:outline-2 focus-visible:outline-[#e9882a] dark:hover:text-[#f0a352]"
        >
          {t("resume")}
        </Link>
      </div>
    </section>
  )
}
