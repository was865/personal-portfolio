"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import TileLink from "@/components/TileLink";

interface OpenBadgeProps {
  badgeUrl: string;
}

export const OpenBadge = ({ badgeUrl }: OpenBadgeProps) => {
  const t = useTranslations("OpenBadge");

  return (
    <div className="group relative h-full w-full bg-[#e6f7ff] dark:bg-[#0f1217]">
      <div className="absolute -top-40 right-40 h-full w-[185%] rounded-full bg-[#b3e0ff] dark:hidden" />

      {/* 下の 3.5rem は左下のリンクの場所。空けておかないと、
          スマホの幅では 3 行になった資格名にリンクが重なる。 */}
      <div className="absolute inset-x-0 bottom-14 top-3 flex flex-col items-center justify-center px-3">
        <div className="relative mb-2 h-24 w-24 shrink-0 md:h-32 md:w-32">
          <Image
            src="/images/openbadge.png"
            alt=""
            fill
            sizes="128px"
            className="object-contain"
          />
        </div>
        <h3 className="text-center text-sm font-bold leading-snug text-black md:text-lg dark:text-white">
          {t("badgeTitle")}
        </h3>
      </div>

      <TileLink href={badgeUrl} label={t("viewBadge")} external />
    </div>
  );
};
