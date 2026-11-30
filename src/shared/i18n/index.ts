import { pt } from "./pt";
import { en } from "./en";
import { es } from "./es";
import { ja } from "./ja";
import { fr } from "./fr";
import { de } from "./de";
import { getLocale, type Language } from "./locale";
export type MessageKey = keyof typeof pt;
export type Dictionary = Readonly<Record<MessageKey, string>>;
export const dictionaries: Readonly<Record<Language, Dictionary>> = {
  pt,
  en,
  es,
  ja,
  fr,
  de,
};
type Parameters<S extends string> =
  S extends `${string}{${infer Name}}${infer Rest}`
    ? Name | Parameters<Rest>
    : never;
type TranslationArguments<K extends MessageKey> = [
  Parameters<(typeof pt)[K]>,
] extends [never]
  ? []
  : [values: Readonly<Record<Parameters<(typeof pt)[K]>, string | number>>];
export function t<K extends MessageKey>(
  key: K,
  ...args: TranslationArguments<K>
): string {
  const params = args[0] as
    | Readonly<Record<string, string | number>>
    | undefined;
  return dictionaries[getLocale().language][key].replace(
    /\{(\w+)\}/g,
    (original: string, name: string) =>
      params?.[name] === undefined ? original : String(params[name]),
  );
}
export type Translator = (
  key: MessageKey,
  values?: Readonly<Record<string, string | number>>,
) => string;
export function createTranslator(language: Language): Translator {
  return (key, values) =>
    dictionaries[language][key].replace(
      /\{(\w+)\}/g,
      (original: string, name: string) =>
        values?.[name] === undefined ? original : String(values[name]),
    );
}
