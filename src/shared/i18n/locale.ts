export const languages = ["pt", "en", "es", "ja", "fr", "de"] as const;
export type Language = (typeof languages)[number];
export interface LocaleSelection {
  readonly language: Language;
  readonly locale: string;
}
export const defaultLocales: Readonly<Record<Language, string>> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
  ja: "ja-JP",
  fr: "fr-FR",
  de: "de-DE",
};
export const languageNames: Readonly<Record<Language, string>> = {
  pt: "Português",
  en: "English",
  es: "Español",
  ja: "日本語",
  fr: "Français",
  de: "Deutsch",
};
export const PREFERENCE_KEY = "howmanytime.locale.v1";
export function matchLocale(
  value: string | null | undefined,
): LocaleSelection | null {
  if (!value || value.length > 100) return null;
  try {
    const locale = new Intl.Locale(value);
    const language = languages.find(
      (supported) => supported === locale.language,
    );
    if (!language) return null;
    return {
      language,
      locale: locale.region ? locale.baseName : defaultLocales[language],
    };
  } catch {
    return null;
  }
}
/** Browser language tags indicate preferences, not verified physical location. */
export function resolveLocale(
  preferences: readonly string[],
  saved?: string | null,
  requested?: string | null,
): LocaleSelection {
  const explicit = matchLocale(requested) ?? matchLocale(saved);
  if (explicit) return explicit;
  for (const preference of preferences) {
    const matched = matchLocale(preference);
    if (matched) return matched;
  }
  return { language: "en", locale: defaultLocales.en };
}
let current: LocaleSelection = { language: "pt", locale: "pt-BR" };
export function getLocale(): LocaleSelection {
  return current;
}
export function setLocale(selection: LocaleSelection): void {
  current = selection;
}
