"use client";
import { useApp } from "../hooks/use-app";
import { type Language } from "../../shared/i18n/locale";
const currencySymbol = (language: Language) =>
  ({ pt: "R$", en: "$", es: "€", fr: "€", de: "€", ja: "¥" }[language]);
export function Hero() {
  const { t, selection } = useApp();
  return (
    <section
      className="relative grid items-center gap-6 pb-10 pt-12 lg:grid-cols-[1.45fr_1fr] lg:pb-12 lg:pt-14"
      aria-labelledby="hero-title"
    >
      <div>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#78a342]"></span>
          {t("s4")}
        </div>
        <h1
          id="hero-title"
          className="max-w-[720px] font-display text-[42px] font-semibold leading-[1.12] tracking-[-2px] sm:text-[62px] sm:tracking-[-3px]"
        >
          {t("s5")}
          <br />
          {t("s6").trim()}
          {selection.language === "ja" ? "" : " "}
          <span className="relative whitespace-nowrap">
            {t("s7").trim()}
            <svg
              className="absolute -bottom-2 left-0 w-full text-[#b0d853]"
              viewBox="0 0 220 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 8Q100 0 216 6"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              ></path>
            </svg>
          </span>
        </h1>
        <p className="mt-7 max-w-[490px] text-[15px] leading-7 text-muted">
          {t("s8")}
          <br className="hidden sm:block" />
          {t("s9")}
        </p>
      </div>
      <div
        className="relative hidden min-h-[225px] items-center justify-end lg:flex"
        aria-hidden="true"
      >
        <div className="absolute right-8 h-52 w-52 rounded-full border border-ink/10"></div>
        <div className="absolute right-2 h-64 w-64 rounded-full border border-ink/5"></div>
        <div className="relative -rotate-6 rounded-2xl border border-ink/10 bg-white px-7 py-6 shadow-[0_16px_45px_-25px_#233e3140]">
          <span className="eyebrow text-muted">{t("s10")}</span>
          <div className="mt-4 flex items-center gap-5">
            <span className="font-display text-3xl font-semibold tracking-tight">
              {currencySymbol(selection.language)}
            </span>
            <span className="text-2xl text-muted">{"↔"}</span>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke="#344d45"
                strokeWidth="2"
              ></circle>
              <path
                d="M24 12v13l9 5"
                stroke="#344d45"
                strokeWidth="2"
                strokeLinecap="round"
              ></path>
              <circle cx="24" cy="24" r="3" fill="#344d45"></circle>
            </svg>
          </div>
        </div>
        <span className="absolute bottom-5 right-0 rotate-6 rounded-full bg-lime px-4 py-2 text-xs font-semibold shadow-sm">
          {t("s12")}
        </span>
      </div>
    </section>
  );
}
