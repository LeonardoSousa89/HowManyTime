"use client";
import { useApp } from "../hooks/use-app";
import {
  languages,
  defaultLocales,
  languageNames,
  type Language,
} from "../../shared/i18n/locale";
export function SiteHeader() {
  const { t, selection, chooseLanguage } = useApp();
  return (
    <header className="border-b border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-6 sm:px-9">
        <a
          href="#"
          className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-1px]"
          aria-label={t("s109")}
        >
          <img src="/logo.png" width="32" height="32" className="h-8 w-8" alt="" aria-hidden="true" />
          {"HowManyTime"}
          <span className="text-moss"></span>
        </a>
        <nav
          className="flex items-center gap-6 text-xs font-semibold sm:text-sm"
          aria-label={t("s110")}
        >
          <a href="#method" className="hidden sm:block hover:underline">
            {t("s2")}
          </a>
          <a href="#faq" className="hidden md:block hover:underline">
            {t("s3")}
          </a>
          <div className="flex items-center gap-2">
            <label
              id="language-label"
              htmlFor="language-select"
              className="sr-only"
            >
              {"Idioma"}
            </label>
            <select
              id="language-select"
              className="w-[100px] max-w-[100px] rounded-full border-ink/10 bg-transparent py-1.5 pl-3 pr-6 text-xs font-semibold sm:w-[150px] sm:max-w-[150px]"
              aria-label="Idioma"
              value={selection.language}
              onChange={(event) =>
                chooseLanguage(event.target.value as Language)
              }
            >
              {languages.map((language) => (
                <option
                  key={language}
                  value={language}
                  lang={defaultLocales[language]}
                >
                  {languageNames[language]}
                </option>
              ))}
            </select>
          </div>
        </nav>
      </div>
    </header>
  );
}
