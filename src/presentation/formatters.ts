import { getLocale, type Language, type LocaleSelection } from "../shared/i18n/locale";
import { createTranslator } from "../shared/i18n/index";
type CurrencyCode = "BRL" | "USD" | "EUR" | "JPY";
const currencies: Readonly<Record<Language, CurrencyCode>> = {
  pt: "BRL",
  en: "USD",
  es: "EUR",
  ja: "JPY",
  fr: "EUR",
  de: "EUR",
};
/** Select the unit of the entered amounts; never apply an exchange rate.
 * Keep two decimal places to preserve the calculator's existing precision. */
export const currency = (
  cents: number,
  selection: LocaleSelection = getLocale(),
): string =>
  new Intl.NumberFormat(selection.locale, {
    style: "currency",
    currency: currencies[selection.language],
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
export const number = (
  value: number,
  selection: LocaleSelection = getLocale(),
): string =>
  new Intl.NumberFormat(selection.locale, { maximumFractionDigits: 1 }).format(
    value,
  );
export const percent = (
  value: number,
  selection: LocaleSelection = getLocale(),
): string =>
  new Intl.NumberFormat(selection.locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value / 100);
export function duration(
  minutes: number,
  selection: LocaleSelection = getLocale(),
): string {
  const t = createTranslator(selection.language);
  if (minutes === 0)
    return selection.language === "ja"
      ? `0${t("minuteUnit")}`
      : `0 ${t("minuteUnit")}`;
  if (minutes < 1) return t("lessMinute");
  const rounded = Math.ceil(
    minutes - Math.min(1e-7, Number.EPSILON * Math.max(1, minutes) * 8),
  );
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  const h = new Intl.NumberFormat(selection.locale).format(hours);
  const m = new Intl.NumberFormat(selection.locale).format(rest);
  return hours > 0
    ? `${h}${t("hourUnit")}${rest ? ` ${m}${t("minuteUnit")}` : ""}`
    : `${m}${selection.language === "ja" ? "" : " "}${t("minuteUnit")}`;
}
