"use client";
import { AdSlot } from "./AdSlot";
import { useApp } from "../hooks/use-app";
export function AdTop() {
  const { t } = useApp();
  return (
    <AdSlot
      className="ad mb-9 min-h-[84px]"
      ariaLabel={t("s111")}
      placement="leaderboard"
    >
      <span className="eyebrow text-[9px]">{t("s13")}</span>
      <span className="text-xs">{t("s14")}</span>
    </AdSlot>
  );
}
