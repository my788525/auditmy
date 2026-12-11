import type { Metadata } from 'next';

export interface Faq {
  question: string;
  answer: string;
}

interface FaqBlockProps {
  faqs: Faq[];
  /** Used to namespace the JSON-LD @id so multiple pages don't collide. */
  pageId: string;
}

/**
 * Independent FAQ section targeting Google's "People Also Ask" feature.
 * Renders as collapsible <details> panels plus a matching JSON-LD schema for
 * rich-result eligibility.
 */
export function FaqBlock({ faqs, pageId }: FaqBlockProps) {
  if (!faqs || faqs.length === 0) return null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <section className="not-prose my-10">
      <h2 className="mb-6 text-2xl font-bold text-text">
        Frequently Asked Questions
      </h2>
      <div className="space-y-3">
        {faqs.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-lg border border-border bg-background/60 p-4 [&_summary]:cursor-pointer"
          >
            <summary className="font-medium text-text list-none flex items-center justify-between">
              <span>{faq.question}</span>
              <span className="ml-3 text-text-muted transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm text-text-muted">{faq.answer}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        data-page-id={pageId}
      />
    </section>
  );
}

export function faqMetadata(faqs: Faq[]): Metadata {
  return {
    other: {
      'faq:count': String(faqs.length),
    },
  };
}
