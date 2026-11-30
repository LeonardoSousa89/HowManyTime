import type { MobileInterest } from "../domain/feedback";
type FeedbackMessage =
  | "invalid"
  | "thanks"
  | "error"
  | "configurationError"
  | "permissionError"
  | "networkError";
export interface FeedbackState {
  readonly rating: number;
  readonly experience: string;
  readonly mobile: MobileInterest | "";
  readonly status: FeedbackMessage | null;
  readonly phase: "idle" | "sending" | "sent";
  readonly open: boolean;
}
export const initialFeedbackState: FeedbackState = {
  rating: 0,
  experience: "",
  mobile: "",
  status: null,
  phase: "idle",
  open: false,
};
export type FeedbackAction =
  | { type: "opened" }
  | { type: "closed" }
  | { type: "ratingChanged"; value: number }
  | { type: "experienceChanged"; value: string }
  | { type: "mobileChanged"; value: MobileInterest | "" }
  | { type: "invalid" }
  | { type: "sending" }
  | { type: "confirmed" }
  | { type: "failed"; message: FeedbackMessage };
export function feedbackReducer(
  state: FeedbackState,
  action: FeedbackAction,
): FeedbackState {
  switch (action.type) {
    case "opened":
      return { ...state, open: true };
    case "closed":
      return { ...state, open: false };
    case "ratingChanged":
      return { ...state, rating: action.value };
    case "experienceChanged":
      return { ...state, experience: action.value };
    case "mobileChanged":
      return { ...state, mobile: action.value };
    case "invalid":
      return { ...state, status: "invalid" };
    case "sending":
      return { ...state, phase: "sending", status: null };
    case "confirmed":
      return { ...state, phase: "sent", status: "thanks" };
    case "failed":
      return { ...state, phase: "idle", status: action.message };
  }
}
