import type { Feedback, FeedbackRepository } from "../domain/feedback";
import { validateFeedback } from "../domain/feedback";

/** Lazy adapter: no Firebase SDK, auth or network request until explicit submission. */
export class FirestoreFeedbackRepository implements FeedbackRepository {
  async save(feedback: Feedback): Promise<void> {
    const validated = validateFeedback(feedback);
    const { persistFeedback } = await import("./firestore-operations");
    await persistFeedback(validated);
  }
}
