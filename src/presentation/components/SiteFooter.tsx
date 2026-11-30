"use client";
import { useApp } from "../hooks/use-app";
export function SiteFooter() {
  const { t, setLegal } = useApp();
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-5 px-5 py-7 text-xs text-muted sm:flex-row sm:px-9">
        <p>
          <span className="font-semibold text-ink">{"HowManyTime."}</span>
          <span className="ml-2">{t("s104")}</span>
        </p>
        <div className="flex flex-wrap gap-5">
          <button
            id="privacy-open"
            type="button"
            className="hover:underline"
            onClick={() => setLegal("privacy")}
          >
            {t("s105")}
          </button>
          <button
            id="terms-open"
            type="button"
            className="hover:underline"
            onClick={() => setLegal("terms")}
          >
            {t("s106")}
          </button>
          <span>{"© 2026 HowManyTime"}</span>
          <nav
            aria-label="Languages"
            className="flex flex-wrap gap-4 text-xs text-muted"
          >
            <a href="?lang=pt" lang="pt-BR" hrefLang="pt-BR">
              {"Português"}
            </a>
            <a href="?lang=en" lang="en-US" hrefLang="en-US">
              {"English"}
            </a>
            <a href="?lang=es" lang="es-ES" hrefLang="es-ES">
              {"Español"}
            </a>
            <a href="?lang=ja" lang="ja-JP" hrefLang="ja-JP">
              {"日本語"}
            </a>
            <a href="?lang=fr" lang="fr-FR" hrefLang="fr-FR">
              {"Français"}
            </a>
            <a href="?lang=de" lang="de-DE" hrefLang="de-DE">
              {"Deutsch"}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
