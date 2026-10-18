import { FeedbackController } from "./ui/feedback-controller.js";
import { FirestoreFeedbackRepository } from "./infrastructure/feedback-repository.js";
import { CalculatorController } from "./ui/controller.js";
import {
  LocalProfileRepository,
  BrowserShare,
} from "./infrastructure/browser.js";
import {
  advertising,
  initializeAdvertising,
} from "./infrastructure/advertising.js";
import { initializeLocale, t, LANGUAGE_EVENT } from "./i18n/index.js";
initializeLocale();
new CalculatorController(
  new LocalProfileRepository(),
  new BrowserShare()
).start();
initializeAdvertising(advertising);
new FeedbackController(new FirestoreFeedbackRepository()).start();
const dialog = document.querySelector<HTMLDialogElement>("#legal-dialog");
let activeLegal: "privacy" | "terms" = "privacy";
function renderLegal(): void {
  const title = document.getElementById("legal-title");
  const body = document.getElementById("legal-content");
  if (title && body) {
    title.textContent = t(
      activeLegal === "privacy" ? "privacyTitle" : "termsTitle"
    );
    body.textContent = t(
      activeLegal === "privacy" ? "privacyBody" : "termsBody"
    );
  }
}
for (const kind of ["privacy", "terms"] as const)
  document.getElementById(`${kind}-open`)?.addEventListener("click", () => {
    activeLegal = kind;
    renderLegal();
    dialog?.setAttribute("aria-labelledby", "legal-title");
    dialog?.showModal();
  });
document.addEventListener(LANGUAGE_EVENT, () => {
  if (dialog?.open) renderLegal();
});
