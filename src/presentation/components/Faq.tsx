"use client";
import { useApp } from "../hooks/use-app";
export function Faq() {
  const { t } = useApp();
  return (
    <section id="faq" className="grid gap-8 py-14 md:grid-cols-[.8fr_1.2fr]">
      <div>
        <p className="eyebrow mb-3 text-muted">{t("s93")}</p>
        <h2 className="font-display text-3xl font-semibold tracking-tight">
          {t("s94")}
          <br />
          {t("s95")}
        </h2>
      </div>
      <div className="space-y-1">
        <details className="border-b border-ink/10 py-4">
          <summary className="text-sm font-semibold">{t("s96")}</summary>
          <p className="mt-3 text-sm leading-6 text-muted">{t("s97")}</p>
        </details>
        <details className="border-b border-ink/10 py-4">
          <summary className="text-sm font-semibold">{t("s98")}</summary>
          <p className="mt-3 text-sm leading-6 text-muted">{t("s99")}</p>
        </details>
        <details className="border-b border-ink/10 py-4">
          <summary className="text-sm font-semibold">{t("s100")}</summary>
          <p className="mt-3 text-sm leading-6 text-muted">{t("s101")}</p>
        </details>
        <details className="border-b border-ink/10 py-4">
          <summary className="text-sm font-semibold">{t("s102")}</summary>
          <p className="mt-3 text-sm leading-6 text-muted">{t("s103")}</p>
        </details>
      </div>
    </section>
  );
}
