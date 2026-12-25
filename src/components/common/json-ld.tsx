import { serializeJsonLd } from "@/features/website";

export interface JsonLdProps {
  data: Record<string, unknown> | null | undefined;
}

/**
 * Server Component emitting safely escaped Schema.org JSON-LD.
 * Uses `serializeJsonLd()` to escape `<`, `>`, `&`, `\u2028`, and `\u2029`.
 */
export function JsonLd({ data }: JsonLdProps) {
  if (!data) {
    return null;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
