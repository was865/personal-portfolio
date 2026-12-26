import Link from "next/link"
import Phrase from "@/components/Phrase"

const button =
  "inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold transition" +
  " focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a]"

type Props = {
  code?: string
  title: string
  body: string
  primary: { label: string; href?: string; onClick?: () => void }
  secondary: { label: string; href: string }
}

/** 404 とエラーの共通の見た目。何が起きたかと、次に行ける場所だけを出す。 */
export default function MessagePage({ code, title, body, primary, secondary }: Props) {
  const primaryClass = `${button} bg-gray-900 text-white hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200`
  return (
    <main className="mx-auto flex min-h-[80svh] max-w-xl flex-col items-center justify-center px-4 text-center">
      {code && <p className="label-mono text-sm tracking-widest text-gray-600 dark:text-white/60">{code}</p>}
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
        <Phrase>{title}</Phrase>
      </h1>
      <p className="mt-4 text-balance leading-relaxed text-gray-700 dark:text-white/70">{body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {primary.href ? (
          <Link href={primary.href} className={primaryClass}>
            {primary.label}
          </Link>
        ) : (
          <button type="button" onClick={primary.onClick} className={primaryClass}>
            {primary.label}
          </button>
        )}
        <Link href={secondary.href} className={`${button} border border-black/15 hover:border-[#e9882a] dark:border-white/20`}>
          {secondary.label}
        </Link>
      </div>
    </main>
  )
}
