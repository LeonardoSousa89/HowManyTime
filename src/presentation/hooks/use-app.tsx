"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  calculatorReducer,
  initialCalculatorState,
  type CalculatorFields,
} from "../../application/calculator-store";
import {
  feedbackReducer,
  initialFeedbackState,
} from "../../application/feedback-store";
import { feedbackFailure } from "../../application/feedback-errors";
import { FeedbackPrompt } from "../../application/feedback-prompt";
import {
  validateFeedback,
  type FeedbackRepository,
  type MobileInterest,
  type Rating,
} from "../../domain/feedback";
import type { ProfileRepository, SharePort } from "../../application/ports";
import {
  LocalProfileRepository,
  BrowserShare,
} from "../../infrastructure/browser";
import { FirestoreFeedbackRepository } from "../../infrastructure/feedback-repository";
import { createTranslator } from "../../shared/i18n/index";
import {
  resolveLocale,
  defaultLocales,
  PREFERENCE_KEY,
  type Language,
  type LocaleSelection,
} from "../../shared/i18n/locale";
import { localizedError } from "../../shared/i18n/errors";
import { currency, duration, number, percent } from "../formatters";
import {
  feedbackMessage,
  type FeedbackMessage,
} from "../messages/feedback-messages";

export interface AppServices {
  readonly profile: ProfileRepository;
  readonly sharing: SharePort;
  readonly feedback: FeedbackRepository;
}
const defaultServices: AppServices = {
  profile: new LocalProfileRepository(),
  sharing: new BrowserShare(),
  feedback: new FirestoreFeedbackRepository(),
};
function useAppModel(initialLanguage: Language, services: AppServices) {
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );
  const [review, reviewDispatch] = useReducer(
    feedbackReducer,
    initialFeedbackState,
  );
  const [selection, setSelection] = useState<LocaleSelection>({
    language: initialLanguage,
    locale: defaultLocales[initialLanguage],
  });
  const [legal, setLegal] = useState<"privacy" | "terms" | null>(null);
  const prompt = useRef<FeedbackPrompt | null>(null);
  const promptTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSubmission = useRef(false);
  const t = useMemo(
    () => createTranslator(selection.language),
    [selection.language],
  );
  const fmt = useMemo(
    () => ({
      currency: (v: number) => currency(v, selection),
      duration: (v: number) => duration(v, selection),
      number: (v: number) => number(v, selection),
      percent: (v: number) => percent(v, selection),
    }),
    [selection],
  );
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(PREFERENCE_KEY);
    } catch {
      /* optional preference */
    }
    const requested = new URL(location.href).searchParams.get("lang");
    setSelection(
      resolveLocale(
        navigator.languages,
        saved,
        requested,
      ),
    );
    prompt.current = new FeedbackPrompt(() => localStorage);
    const profile = services.profile.load();
    if (profile) dispatch({ type: "profileRestored", profile });
    return () => {
      if (promptTimer.current) clearTimeout(promptTimer.current);
    };
  }, [initialLanguage, services]);
  useEffect(() => {
    document.documentElement.lang = selection.locale;
  }, [selection]);
  const chooseLanguage = (language: Language) => {
    setSelection({ language, locale: defaultLocales[language] });
    try {
      localStorage.setItem(PREFERENCE_KEY, defaultLocales[language]);
    } catch {
      /* optional preference */
    }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", defaultLocales[language]);
      try { history.replaceState(null, "", url); } catch { /* optional URL preference */ }
    }
  };
  const edit = (field: keyof CalculatorFields, value: string | boolean) => {
    if (field === "remember" && !value) services.profile.clear();
    dispatch({ type: "fieldChanged", field, value });
  };
  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch({ type: "calculationRequested" });
  };
  useEffect(() => {
    if (!state.confirmed) return;
    if (
      state.fields.remember &&
      !services.profile.save(state.confirmed.profile)
    )
      dispatch({ type: "statusChanged", status: "saveFailed" });
    document.getElementById("result")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "nearest",
    });
    if (prompt.current?.claim())
      promptTimer.current = setTimeout(
        () => reviewDispatch({ type: "opened" }),
        650,
      );
  }, [state.confirmed, state.fields.remember, services]);
  const handleReset = () => {
    services.profile.clear();
    dispatch({ type: "resetRequested" });
  };
  const purchaseName = state.automaticName
    ? t(state.automaticName)
    : state.fields.purchaseName.trim() || t("purchaseFallback");
  const handleShare = async () => {
    if (!state.confirmed) return;
    const url = new URL(location.href);
    url.hash = "";
    url.searchParams.set("lang", selection.locale);
    const result = state.confirmed.calculation;
    const text = t("shareText", {
      name: purchaseName,
      cost: fmt.currency(result.totalCents),
      time: fmt.duration(result.workMinutes),
      monthly: state.kind === "monthly" ? t("perMonth") : "",
      url: url.href,
    });
    const copied = await services.sharing.share(text);
    dispatch({
      type: "statusChanged",
      status: copied ? "copied" : "copyFailed",
    });
  };
  const handleReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingSubmission.current || review.phase !== "idle") return;
    let payload;
    try {
      payload = validateFeedback({
        rating: review.rating as Rating,
        experience: review.experience,
        mobileInterest: review.mobile as MobileInterest,
        ...selection,
      });
    } catch {
      reviewDispatch({ type: "invalid" });
      return;
    }
    pendingSubmission.current = true;
    reviewDispatch({ type: "sending" });
    try {
      await services.feedback.save(payload);
      prompt.current?.markSent();
      reviewDispatch({ type: "confirmed" });
    } catch (error) {
      const failure = feedbackFailure(error);
      reviewDispatch({
        type: "failed",
        message:
          failure === "configuration"
            ? "configurationError"
            : failure === "permission"
              ? "permissionError"
              : failure === "network"
                ? "networkError"
                : "error",
      });
    } finally {
      pendingSubmission.current = false;
    }
  };
  const resultView = useMemo(() => {
    const confirmed = state.confirmed;
    if (!confirmed)
      return {
        heading: t(state.error ? "reviewHeading" : "waiting"),
        time: "—",
        days: t("reviewResult"),
        hourly: "—",
        total: "—",
        percent: "—",
        basis: t("waiting"),
        badge: t(state.error ? "checkData" : "result"),
        costLabel: t("purchaseCost"),
        percentLabel: t("percentIncome"),
        bar: "0%",
        annual: "",
      };
    const { calculation: result, profile } = confirmed;
    return {
      heading: t(state.kind === "monthly" ? "headingMonthly" : "heading", {
        name: purchaseName,
      }),
      time: fmt.duration(result.workMinutes),
      days: t("daysResult", {
        days: fmt.number(result.workDays),
        hours: fmt.number(profile.hoursPerWeek / profile.daysPerWeek),
        commute: profile.includeCommute ? t("commuteClause") : "",
      }),
      hourly: fmt.currency(result.hourlyCents),
      total: fmt.currency(result.totalCents),
      percent: fmt.percent(result.incomePercent),
      badge: t("result"),
      costLabel:
        state.kind === "installments"
          ? t("totalInstallments", {
              count: fmt.number(confirmed.installments),
            })
          : t(state.kind === "monthly" ? "monthlyCost" : "purchaseCost"),
      percentLabel: t(
        profile.useDisposable ? "percentDisposable" : "percentIncome",
      ),
      bar: `${Math.min(result.incomePercent, 100)}%`,
      basis: t("basisSummary", {
        hours: fmt.number(result.monthlyHours),
        commute: profile.includeCommute ? t("withCommute") : "",
        basis: t(
          profile.basis === "payroll"
            ? "basisPayroll"
            : profile.basis === "exact"
              ? "basisExact"
              : "basisAverage",
        ),
        income: fmt.currency(result.availableCents),
      }),
      annual:
        result.annualCents !== null && result.annualMinutes !== null
          ? t("annual", {
              cost: fmt.currency(result.annualCents),
              time: fmt.duration(result.annualMinutes),
            })
          : "",
    };
  }, [state, t, fmt, purchaseName]);
  return {
    state,
    dispatch,
    review,
    reviewDispatch,
    selection,
    chooseLanguage,
    t,
    fmt,
    edit,
    handleCalculate,
    handleReset,
    handleShare,
    handleReview,
    purchaseName,
    resultView,
    legal,
    setLegal,
    errorText: state.error
      ? localizedError(new Error(state.error), selection)
      : "",
    message: (key: FeedbackMessage) => feedbackMessage(key, selection),
  };
}
const AppContext = createContext<ReturnType<typeof useAppModel> | null>(null);
export function AppProvider({
  initialLanguage,
  services = defaultServices,
  children,
}: {
  initialLanguage: Language;
  services?: AppServices;
  children: ReactNode;
}) {
  const value = useAppModel(initialLanguage, services);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppProvider is required");
  return context;
}
