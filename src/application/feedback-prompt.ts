export const CALCULATION_COMPLETED = "howmanytime:calculationcompleted";
export const FEEDBACK_PROMPT_KEY = "howmanytime.feedback.sent.v1";
export const FEEDBACK_ELIGIBLE_KEY = "howmanytime.feedback.eligible.v1";
type PromptStorage = Pick<Storage, "getItem" | "setItem">;
/** One prompt per page load, suppressed on later visits only after confirmed delivery. */
export class FeedbackPrompt {
  private claimed = false;
  constructor(private readonly storage: () => PromptStorage) {}
  canPromptOnVisit(): boolean {
    try {
      return (
        !this.storage().getItem(FEEDBACK_PROMPT_KEY) &&
        Boolean(
          this.storage().getItem(FEEDBACK_ELIGIBLE_KEY) ||
          this.storage().getItem("howmanytime.feedback.prompt.v1"),
        )
      );
    } catch {
      return false;
    }
  }
  claim(): boolean {
    if (this.claimed) return false;
    this.claimed = true;
    try {
      if (this.storage().getItem(FEEDBACK_PROMPT_KEY)) return false;
      this.storage().setItem(FEEDBACK_ELIGIBLE_KEY, "used");
    } catch {
      /* storage unavailable: retain the visit-level marker */
    }
    return true;
  }
  markSent(): void {
    this.claimed = true;
    try {
      this.storage().setItem(FEEDBACK_PROMPT_KEY, "sent");
    } catch {
      /* this visit remains suppressed */
    }
  }
}
