"use client";

import { useEffect, useMemo, useState } from "react";
import { Cloud, renderSimpleIcon, type ICloud } from "react-icon-cloud";
import { useReducedMotion } from "motion/react";
import { useTheme } from "@/context/theme-context";

// アイコンは config/cloud-icons.json に同梱する（simple-icons 14.0.0 から抽出）。
// 以前は実行時に cdn.jsdelivr.net から取っていて、つながらない環境では
// タイルが真っ白のまま例外まで出ていた。
type CloudIcon = { title: string; slug: string; hex: string; path: string };

const cloudOptions: ICloud["options"] = {
  reverse: true,
  depth: 1,
  wheelZoom: false,
  imageScale: 2,
  activeCursor: "default",
  tooltip: "native",
  initial: [0.1, -0.1],
  clickToFront: 500,
  tooltipDelay: 0,
  outlineColour: "#0000",
  maxSpeed: 0.04,
  minSpeed: 0.02,
};

const containerProps: ICloud["containerProps"] = {
  style: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
};

const renderCloudIcon = (icon: CloudIcon, theme: string) =>
  renderSimpleIcon({
    icon,
    bgHex: theme === "light" ? "#ffffff" : "#0f1217",
    fallbackHex: theme === "light" ? "#6e6e73" : "#ffffff",
    minContrastRatio: theme === "dark" ? 2 : 1.2,
    size: 42,
    aProps: {
      href: undefined,
      target: undefined,
      rel: undefined,
      onClick: (e: React.MouseEvent) => e.preventDefault(),
    },
  });

export default function IconCloud() {
  const [icons, setIcons] = useState<CloudIcon[] | null>(null);
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let alive = true;
    import("@/config/cloud-icons.json").then((m) => {
      if (alive) setIcons(m.default);
    });
    return () => {
      alive = false;
    };
  }, []);

  const options = useMemo(
    () =>
      reduceMotion
        ? { ...cloudOptions, initial: [0, 0] as [number, number], minSpeed: 0, maxSpeed: 0 }
        : cloudOptions,
    [reduceMotion],
  );

  if (!icons) return null;

  return (
    // 描画済みの canvas は色を差し替えられないので、テーマごとに作り直す。
    <Cloud key={theme} options={options} containerProps={containerProps}>
      {icons.map((icon) => renderCloudIcon(icon, theme))}
    </Cloud>
  );
}
