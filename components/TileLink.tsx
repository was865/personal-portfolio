import Link from "next/link";
import { GoArrowUpRight } from "react-icons/go";

/**
 * About のタイル左下に置く丸いリンク。
 * マウスではタイルに乗せたときだけ文字が伸びる。ホバーの無いタッチ環境では、
 * 矢印だけだと行き先が分からないので最初から文字を出す。
 * 親のタイルに `group` を付けておくこと。
 */
export default function TileLink({
  href,
  label,
  external = false,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : { prefetch: true })}
      aria-label={label}
      // グリッドのドラッグを始めさせない。
      onMouseDown={(e) => e.stopPropagation()}
      className="absolute bottom-2 left-2 flex h-11 min-w-11 max-w-[calc(100%-1rem)] items-center justify-center rounded-full border-2 border-transparent bg-white px-3 text-black transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9882a] dark:border-gray-700 dark:bg-[#0f1217] dark:text-white dark:hover:bg-gray-800"
    >
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm opacity-0 transition-all duration-300 group-hover:mr-1 group-hover:max-w-40 group-hover:opacity-100 group-focus-within:mr-1 group-focus-within:max-w-40 group-focus-within:opacity-100 [@media(hover:none)]:mr-1 [@media(hover:none)]:max-w-40 [@media(hover:none)]:opacity-100">
        {label}
      </span>
      <GoArrowUpRight className="shrink-0" aria-hidden />
    </Link>
  );
}
