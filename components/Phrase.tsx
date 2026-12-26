import { Fragment } from "react"
import { useLocale } from "next-intl"

/** ひらがなから漢字・カタカナ・英字へ移る所と、区切り記号の後ろを文節の切れ目とみなす。 */
const BOUNDARY = /(?<=[\u3041-\u309f])(?=[\u30a1-\u30fa\u4e00-\u9fffA-Za-z])|(?<=[・：、/])|(?=株式会社$)/

/**
 * 日本語の見出しを文節で折り返す。放っておくと「検／索」のように語の途中で切れる。
 * CSS の word-break: auto-phrase は Safari に無いので、切れ目を自分で入れる。
 */
export default function Phrase({ children }: { children: string }) {
  if (useLocale() !== "ja") return <>{children}</>
  return (
    <span className="phrase">
      {children.split(BOUNDARY).map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {part}
        </Fragment>
      ))}
    </span>
  )
}
