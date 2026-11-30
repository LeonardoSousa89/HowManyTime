import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { HowManyTime } from "../src/presentation/components/HowManyTime";
import { duration } from "../src/presentation/formatters";
import { defaultLocales } from "../src/shared/i18n/locale";
import { languages } from "../src/shared/i18n/locale";
import { dictionaries } from "../src/shared/i18n";
import type { AppServices } from "../src/presentation/hooks/use-app";
import type { Feedback } from "../src/domain/feedback";
import { calculate } from "../src/domain/calculator";
const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://howmanytime.app/?lang=pt",
});
const w = dom.window;
for (const key of [
  "window",
  "document",
  "HTMLElement",
  "HTMLDialogElement",
  "HTMLInputElement",
  "HTMLFormElement",
  "Event",
  "MouseEvent",
  "Node",
  "MutationObserver",
  "localStorage",
  "location",
  "history",
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    value: key === "window" ? w : w[key as keyof typeof w],
  });
}
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: w.navigator,
});
Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
  configurable: true,
  writable: true,
  value: true,
});
w.matchMedia = (() => ({
  matches: true,
  media: "",
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
})) as typeof w.matchMedia;
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new w.Event("close"));
};
const { render, fireEvent, act, cleanup } =
  await import("@testing-library/react");
afterEach(() => cleanup());
const node = (id: string) => w.document.getElementById(id)!;
const field = (id: string, value: string) =>
  fireEvent.change(node(id), { target: { value } });
const submit = () => fireEvent.submit(node("calculator-form"));
const fill = () => {
  field("income", "4000");
  field("hours", "40");
  field("days", "5");
  field("price", "350");
};
const pause = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
  });
};
function services(
  save: (value: Feedback) => Promise<void> = async () => {},
): AppServices {
  return {
    profile: { load: () => null, save: () => true, clear: () => {} },
    sharing: { share: async () => true },
    feedback: { save },
  };
}
function mount(value = services()) {
  w.localStorage.clear();
  w.history.replaceState(null, "", "/?lang=pt");
  return render(<HowManyTime initialLanguage="pt" services={value} />);
}

test("React calculates on submit, invalidates edits, changes six languages and resets without losing locale", async () => {
  mount();
  assert.equal(node("result-time").textContent, "—");
  fill();
  assert.equal(node("result-time").textContent, "—");
  submit();
  assert.equal(node("result-time").textContent, "15h 10min");
  for (const language of languages) {
    field("language-select", language);
    assert.equal(
      node("result-time").textContent,
      duration(910, { language, locale: defaultLocales[language] }),
    );
    assert.equal(
      node("hero-title").textContent!.includes(dictionaries[language].s5),
      true,
    );
  }
  field("price", "700");
  assert.equal(node("result-time").textContent, "—");
  assert.equal((node("share") as HTMLButtonElement).disabled, true);
  submit();
  assert.ok(node("result-time").textContent!.includes("30"));
  fireEvent.click(node("reset"));
  assert.equal((node("income") as HTMLInputElement).value, "");
  assert.equal((node("language-select") as HTMLSelectElement).value, "de");
  cleanup();
});

test("review opens only after first valid calculation, once per visit; failed and duplicate submissions are safe", async () => {
  let calls = 0;
  let received: Feedback | undefined;
  mount(
    services(async (value) => {
      calls++;
      received = value;
      if (calls === 1) throw { code: "permission-denied" };
    }),
  );
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  fill();
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, true);
  fireEvent.submit(node("feedback-form"));
  assert.equal(calls, 0);
  fireEvent.click(w.document.querySelector('input[name="rating"][value="5"]')!);
  field("feedback-experience", "  Useful!  ");
  field("feedback-mobile", "yes");
  await act(async () => {
    fireEvent.submit(node("feedback-form"));
    fireEvent.submit(node("feedback-form"));
  });
  assert.equal(calls, 1);
  assert.equal(w.localStorage.getItem("howmanytime.feedback.sent.v1"), null);
  assert.equal(
    (node("feedback-experience") as HTMLTextAreaElement).value,
    "  Useful!  ",
  );
  await act(async () => {
    fireEvent.submit(node("feedback-form"));
  });
  assert.equal(calls, 2);
  assert.equal(received!.experience, "Useful!");
  assert.deepEqual(Object.keys(received!).sort(), [
    "experience",
    "language",
    "locale",
    "mobileInterest",
    "rating",
  ]);
  assert.equal(w.localStorage.getItem("howmanytime.feedback.sent.v1"), "sent");
  fireEvent.click(node("feedback-close"));
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  cleanup();
});

