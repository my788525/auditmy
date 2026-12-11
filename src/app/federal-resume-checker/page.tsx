import type { Metadata } from "next";
import Link from "next/link";
import { FederalCheckerTool } from "@/components/tools/FederalCheckerTool";

export const metadata: Metadata = {
  title: "Federal Resume Checker (USAJOBS)",
  description: "Audit your USAJOBS federal resume locally for hours/week, GS-grade/salary, supervisor info, MM/YYYY dates, and detail depth.",
  alternates: { canonical: "https://auditmy.cv/federal-resume-checker/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "AuditMyCV Federal Resume Checker",
      url: "https://auditmy.cv/federal-resume-checker/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What does USAJOBS require that private-sector resumes omit?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "USAJOBS federal resumes require hours worked per week, salary or GS-grade history, supervisor contact indicators, and exact Month/Year dates for every role.",
          },
        },
      ],
    },
  ],
};

export default function FederalResumeCheckerPage() {
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Federal Resume Checker (USAJOBS)</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          USAJOBS HR specialists disqualify applications missing mandatory OPM elements. This browser-local
          checker audits your federal resume for hours per week, salary or GS-grade history, supervisor indicators,
          Month/Year date formatting, and federal detail depth—without uploading sensitive career records.
        </p>
      </section>

      <FederalCheckerTool />

      <section className="text-sm text-slate-600 pt-2">
        <p>
          Read our USAJOBS verification rules in{" "}
          <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link>.
        </p>
      </section>
    </div>
  );
}
