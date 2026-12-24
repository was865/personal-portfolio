import { notFound } from "next/navigation"

/** どのページにも当たらない URL を、その言語の 404（../not-found.tsx）へ渡す。 */
export default function CatchAll() {
  notFound()
}