test("dismissed review returns only after calculation on a new mount, while confirmed review stays suppressed", async () => {
  mount();
  fill();
  submit();
  await pause();
  fireEvent.click(node("feedback-close"));
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  cleanup();
  render(<HowManyTime services={services()} />);
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  fill();
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, true);
  cleanup();
  w.localStorage.setItem("howmanytime.feedback.sent.v1", "sent");
  render(<HowManyTime services={services()} />);
  fill();
  submit();
  await pause();
  assert.equal((node("feedback-dialog") as HTMLDialogElement).open, false);
  cleanup();
});

test("optional saved profile is restored and purchase data is never persisted", () => {
  const p = {
    incomeCents: 400000,
    workCostsCents: 0,
    fixedExpensesCents: 0,
    useDisposable: false,
    hoursPerWeek: 40,
    daysPerWeek: 5,
    commuteMinutesPerDay: 0,
    includeCommute: false,
    basis: "average" as const,
    manualMonthlyHours: 200,
  };
  let saved: unknown = null;
  let clearCount = 0;
  mount({
    ...services(),
    profile: {
      load: () => p,
      save: (value) => {
        saved = value;
        return true;
      },
      clear: () => {
        clearCount++;
      },
    },
  });
  assert.equal((node("income") as HTMLInputElement).value, "4000");
  assert.equal((node("remember") as HTMLInputElement).checked, true);
  assert.equal(clearCount, 0);
  field("price", "350");
  submit();
  assert.deepEqual(saved, p);
  assert.equal(
    calculate(p, { priceCents: 35000, kind: "once", installments: 1 })
      .totalCents,
    35000,
  );
  fireEvent.click(node("remember"));
  assert.equal(clearCount, 1);
  cleanup();
});

test("server-rendered pages contain translated visible content and preserved form semantics for all six languages", () => {
  for (const language of languages) {
    const html = renderToStaticMarkup(
      <HowManyTime initialLanguage={language} />,
    );
    const page = new JSDOM(html).window.document;
    assert.equal(
      page
        .querySelector("#hero-title")!
        .textContent!.includes(dictionaries[language].s5),
      true,
    );
    assert.equal(
      page
        .querySelector("#language-select option:checked")
        ?.getAttribute("value"),
      language,
    );
    assert.ok(page.querySelector("form#calculator-form[novalidate]"));
    assert.equal(page.querySelectorAll("[data-kind]").length, 3);
    assert.equal(page.querySelectorAll('input[name="rating"]').length, 5);
    assert.equal(page.querySelector("#result-time")!.textContent, "—");
  }
});


test('every catalog-backed visible text and accessibility label is translated in SSR, including multiline paragraphs',()=>{
 const baseline=new JSDOM(renderToStaticMarkup(<HowManyTime initialLanguage="pt"/>)).window.document;
 const textNodes: string[]=[];
 const walker=baseline.createTreeWalker(baseline.body,4);
 for(let current=walker.nextNode();current;current=walker.nextNode())textNodes.push(current.textContent?.trim() ?? '');
 const keys=Object.entries(dictionaries.pt).filter(([key,value])=>/^s\d+$/.test(key)&&textNodes.includes(value));
 assert.ok(keys.length>70);
 for(const language of languages){
  const page=new JSDOM(renderToStaticMarkup(<HowManyTime initialLanguage={language}/>)).window.document;
  for(const [key] of keys){if(key==='s11')continue;assert.ok(page.body.textContent!.includes(dictionaries[language][key as keyof typeof dictionaries.pt]),`${language}.${key}`);}
 }
});


test("language selection preserves the existing query-based URLs without adding routes", async () => {
  localStorage.clear();
  history.replaceState(null, "", "/?lang=pt");
  const app = render(<HowManyTime initialLanguage="pt" services={services()} />);
  fireEvent.change(node("language-select"), { target: { value: "en" } });
  assert.equal(location.pathname, "/");
  assert.equal(new URL(location.href).searchParams.get("lang"), "en-US");
  app.unmount();
  history.replaceState(null, "", "/");
  render(<HowManyTime initialLanguage="pt" services={services()} />);
  fireEvent.change(node("language-select"), { target: { value: "fr" } });
  assert.equal(location.pathname + location.search, "/");
  history.replaceState(null, "", "/?lang=pt");
});
