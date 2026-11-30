import type { Language } from "../shared/i18n/locale";

export type Rating = 1 | 2 | 3 | 4 | 5;
export type MobileInterest = "yes" | "no" | "maybe";
export interface Feedback {
  readonly rating: Rating;
  readonly experience: string;
  readonly mobileInterest: MobileInterest;
  readonly language: Language;
  readonly locale: string;
}
export interface FeedbackRepository {
  save(feedback: Feedback): Promise<void>;
}
export function validateFeedback(feedback: Feedback): Feedback {
  if (
    !Number.isInteger(feedback.rating) ||
    feedback.rating < 1 ||
    feedback.rating > 5 ||
    !["yes", "no", "maybe"].includes(feedback.mobileInterest) ||
    !["pt", "en", "es", "ja", "fr", "de"].includes(feedback.language) ||
    !feedback.experience.trim() ||
    feedback.experience.trim().length > 1000 ||
    !feedback.locale ||
    feedback.locale.length > 100
  )
    throw new Error("Invalid feedback");
  return {
    rating: feedback.rating,
    experience: feedback.experience.trim(),
    mobileInterest: feedback.mobileInterest,
    language: feedback.language,
    locale: feedback.locale,
  };
}
