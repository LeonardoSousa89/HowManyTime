"use client";
import { useEffect } from "react";
import copy from "../../shared/i18n/seo.json";
import { canonicalUrl, createStructuredData } from "../../infrastructure/seo";
import { useApp } from "../hooks/use-app";
export function SeoContext() {
  const { selection } = useApp();
  const content = copy[selection.language];
  useEffect(() => {
    document.title = content.title;
    const schema = document.getElementById("howmanytime-schema");
    if (schema)
      schema.textContent = JSON.stringify(
        createStructuredData(selection.language),
      );
    const values: Record<string, string> = {
      description: content.description,
      "og:title": content.title,
      "og:description": content.description,
      "og:url": canonicalUrl(selection.language),
      "og:locale": content.ogLocale,
      "twitter:title": content.title,
      "twitter:description": content.description,
    };
    for (const [key, value] of Object.entries(values))
      document
        .querySelector(
          `meta[${key.includes(":") && !key.startsWith("twitter") ? "property" : "name"}="${key}"]`,
        )
        ?.setAttribute("content", value);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", canonicalUrl(selection.language));
  }, [content, selection.language]);
  return (
    <section
      id="seo-context"
      aria-labelledby="seo-context-title"
      className="border-t border-ink/10 py-10"
    >
      <h2
        id="seo-context-title"
        className="font-display text-2xl font-semibold tracking-tight"
      >
        {content.heading}
      </h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">
        {content.body}
      </p>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
        {content.context}
      </p>
      <p className="mt-5 text-xs leading-6 text-muted">
        {content.ownerLabel}{" "}
        <a
          href="https://leonardosousa.dev.br/"
          rel="author"
          className="underline underline-offset-4"
        >
          Leonardo Sousa
        </a>
        . {content.contactLabel}:{" "}
        <a
          href="mailto:contato@leonardodousa.dev.br"
          className="underline underline-offset-4"
        >
          contato@leonardodousa.dev.br
        </a>{" "}
        ·{" "}
        <a href="tel:+5571996187965" className="underline underline-offset-4">
          +55 71 99618-7965
        </a>
      </p>
    </section>
  );
}
