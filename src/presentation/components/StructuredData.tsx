import { createStructuredData } from "../../infrastructure/seo";
import type { Language } from "../../shared/i18n/locale";
export function StructuredData({ language }: { language: Language }) {
  return (
    <script
      id="howmanytime-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(createStructuredData(language)).replace(
          /</g,
          "\\u003c",
        ),
      }}
    />
  );
}
