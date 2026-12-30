// Server Component — NEVER add 'use client' so Googlebot & AI crawlers see JSON-LD in raw HTML.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escape '<' as '\u003c' to prevent XSS and avoid breaking JSON-LD when math/exam text contains '<'
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
