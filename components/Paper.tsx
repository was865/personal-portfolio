import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import TileLink from "@/components/TileLink";

interface PaperProps {
  paperUrl: string;
}

const Paper = ({ paperUrl }: PaperProps) => {
  const activeLocale = useLocale();
  const t = useTranslations("AboutSection");

  return (
    <div className="group relative h-full w-full bg-[#63ccae] dark:bg-[#0f1217] dark:text-white">
      <div className="absolute -top-40 left-40 h-full w-[135%] rounded-full bg-[#ffdf9a] dark:hidden" />
      <div className="absolute left-12 top-16 w-full -translate-y-1/2 -rotate-[30deg] rounded-2xl md:left-16 md:top-1/2">
        <Image
          alt=""
          className="h-full w-full rounded-2xl object-contain"
          height={1280}
          quality={75}
          sizes="(max-width: 996px) 100vw, 300px"
          src={paperUrl}
          width={1577}
        />
      </div>
      <TileLink href={`/${activeLocale}/blog`} label={t("view_blog")} />
    </div>
  );
};

export default Paper;
