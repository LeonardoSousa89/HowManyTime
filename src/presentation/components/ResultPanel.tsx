"use client";
import { AdSlot } from "./AdSlot";
import { useApp } from "../hooks/use-app";
export function ResultPanel() {
  const { t, state, handleShare, resultView } = useApp();
  return (
    <div className="space-y-5 lg:sticky lg:top-6">
      <section
        id="result"
        className="bg-result print:[print-color-adjust:exact] relative overflow-hidden rounded-[24px] p-6 text-white sm:p-8"
        aria-labelledby="result-heading"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="pointer-events-none absolute rounded-full border border-[#a9cbb52a] -right-28 -top-12 h-72 w-72"></div>
        <div className="pointer-events-none absolute rounded-full border border-[#a9cbb52a] -right-20 -top-4 h-56 w-56"></div>
        <div className="relative">
          <div className="mb-10 flex items-center justify-between">
            <span className="eyebrow text-lime">{t("s60")}</span>
            <span
              className="rounded-full border border-white/20 px-2.5 py-1 text-[9px] uppercase tracking-widest"
              id="result-badge"
            >
              {resultView.badge}
            </span>
          </div>
          <h3
            id="result-heading"
            className="max-w-[85%] break-words text-base font-normal text-white/70"
          >
            {resultView.heading}
          </h3>
          <p
            id="result-time"
            className="mt-3 break-words font-display text-[52px] font-medium leading-tight tracking-[-2px] text-lime sm:text-[64px]"
          >
            {resultView.time}
          </p>
          <p className="mt-2 text-sm text-white/70">{t("s64")}</p>
          <div className="mt-7 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
            <span className="text-xl text-lime" aria-hidden="true">
              {"◷"}
            </span>
            <p className="text-sm leading-relaxed" id="result-days">
              {resultView.days}
            </p>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/15 pt-6">
            <div>
              <p className="text-xs text-white/60">{t("s66")}</p>
              <p
                id="hourly"
                className="mt-1 font-display text-xl font-semibold"
              >
                {resultView.hourly}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/60" id="cost-label">
                {resultView.costLabel}
              </p>
              <p id="total" className="mt-1 font-display text-xl font-semibold">
                {resultView.total}
              </p>
            </div>
          </div>
          <div className="mt-6 flex justify-between gap-2 text-xs">
            <span id="percent-label" className="text-white/70">
              {resultView.percentLabel}
            </span>
            <span id="percent" className="font-semibold text-lime">
              {resultView.percent}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              id="income-bar"
              className="h-full rounded-full bg-lime transition-all"
              style={{ width: resultView.bar }}
            ></div>
          </div>
          <div
            id="annual"
            className="mt-5 rounded-xl border border-lime/25 p-4 text-sm leading-6 text-lime"
            hidden={!resultView.annual}
          >
            {resultView.annual}
          </div>
          <p
            id="result-basis"
            className="mt-5 text-[11px] leading-5 text-white/55"
          >
            {resultView.basis}
          </p>
        </div>
      </section>
      <button
        id="share"
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white py-3.5 text-sm font-semibold hover:bg-lime/20"
        onClick={() => void handleShare()}
        disabled={!state.confirmed}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <rect x="8" y="8" width="12" height="13" rx="2"></rect>
          <path d="M15 8V3H3v13h5"></path>
        </svg>
        {t("s70")}
      </button>
      <p id="status" role="status" className="text-center text-xs text-muted">
        {state.status ? t(state.status) : ""}
      </p>
      <div className="rounded-2xl border border-ink/10 p-5">
        <p className="mb-2 text-sm font-semibold">{t("s71")}</p>
        <p className="text-sm leading-6 text-muted">{t("s72")}</p>
      </div>
      <AdSlot
        className="ad min-h-[125px]"
        placement="rectangle"
        ariaLabel={t("s113")}
      >
        <span className="eyebrow text-[9px]">{t("s13")}</span>
        <span className="text-xs">{t("s73")}</span>
      </AdSlot>
    </div>
  );
}
