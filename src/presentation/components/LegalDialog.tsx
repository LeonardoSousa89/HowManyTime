"use client";
import { useEffect, useRef } from "react";
import { useApp } from "../hooks/use-app";
export function LegalDialog() {
  const { legal, setLegal, t } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (legal && node && !node.open) node.showModal();
    if (!legal && node?.open) node.close();
  }, [legal]);
  return (
    <dialog
      ref={dialog}
      id="legal-dialog"
      aria-labelledby="legal-title"
      onClose={() => setLegal(null)}
      className="m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-xl rounded-2xl border border-ink/10 bg-paper p-7 text-ink backdrop:bg-ink/50"
    >
      <h2 id="legal-title" className="font-display text-2xl font-bold">
        {t(legal === "terms" ? "termsTitle" : "privacyTitle")}
      </h2>
      <p
        id="legal-content"
        className="mt-4 whitespace-pre-line text-sm leading-7 text-muted"
      >
        {t(legal === "terms" ? "termsBody" : "privacyBody")}
      </p>
      <form method="dialog">
        <button className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm text-white">
          {t("s107")}
        </button>
      </form>
    </dialog>
  );
}
