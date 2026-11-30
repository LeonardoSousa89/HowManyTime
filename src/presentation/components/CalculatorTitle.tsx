"use client";
import { useApp } from "../hooks/use-app";
export function CalculatorTitle() {
  const { t } = useApp();
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2
        id="calculator-title"
        className="font-display text-lg font-bold tracking-tight"
      >
        {t("s15")}
      </h2>
      <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="5" y="10" width="14" height="11" rx="2"></rect>
          <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
        </svg>
        {t("s16")}
      </span>
    </div>
  );
}
