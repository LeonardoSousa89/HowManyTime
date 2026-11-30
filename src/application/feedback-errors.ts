export type FeedbackFailure =
  | "configuration"
  | "permission"
  | "network"
  | "unknown";
/** Classify provider codes, never mistake an administration error for connectivity. */
export function feedbackFailure(error: unknown): FeedbackFailure {
  const value =
    error && typeof error === "object"
      ? (error as { code?: unknown; message?: unknown })
      : {};
  const code = String(value.code ?? "").toLowerCase();
  const message = String(value.message ?? "").toLowerCase();
  if (
    [
      "not-found",
      "firestore/not-found",
      "failed-precondition",
      "firestore/failed-precondition",
      "auth/configuration-not-found",
      "auth/operation-not-allowed",
      "auth/admin-restricted-operation",
      "auth/invalid-api-key",
      "auth/unauthorized-domain",
    ].includes(code) ||
    /configuration_not_found|operation_not_allowed|firebase configuration missing/.test(
      message,
    )
  )
    return "configuration";
  if (
    [
      "permission-denied",
      "firestore/permission-denied",
      "unauthenticated",
      "firestore/unauthenticated",
    ].includes(code) ||
    code.startsWith("appcheck/")
  )
    return "permission";
  if (
    [
      "auth/network-request-failed",
      "unavailable",
      "firestore/unavailable",
      "deadline-exceeded",
    ].includes(code)
  )
    return "network";
  return "unknown";
}
