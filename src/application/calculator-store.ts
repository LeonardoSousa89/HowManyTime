import {
  calculate,
  parseMoney,
  type Calculation,
  type HoursBasis,
  type PurchaseKind,
  type WorkProfile,
} from "../domain/calculator";

export interface CalculatorFields {
  readonly income: string;
  readonly hours: string;
  readonly days: string;
  readonly basis: HoursBasis;
  readonly manualHours: string;
  readonly workCosts: string;
  readonly includeCommute: boolean;
  readonly commute: string;
  readonly useDisposable: boolean;
  readonly expenses: string;
  readonly purchaseName: string;
  readonly price: string;
  readonly installments: string;
  readonly remember: boolean;
}
export interface ConfirmedCalculation {
  readonly calculation: Calculation;
  readonly profile: WorkProfile;
  readonly kind: PurchaseKind;
  readonly installments: number;
}
export interface CalculatorState {
  readonly fields: CalculatorFields;
  readonly kind: PurchaseKind;
  readonly automaticName: "coffee" | "streaming" | "phone" | null;
  readonly confirmed: ConfirmedCalculation | null;
  readonly error: string | null;
  readonly status: "resetDone" | "saveFailed" | "copied" | "copyFailed" | null;
}
export const emptyFields: CalculatorFields = {
  income: "",
  hours: "",
  days: "",
  basis: "average",
  manualHours: "",
  workCosts: "",
  includeCommute: false,
  commute: "",
  useDisposable: false,
  expenses: "",
  purchaseName: "",
  price: "",
  installments: "",
  remember: false,
};
export const initialCalculatorState: CalculatorState = {
  fields: emptyFields,
  kind: "once",
  automaticName: null,
  confirmed: null,
  error: null,
  status: null,
};
export type CalculatorAction =
  | {
      readonly type: "fieldChanged";
      readonly field: keyof CalculatorFields;
      readonly value: string | boolean;
    }
  | { readonly type: "kindSelected"; readonly kind: PurchaseKind }
  | {
      readonly type: "presetSelected";
      readonly preset: "coffee" | "streaming" | "phone";
    }
  | { readonly type: "calculationRequested" }
  | { readonly type: "profileRestored"; readonly profile: WorkProfile }
  | { readonly type: "resetRequested" }
  | {
      readonly type: "statusChanged";
      readonly status: CalculatorState["status"];
    };

const numeric = (value: string): number =>
  value.trim() === "" ? NaN : Number(value);
export function readProfile(fields: CalculatorFields): WorkProfile {
  return {
    incomeCents: parseMoney(fields.income),
    workCostsCents: parseMoney(fields.workCosts.trim() || "0"),
    fixedExpensesCents: fields.useDisposable
      ? parseMoney(fields.expenses.trim() || "0")
      : 0,
    useDisposable: fields.useDisposable,
    hoursPerWeek: numeric(fields.hours),
    daysPerWeek: Number(fields.days),
    commuteMinutesPerDay: fields.includeCommute
      ? numeric(fields.commute.trim() || "0")
      : 0,
    includeCommute: fields.includeCommute,
    basis: fields.basis,
    manualMonthlyHours:
      fields.basis === "average" ? 200 : numeric(fields.manualHours),
  };
}
/** Pure application use case: no network, persistence or DOM. */
export function confirmCalculation(state: CalculatorState): CalculatorState {
  try {
    const profile = readProfile(state.fields);
    const installments =
      state.kind === "installments" ? numeric(state.fields.installments) : 1;
    const calculation = calculate(profile, {
      priceCents: parseMoney(state.fields.price),
      kind: state.kind,
      installments,
    });
    return {
      ...state,
      confirmed: { calculation, profile, kind: state.kind, installments },
      error: null,
      status: null,
    };
  } catch (error: unknown) {
    return {
      ...state,
      confirmed: null,
      error: error instanceof Error ? error.message : "Invalid calculation",
      status: null,
    };
  }
}
/** Flux reducer: actions -> new state; all external effects belong to the composition hook. */
export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case "fieldChanged":
      return {
        ...state,
        fields: { ...state.fields, [action.field]: action.value },
        automaticName:
          action.field === "purchaseName" ? null : state.automaticName,
        confirmed: null,
        error: null,
        status: null,
      };
    case "kindSelected":
      return {
        ...state,
        kind: action.kind,
        confirmed: null,
        error: null,
        status: null,
      };
    case "presetSelected": {
      const presets = {
        coffee: { price: "15", kind: "once" },
        streaming: { price: "40", kind: "monthly" },
        phone: { price: "3000", kind: "once" },
      } as const;
      const preset = presets[action.preset];
      return {
        ...state,
        fields: { ...state.fields, price: preset.price, purchaseName: "" },
        automaticName: action.preset,
        kind: preset.kind,
        confirmed: null,
        error: null,
        status: null,
      };
    }
    case "calculationRequested":
      return confirmCalculation(state);
    case "profileRestored": {
      const p = action.profile;
      // Validate restored data through the unchanged domain before populating inputs.
      try {
        calculate(p, { priceCents: 0, kind: "once", installments: 1 });
      } catch {
        return state;
      }
      return {
        ...state,
        fields: {
          ...emptyFields,
          income: String(p.incomeCents / 100),
          workCosts: String(p.workCostsCents / 100),
          expenses: String(p.fixedExpensesCents / 100),
          hours: String(p.hoursPerWeek),
          days: String(p.daysPerWeek),
          basis: p.basis,
          manualHours: String(p.manualMonthlyHours),
          includeCommute: p.includeCommute,
          commute: String(p.commuteMinutesPerDay),
          useDisposable: p.useDisposable,
          remember: true,
        },
      };
    }
    case "resetRequested":
      return {
        ...initialCalculatorState,
        fields: { ...emptyFields },
        status: "resetDone",
      };
    case "statusChanged":
      return { ...state, status: action.status };
  }
}
