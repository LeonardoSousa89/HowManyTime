"use client";
import { useApp } from "../hooks/use-app";
export function Method() {
  const { t } = useApp();
  return (
    <section id="method" className="scroll-mt-8 border-t border-ink/10 py-12">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-3 text-muted">{t("s74")}</p>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("s75")}
          </h2>
        </div>
        <span className="rounded-full bg-[#eaf0dc] px-3 py-1.5 text-xs font-medium">
          {t("s76")}
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-ink/10 bg-white p-6">
          <span className="text-xs font-semibold text-muted">{t("s77")}</span>
          <h3 className="mb-2 mt-5 font-display text-lg font-bold">
            {t("s78")}
          </h3>
          <p className="text-sm leading-6 text-muted">{t("s79")}</p>
        </article>
        <article className="rounded-2xl border border-ink/10 bg-white p-6">
          <span className="text-xs font-semibold text-muted">{t("s80")}</span>
          <h3 className="mb-2 mt-5 font-display text-lg font-bold">
            {t("s81")}
          </h3>
          <p className="text-sm leading-6 text-muted">{t("s82")}</p>
        </article>
        <article className="rounded-2xl border border-ink/10 bg-[#eaf0dc] p-6">
          <span className="text-xs font-semibold text-muted">{t("s83")}</span>
          <h3 className="mb-2 mt-5 font-display text-lg font-bold">
            {t("s84")}
          </h3>
          <p className="text-sm leading-6 text-muted">{t("s85")}</p>
        </article>
      </div>
      <details className="mt-5 text-sm">
        <summary className="font-semibold underline decoration-ink/20 underline-offset-4">
          {t("s86")}
        </summary>
        <div className="mt-4 max-w-3xl space-y-3 leading-6 text-muted">
          <p>{t("s87")}</p>
          <p>{t("s88")}</p>
          <p>{t("s89")}</p>
          <p>{t("s90")}</p>
          <a
            href="https://www.tst.jus.br/-/norma-coletiva-que-mudou-c%C3%A1lculo-de-horas-extras-na-novacap-df-%C3%A9-v%C3%A1lida"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-medium text-ink underline"
          >
            {t("s91")}
          </a>
        </div>
      </details>
    </section>
  );
}
