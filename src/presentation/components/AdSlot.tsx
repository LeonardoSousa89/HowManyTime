"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  advertising,
  type AdPlacement,
  type GoogleAd,
} from "../../infrastructure/advertising";
import { useApp } from "../hooks/use-app";
declare global {
  interface Window {
    adsbygoogle?: { push(value: Record<string, never>): unknown };
  }
}
function GoogleSlot({ config }: { config: GoogleAd }) {
  const { t } = useApp();
  const [allowed, setAllowed] = useState(false);
  const mounted = useRef(false);
  useEffect(() => {
    if (!allowed || mounted.current) return;
    mounted.current = true;
    if (!document.querySelector("script[data-howmanytime-ads]")) {
      const script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.dataset.howmanytimeAds = "";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.client}`;
      document.head.append(script);
    }
    (window.adsbygoogle ??= []).push({});
  }, [allowed, config]);
  if (!allowed)
    return (
      <>
        <p className="hint max-w-xs px-3 text-center">{t("adNotice")}</p>
        <button
          type="button"
          className="preset"
          onClick={() => setAllowed(true)}
        >
          {t("allowAd")}
        </button>
      </>
    );
  return (
    <>
      <span className="eyebrow text-[9px]">{t("ad")}</span>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={config.client}
        data-ad-slot={config.slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </>
  );
}
export function AdSlot({
  placement,
  className,
  ariaLabel,
  children,
}: {
  placement: AdPlacement;
  className: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  const { t } = useApp();
  const config = advertising.find((item) => item.placement === placement);
  let content = children;
  if (config?.provider === "sponsor" && config.url.startsWith("https://"))
    content = (
      <>
        <span className="eyebrow text-[9px]">{t("sponsored")}</span>
        <a
          href={config.url}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="text-sm font-semibold underline"
        >
          {config.title}
        </a>
      </>
    );
  if (
    config?.provider === "google" &&
    /^ca-pub-\d+$/.test(config.client) &&
    /^\d+$/.test(config.slot)
  )
    content = <GoogleSlot config={config} />;
  return (
    <aside
      className={className}
      aria-label={ariaLabel}
      data-ad-placement={placement}
    >
      {content}
    </aside>
  );
}
