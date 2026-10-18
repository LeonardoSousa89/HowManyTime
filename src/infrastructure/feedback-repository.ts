import type { Feedback, FeedbackRepository } from '../domain/feedback.js';
import { validateFeedback } from '../domain/feedback.js';

/** Lazy adapter: no Firebase SDK, auth or network request until explicit submission. */
export class FirestoreFeedbackRepository implements FeedbackRepository {
 async save(feedback: Feedback): Promise<void> {
  const validated = validateFeedback(feedback);
  const { persistFeedback } = await import('./firestore-operations.js');
  await persistFeedback(validated);
 }
}
