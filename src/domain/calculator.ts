export type HoursBasis = "average" | "exact" | "payroll";
export type PurchaseKind = "once" | "monthly" | "installments";
export interface WorkProfile {
  readonly incomeCents: number;
  readonly workCostsCents: number;
  readonly fixedExpensesCents: number;
  readonly useDisposable: boolean;
  readonly hoursPerWeek: number;
  readonly daysPerWeek: number;
  readonly commuteMinutesPerDay: number;
  readonly includeCommute: boolean;
  readonly basis: HoursBasis;
  readonly manualMonthlyHours: number;
}
export interface Purchase {
  readonly priceCents: number;
  readonly kind: PurchaseKind;
  readonly installments: number;
}
export interface Calculation {
  readonly monthlyHours: number;
  readonly availableCents: number;
  readonly hourlyCents: number;
  readonly totalCents: number;
  readonly workMinutes: number;
  readonly workDays: number;
  readonly incomePercent: number;
  readonly annualCents: number | null;
  readonly annualMinutes: number | null;
}
export interface HoursStrategy {
  monthlyHours(profile: WorkProfile): number;
}
const WEEKS_PER_MONTH = 52 / 12;
const strategies: Readonly<Record<HoursBasis, HoursStrategy>> = {
  average: { monthlyHours: (p) => p.hoursPerWeek * WEEKS_PER_MONTH },
  exact: { monthlyHours: (p) => p.manualMonthlyHours },
  payroll: { monthlyHours: (p) => p.manualMonthlyHours },
};
export class CalculationError extends Error {}
function finiteRange(
  value: number,
  min: number,
  max: number,
  label: string,
): void {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new CalculationError(
      `${label}: informe um valor entre ${min} e ${max}.`,
    );
}
function money(value: number, label: string): void {
  finiteRange(value, 0, 100_000_000_00, label);
  if (!Number.isSafeInteger(value))
    throw new CalculationError(`${label}: use até duas casas decimais.`);
}
export function calculate(p: WorkProfile, purchase: Purchase): Calculation {
  money(p.incomeCents, "Renda");
  money(p.workCostsCents, "Custos de trabalho");
  money(p.fixedExpensesCents, "Despesas fixas");
  money(purchase.priceCents, "Preço");
  finiteRange(p.hoursPerWeek, 1, 112, "Horas semanais");
  finiteRange(p.daysPerWeek, 1, 7, "Dias por semana");
  finiteRange(p.commuteMinutesPerDay, 0, 480, "Deslocamento");
  finiteRange(p.manualMonthlyHours, 1, 744, "Horas mensais");
  finiteRange(purchase.installments, 1, 120, "Parcelas");
  if (!Number.isInteger(p.daysPerWeek) || p.hoursPerWeek / p.daysPerWeek > 24)
    throw new CalculationError(
      "Revise a jornada: dias inteiros e até 24 horas por dia.",
    );
  if (!Number.isInteger(purchase.installments))
    throw new CalculationError("O número de parcelas deve ser inteiro.");
  if (!["average", "exact", "payroll"].includes(p.basis))
    throw new CalculationError("Selecione uma base de horas válida.");
  if (!["once", "monthly", "installments"].includes(purchase.kind))
    throw new CalculationError("Selecione um tipo de compra válido.");
  const availableCents =
    p.incomeCents -
    p.workCostsCents -
    (p.useDisposable ? p.fixedExpensesCents : 0);
  if (availableCents <= 0)
    throw new CalculationError(
      "A renda disponível precisa ser maior que zero. Revise a renda e as despesas.",
    );
  const commuteHours = p.includeCommute
    ? (p.commuteMinutesPerDay / 60) * p.daysPerWeek * WEEKS_PER_MONTH
    : 0;
  const monthlyHours = strategies[p.basis].monthlyHours(p) + commuteHours;
  const hourlyCents = availableCents / monthlyHours;
  const totalCents =
    purchase.priceCents *
    (purchase.kind === "installments" ? purchase.installments : 1);
  const workMinutes = (totalCents / hourlyCents) * 60;
  return {
    monthlyHours,
    availableCents,
    hourlyCents,
    totalCents,
    workMinutes,
    workDays: workMinutes / 60 / (p.hoursPerWeek / p.daysPerWeek),
    incomePercent: (totalCents / availableCents) * 100,
    annualCents: purchase.kind === "monthly" ? totalCents * 12 : null,
    annualMinutes: purchase.kind === "monthly" ? workMinutes * 12 : null,
  };
}
export function parseMoney(value: string): number {
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value.trim()))
    throw new CalculationError(
      "Use valores sem separador de milhar e com até 2 casas decimais.",
    );
  const [whole = "0", fraction = ""] = value
    .trim()
    .replace(",", ".")
    .split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  money(cents, "Valor");
  return cents;
}
