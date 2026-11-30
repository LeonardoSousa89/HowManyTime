"use client";
import { useApp } from "../hooks/use-app";
import { type Language } from "../../shared/i18n/locale";
const currencySymbol = (language: Language) =>
  ({ pt: "R$", en: "$", es: "€", fr: "€", de: "€", ja: "¥" })[language];
export function CalculatorForm() {
  const {
    t,
    state,
    dispatch,
    selection,
    fmt,
    edit,
    handleCalculate,
    handleReset,
    errorText,
  } = useApp();
  return (
    <form
      id="calculator-form"
      className="rounded-[24px] border border-ink/10 bg-white p-5 sm:p-7"
      noValidate
      onSubmit={handleCalculate}
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="flex items-center gap-3 font-display text-base font-bold">
          <span className="step">{"01"}</span>
          {t("s17")}
        </h3>
        <button
          id="reset"
          type="button"
          className="text-xs text-muted underline underline-offset-4"
          onClick={handleReset}
        >
          {t("s18")}
        </button>
      </div>
      <div className="field">
        <label htmlFor="income">{t("s19")}</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-3.5 text-sm text-muted">
            {currencySymbol(selection.language)}
          </span>
          <input
            id="income"
            name="income"
            inputMode="decimal"
            className="pl-12 text-lg font-semibold"
            aria-describedby="income-hint"
            required
            placeholder={t("s117")}
            value={state.fields.income}
            onChange={(event) => edit("income", event.target.value)}
          />
        </div>
        <p id="income-hint" className="hint">
          {t("s20")}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="field">
          <label htmlFor="hours">{t("s21")}</label>
          <input
            id="hours"
            type="number"
            min="1"
            max="112"
            step="0.5"
            required
            placeholder={t("s118")}
            value={state.fields.hours}
            onChange={(event) => edit("hours", event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="days">{t("s22")}</label>
          <select
            id="days"
            value={state.fields.days}
            onChange={(event) => edit("days", event.target.value)}
          >
            <option value="" disabled>
              {t("s125")}
            </option>
            <option value="3">{t("s23")}</option>
            <option value="4">{t("s24")}</option>
            <option value="5">{t("s25")}</option>
            <option value="6">{t("s26")}</option>
            <option value="7">{t("s27")}</option>
            <option value="1">{t("s28")}</option>
            <option value="2">{t("s29")}</option>
          </select>
        </div>
      </div>
      <details className="mt-5 rounded-xl border border-ink/10 bg-paper/50 p-4">
        <summary className="flex items-center justify-between text-sm font-semibold">
          {t("s30")}
          <span className="text-lg font-normal text-muted" aria-hidden="true">
            {"＋"}
          </span>
        </summary>
        <div className="mt-5 space-y-5">
          <div className="field">
            <label htmlFor="basis">{t("s31")}</label>
            <select
              id="basis"
              value={state.fields.basis}
              onChange={(event) => edit("basis", event.target.value)}
            >
              <option value="average">{t("s32")}</option>
              <option value="exact">{t("s33")}</option>
              <option value="payroll">{t("s34")}</option>
            </select>
            <p className="hint" id="basis-hint">
              {state.fields.basis === "average"
                ? t("hintAverage", {
                    hours: state.fields.hours
                      ? fmt.number(Number(state.fields.hours))
                      : "—",
                  })
                : t(
                    state.fields.basis === "exact"
                      ? "hintExact"
                      : "hintPayroll",
                  )}
            </p>
          </div>
          <div
            className="field"
            id="manual-field"
            hidden={state.fields.basis === "average"}
          >
            <label htmlFor="manual-hours">{t("s36")}</label>
            <input
              id="manual-hours"
              type="number"
              min="1"
              max="744"
              step="0.01"
              placeholder={t("s119")}
              value={state.fields.manualHours}
              onChange={(event) => edit("manualHours", event.target.value)}
            />
            <p className="hint">{t("s37")}</p>
          </div>
          <div className="field">
            <label htmlFor="work-costs">{t("s38")}</label>
            <input
              id="work-costs"
              inputMode="decimal"
              placeholder={t("s120")}
              value={state.fields.workCosts}
              onChange={(event) => edit("workCosts", event.target.value)}
            />
            <p className="hint">{t("s39")}</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="include-commute"
              type="checkbox"
              checked={state.fields.includeCommute}
              onChange={(event) => edit("includeCommute", event.target.checked)}
            />
            <label htmlFor="include-commute" className="font-normal">
              {t("s40")}
            </label>
          </div>
          <div
            className="field"
            id="commute-field"
            hidden={!state.fields.includeCommute}
          >
            <label htmlFor="commute">{t("s41")}</label>
            <input
              id="commute"
              type="number"
              min="0"
              max="480"
              step="1"
              placeholder={t("s121")}
              value={state.fields.commute}
              onChange={(event) => edit("commute", event.target.value)}
            />
            <p className="hint">{t("s42")}</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="use-disposable"
              type="checkbox"
              checked={state.fields.useDisposable}
              onChange={(event) => edit("useDisposable", event.target.checked)}
            />
            <label htmlFor="use-disposable" className="font-normal">
              {t("s43")}
            </label>
          </div>
          <div
            className="field"
            id="expenses-field"
            hidden={!state.fields.useDisposable}
          >
            <label htmlFor="expenses">{t("s44")}</label>
            <input
              id="expenses"
              inputMode="decimal"
              placeholder={t("s122")}
              value={state.fields.expenses}
              onChange={(event) => edit("expenses", event.target.value)}
            />
            <p className="hint">{t("s45")}</p>
          </div>
        </div>
      </details>
      <div className="my-6 border-t border-ink/10"></div>
      <h3 className="mb-5 flex items-center gap-3 font-display text-base font-bold">
        <span className="step">{"02"}</span>
        {t("s46")}
      </h3>
      <div className="field">
        <label htmlFor="purchase-name">
          {t("s47")}
          <span className="font-normal text-muted">{t("s48")}</span>
        </label>
        <input
          id="purchase-name"
          placeholder={t("s115")}
          maxLength={80}
          value={
            state.automaticName
              ? t(state.automaticName)
              : state.fields.purchaseName
          }
          onChange={(event) => edit("purchaseName", event.target.value)}
        />
      </div>
      <div
        className="mt-4 grid grid-cols-3 rounded-xl bg-[#f0f2eb] p-1"
        aria-label={t("s112")}
      >
        <button
          className="tab"
          type="button"
          data-kind="once"
          aria-pressed={state.kind === "once"}
          onClick={() => dispatch({ type: "kindSelected", kind: "once" })}
        >
          {t("s49")}
        </button>
        <button
          className="tab"
          type="button"
          data-kind="installments"
          aria-pressed={state.kind === "installments"}
          onClick={() =>
            dispatch({ type: "kindSelected", kind: "installments" })
          }
        >
          {t("s50")}
        </button>
        <button
          className="tab"
          type="button"
          data-kind="monthly"
          aria-pressed={state.kind === "monthly"}
          onClick={() => dispatch({ type: "kindSelected", kind: "monthly" })}
        >
          {t("s51")}
        </button>
      </div>
      <div
        className={
          "mt-5 grid gap-4 " +
          (state.kind === "installments" ? "grid-cols-2" : "")
        }
        id="price-grid"
      >
        <div className="field">
          <label htmlFor="price" id="price-label">
            {t(
              state.kind === "installments"
                ? "priceInstallment"
                : state.kind === "monthly"
                  ? "priceMonthly"
                  : "priceTotal",
            )}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-3.5 text-sm text-muted">
              {currencySymbol(selection.language)}
            </span>
            <input
              id="price"
              inputMode="decimal"
              className="pl-12 text-lg font-semibold"
              required
              placeholder={t("s123")}
              value={state.fields.price}
              onChange={(event) => edit("price", event.target.value)}
            />
          </div>
        </div>
        <div
          className="field"
          id="installments-field"
          hidden={state.kind !== "installments"}
        >
          <label htmlFor="installments">{t("s53")}</label>
          <input
            id="installments"
            type="number"
            min="1"
            max="120"
            step="1"
            placeholder={t("s124")}
            value={state.fields.installments}
            onChange={(event) => edit("installments", event.target.value)}
          />
        </div>
      </div>
      <p id="price-hint" className="hint mt-2">
        {t(
          state.kind === "installments"
            ? "hintInstallment"
            : state.kind === "monthly"
              ? "hintMonthly"
              : "hintOnce",
        )}
      </p>
      <div className="presets mt-4 flex flex-wrap gap-2">
        <button
          className="preset"
          type="button"
          data-preset="coffee"
          onClick={() => dispatch({ type: "presetSelected", preset: "coffee" })}
        >
          {"☕ " + t("coffee") + " · " + fmt.currency(1500)}
        </button>
        <button
          className="preset"
          type="button"
          data-preset="streaming"
          onClick={() =>
            dispatch({ type: "presetSelected", preset: "streaming" })
          }
        >
          {"▶ " + t("streaming") + " · " + fmt.currency(4000)}
        </button>
        <button
          className="preset"
          type="button"
          data-preset="phone"
          onClick={() => dispatch({ type: "presetSelected", preset: "phone" })}
        >
          {"↗ " + t("phone") + " · " + fmt.currency(300000)}
        </button>
      </div>
      <div className="mt-6 flex items-center gap-2">
        <input
          id="remember"
          type="checkbox"
          checked={state.fields.remember}
          onChange={(event) => edit("remember", event.target.checked)}
        />
        <label htmlFor="remember" className="text-xs font-normal text-muted">
          {t("s58")}
        </label>
      </div>
      <button
        type="submit"
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-ink py-4 text-sm font-semibold text-white transition hover:bg-moss"
      >
        {t("s59")}
        <span aria-hidden="true">{"↗"}</span>
      </button>
      <p
        id="error"
        role="alert"
        className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        hidden={!state.error}
      >
        {errorText}
      </p>
    </form>
  );
}
