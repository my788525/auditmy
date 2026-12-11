import type { Metadata } from "next";
import Link from "next/link";
import { JdMatcherTool } from "@/components/tools/JdMatcherTool";

export const metadata: Metadata = {
  title: "JD Keyword Matcher",
  description: "Compare your resume against any job description 100% locally in your browser to find hard-skill match rate and missing keywords.",
  alternates: { canonical: "https://auditmy.cv/jd-keyword-matcher/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "AuditMyCV JD Keyword Matcher",
      url: "https://auditmy.cv/jd-keyword-matcher/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is a good JD keyword match rate for ATS?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Aim for 65% to 80% coverage of core hard skills and domain terms mentioned in the job description without keyword stuffing.",
          },
        },
      ],
    },
  ],
};

export default function JdKeywordMatcherPage() {
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">JD Keyword Matcher</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          The JD Keyword Matcher compares your resume against a target job description locally in your browser. It
          extracts high-signal hard skills and domain terms, calculates your coverage percentage, and lists missing
          keywords so you can tailor your bullets before applying—with zero server uploads.
        </p>
      </section>

      <JdMatcherTool />

      <section className="text-sm text-slate-600 pt-2">
        <p>
          See how keywords are tokenized in our{" "}
          <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link>.
        </p>
      </section>
    </div>
  );
}
