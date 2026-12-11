import type { Metadata } from "next";
import Link from "next/link";
import { ImpactVerbTool } from "@/components/tools/ImpactVerbTool";

export const metadata: Metadata = {
  title: "Impact Verb Auditor",
  description: "Flag weak passive verbs and unquantified resume bullet points locally in your browser.",
  alternates: { canonical: "https://auditmy.cv/impact-verb-auditor/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "AuditMyCV Impact Verb Auditor",
      url: "https://auditmy.cv/impact-verb-auditor/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Why should I replace 'Responsible for' on my resume?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Passive phrases like 'Responsible for' describe duties rather than outcomes. Starting bullets with strong action verbs and adding numbers, percentages, or dollar metrics proves measurable impact.",
          },
        },
      ],
    },
  ],
};

export default function ImpactVerbAuditorPage() {
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Impact Verb Auditor</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          The Impact Verb Auditor scans your resume bullet points locally to flag weak passive openers (such as
          &ldquo;responsible for&rdquo; or &ldquo;helped with&rdquo;) and unquantified lines lacking numbers,
          percentages, or dollar amounts. Strengthen every bullet before submitting—with zero server uploads.
        </p>
      </section>

      <ImpactVerbTool />

      <section className="text-sm text-slate-600 pt-2">
        <p>
          Learn how bullet scoring works in our{" "}
          <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link>.
        </p>
      </section>
    </div>
  );
}
