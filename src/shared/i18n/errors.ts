import { getLocale, type LocaleSelection } from "./locale";
import { createTranslator, type MessageKey } from "./index";
import { number } from "../../presentation/formatters";
const labels = {
  Renda: "incomeLabel",
  "Custos de trabalho": "workCostsLabel",
  "Despesas fixas": "expensesLabel",
  Preço: "priceLabel",
  "Horas semanais": "weeklyLabel",
  "Dias por semana": "daysLabel",
  Deslocamento: "commuteLabel",
  "Horas mensais": "monthlyLabel",
  Parcelas: "installmentsLabel",
  Valor: "valueLabel",
} as const;
const direct = {
  "Use valores sem separador de milhar e com até 2 casas decimais.":
    "invalidMoney",
  "Revise a jornada: dias inteiros e até 24 horas por dia.": "invalidSchedule",
  "O número de parcelas deve ser inteiro.": "invalidInstallments",
  "Selecione uma base de horas válida.": "invalidBasis",
  "Base de horas inválida.": "invalidBasis",
  "Selecione um tipo de compra válido.": "invalidPurchase",
  "A renda disponível precisa ser maior que zero. Revise a renda e as despesas.":
    "invalidIncome",
} as const;
export function localizedError(
  error: unknown,
  selection: LocaleSelection = getLocale(),
): string {
  const t = createTranslator(selection.language);
  if (!(error instanceof Error)) return t("review");
  const key: MessageKey | undefined = (
    direct as Readonly<Record<string, (typeof direct)[keyof typeof direct]>>
  )[error.message];
  if (key) return t(key);
  const range = error.message.match(
    /^(.+): informe um valor entre (\d+) e (\d+)\.$/,
  );
  const cents = error.message.match(/^(.+): use até duas casas decimais\.$/);
  const label = range?.[1] ?? cents?.[1];
  const labelKey = label
    ? (
        labels as Readonly<Record<string, (typeof labels)[keyof typeof labels]>>
      )[label]
    : undefined;
  if (range && labelKey)
    return t("rangeError", {
      label: t(labelKey),
      min: number(Number(range[2]), selection),
      max: number(Number(range[3]), selection),
    });
  if (cents && labelKey) return t("centsError", { label: t(labelKey) });
  return t("review");
}
