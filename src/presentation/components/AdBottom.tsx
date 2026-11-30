"use client";
import { AdSlot } from "./AdSlot";
import { useApp } from "../hooks/use-app";
export function AdBottom() {
  const { t } = useApp();
  return (
    <AdSlot
      className="ad min-h-[100px]"
      placement="footer"
      ariaLabel={t("s114")}
    >
      <span className="eyebrow text-[9px]">{t("s13")}</span>
      <span className="text-xs">{t("s92")}</span>
    </AdSlot>
  );
}
