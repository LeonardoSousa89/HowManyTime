"use client";
import { useEffect, useRef } from "react";
import { useApp } from "../hooks/use-app";
import type { MobileInterest } from "../../domain/feedback";
export function FeedbackDialog() {
  const { review, reviewDispatch, message, handleReview } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (review.open && !node.open) node.showModal();
    if (!review.open && node.open) node.close();
  }, [review.open]);
  useEffect(() => {
    if (review.status && review.phase !== "sending") status.current?.focus();
  }, [review.status, review.phase]);
  return (
    <dialog
      ref={dialog}
      id="feedback-dialog"
      aria-labelledby="feedback-title"
      aria-describedby="feedback-intro"
      onClose={() => reviewDispatch({ type: "closed" })}
      className="m-auto max-h-[90vh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border border-ink/10 bg-paper p-6 text-ink shadow-xl backdrop:bg-ink/50 sm:p-8"
    >
      <h2 id="feedback-title" className="font-display text-2xl font-bold">
        {message("title")}
      </h2>
      <p id="feedback-intro" className="mt-2 text-sm text-muted">
        {message("intro")}
      </p>
      <form
        id="feedback-form"
        onSubmit={(event) => void handleReview(event)}
        className="mt-6 space-y-5"
      >
        <fieldset disabled={review.phase === "sent"}>
          <legend className="text-sm font-semibold">{message("rating")}</legend>
          <div className="mt-2 flex gap-3">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  required
                  checked={review.rating === value}
                  onChange={() =>
                    reviewDispatch({ type: "ratingChanged", value })
                  }
                  aria-label={message("stars").replace(
                    "{count}",
                    String(value),
                  )}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="inline-block rounded-md text-4xl text-muted peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2"
                >
                  {value <= review.rating ? "★" : "☆"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label
            htmlFor="feedback-experience"
            className="block text-sm font-semibold"
          >
            {message("experience")}
          </label>
          <textarea
            id="feedback-experience"
            name="experience"
            rows={3}
            maxLength={1000}
            required
            disabled={review.phase === "sent"}
            value={review.experience}
            onChange={(event) =>
              reviewDispatch({
                type: "experienceChanged",
                value: event.target.value,
              })
            }
            placeholder={message("placeholder")}
            className="mt-2 w-full rounded-xl border border-ink/20 bg-white p-3 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="feedback-mobile"
            className="block text-sm font-semibold"
          >
            {message("mobile")}
          </label>
          <select
            id="feedback-mobile"
            name="mobile"
            required
            disabled={review.phase === "sent"}
            value={review.mobile}
            onChange={(event) =>
              reviewDispatch({
                type: "mobileChanged",
                value: event.target.value as MobileInterest | "",
              })
            }
            className="mt-2 w-full rounded-xl border border-ink/20 bg-white p-3 text-sm"
          >
            <option value=""></option>
            {(["yes", "no", "maybe"] as const).map((value) => (
              <option key={value} value={value}>
                {message(value)}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs leading-5 text-muted">{message("privacy")}</p>
        <p
          ref={status}
          id="feedback-status"
          role="status"
          aria-live="polite"
          tabIndex={-1}
          className="text-sm font-semibold"
        >
          {review.status ? message(review.status) : ""}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            id="feedback-close"
            type="button"
            onClick={() => reviewDispatch({ type: "closed" })}
            className="rounded-xl border border-ink/20 px-4 py-3 text-sm"
          >
            {message(review.phase === "sent" ? "close" : "skip")}
          </button>
          <button
            id="feedback-submit"
            type="submit"
            disabled={review.phase !== "idle"}
            className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {message(review.phase === "sending" ? "sending" : "submit")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
