"use client";
import { AppProvider, type AppServices } from "../hooks/use-app";
import type { Language } from "../../shared/i18n/locale";
import { SiteHeader } from "./SiteHeader";
import { Hero } from "./Hero";
import { AdTop } from "./AdTop";
import { AdBottom } from "./AdBottom";
import { CalculatorTitle } from "./CalculatorTitle";
import { CalculatorForm } from "./CalculatorForm";
import { ResultPanel } from "./ResultPanel";
import { Method } from "./Method";
import { Faq } from "./Faq";
import { SiteFooter } from "./SiteFooter";
import { LegalDialog } from "./LegalDialog";
import { FeedbackDialog } from "./FeedbackDialog";
import { SeoContext } from "./SeoContext";
import { useApp } from "../hooks/use-app";
function PageContent() {
  const { t } = useApp();
  return (
    <>
      <a
        href="#calculator"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-lime focus:p-4"
      >
        {t("s1")}
      </a>
      <SiteHeader />
      <main className="mx-auto max-w-[1240px] px-5 sm:px-9">
        <Hero />
        <AdTop />
        <section
          id="calculator"
          className="scroll-mt-6 pb-12"
          aria-labelledby="calculator-title"
        >
          <CalculatorTitle />
          <div className="grid items-start gap-6 lg:grid-cols-[1.12fr_1fr]">
            <CalculatorForm />
            <ResultPanel />
          </div>
        </section>
        <Method />
        <AdBottom />
        <Faq />
        <SeoContext />
      </main>
      <SiteFooter />
      <LegalDialog />
      <FeedbackDialog />
      <noscript>
        <p className="fixed bottom-0 w-full bg-lime p-5 text-center text-ink">
          {t("s108")}
        </p>
      </noscript>
    </>
  );
}
export function HowManyTime({
  initialLanguage = "pt",
  services,
}: {
  initialLanguage?: Language;
  services?: AppServices;
}) {
  return (
    <AppProvider
      initialLanguage={initialLanguage}
      {...(services ? { services } : {})}
    >
      <PageContent />
    </AppProvider>
  );
}
