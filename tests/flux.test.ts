import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatorReducer,
  initialCalculatorState,
  type CalculatorState,
  type CalculatorFields,
} from "../src/application/calculator-store";
import {
  feedbackReducer,
  initialFeedbackState,
} from "../src/application/feedback-store";
import { createTranslator } from "../src/shared/i18n";
import { currency } from "../src/presentation/formatters";
const valid = (): CalculatorState => ({
  ...initialCalculatorState,
  fields: {
    ...initialCalculatorState.fields,
    income: "4000",
    hours: "40",
    days: "5",
    price: "350",
  },
});
test("Flux calculates only on explicit action and invalidates on every edit", () => {
  let state = initialCalculatorState;
  for (const [field, value] of Object.entries({
    income: "4000",
    hours: "40",
    days: "5",
    price: "350",
  })) {
    state = calculatorReducer(state, {
      type: "fieldChanged",
      field: field as keyof CalculatorFields,
      value,
    });
    assert.equal(state.confirmed, null);
  }
  state = calculatorReducer(state, { type: "calculationRequested" });
  assert.ok(state.confirmed);
  assert.ok(Math.abs(state.confirmed.calculation.workMinutes - 910) < 1e-9);
  const previous = state;
  state = calculatorReducer(state, {
    type: "fieldChanged",
    field: "price",
    value: "700",
  });
  assert.equal(state.confirmed, null);
  assert.equal(previous.fields.price, "350");
  state = calculatorReducer(state, { type: "calculationRequested" });
  assert.ok(Math.abs(state.confirmed!.calculation.workMinutes - 1820) < 1e-9);
});
test("reducers preserve previous state, reject invalid inputs and never perform effects", () => {
  const state = valid();
  const frozen = Object.freeze({
    ...state,
    fields: Object.freeze({ ...state.fields }),
  });
  const result = calculatorReducer(frozen, { type: "calculationRequested" });
  assert.ok(result.confirmed);
  assert.equal(frozen.confirmed, null);
  const invalid = calculatorReducer(
    { ...state, fields: { ...state.fields, hours: "113" } },
    { type: "calculationRequested" },
  );
  assert.ok(invalid.error);
  assert.equal(invalid.confirmed, null);
});
test("purchase strategies, presets, manual hours, commute and disposable income remain supported", () => {
  let state = calculatorReducer(valid(), {
    type: "presetSelected",
    preset: "streaming",
  });
  assert.equal(state.kind, "monthly");
  assert.equal(state.fields.price, "40");
  assert.equal(state.confirmed, null);
  state = calculatorReducer(state, { type: "calculationRequested" });
  assert.equal(state.confirmed!.calculation.annualCents, 48000);
  state = {
    ...valid(),
    kind: "installments",
    fields: {
      ...valid().fields,
      basis: "exact",
      manualHours: "200",
      workCosts: "200",
      useDisposable: true,
      expenses: "1000",
      includeCommute: true,
      commute: "60",
      installments: "10",
    },
  };
  state = calculatorReducer(state, { type: "calculationRequested" });
  assert.equal(state.confirmed!.calculation.totalCents, 350000);
  assert.equal(state.confirmed!.calculation.availableCents, 280000);
});
test("reset removes purchase/profile state while restoration validates persisted profiles", () => {
  const calculated = calculatorReducer(valid(), {
    type: "calculationRequested",
  });
  const profile = calculated.confirmed!.profile;
  const restored = calculatorReducer(initialCalculatorState, {
    type: "profileRestored",
    profile,
  });
  assert.equal(restored.fields.income, "4000");
  assert.equal(restored.fields.remember, true);
  assert.equal(restored.fields.price, "");
  assert.equal(restored.confirmed, null);
  assert.equal(
    calculatorReducer(initialCalculatorState, {
      type: "profileRestored",
      profile: { ...profile, incomeCents: -1 },
    }),
    initialCalculatorState,
  );
  const reset = calculatorReducer(calculated, { type: "resetRequested" });
  assert.equal(reset.fields.income, "");
  assert.equal(reset.confirmed, null);
  assert.equal(reset.status, "resetDone");
});
test("locale-bound translators and formatters do not share mutable state across render trees", () => {
  const en = createTranslator("en"),
    pt = createTranslator("pt");
  assert.notEqual(en("s1"), pt("s1"));
  assert.equal(currency(35000, { language: "en", locale: "en-US" }), "$350.00");
  assert.equal(
    currency(35000, { language: "pt", locale: "pt-BR" }),
    "R$\u00a0350,00",
  );
  assert.notEqual(en("s1"), pt("s1"));
});
test("feedback lifecycle preserves answers on failure and marks success only after confirmation action", () => {
  let state = feedbackReducer(initialFeedbackState, {
    type: "experienceChanged",
    value: "Useful",
  });
  state = feedbackReducer(state, { type: "ratingChanged", value: 5 });
  state = feedbackReducer(state, { type: "mobileChanged", value: "yes" });
  state = feedbackReducer(state, { type: "sending" });
  assert.equal(state.phase, "sending");
  assert.equal(state.status, null);
  state = feedbackReducer(state, {
    type: "failed",
    message: "permissionError",
  });
  assert.equal(state.experience, "Useful");
  assert.equal(state.phase, "idle");
  state = feedbackReducer(state, { type: "confirmed" });
  assert.equal(state.phase, "sent");
  assert.equal(state.status, "thanks");
});
