import type { Metadata } from "next";
import Link from "next/link";
import { CareerGapTool } from "@/components/tools/CareerGapTool";

export const metadata: Metadata = {
  title: "Career Gap Framer",
  description: "Check layoff and career-gap resume phrasing locally for ATS date continuity and recruiter clarity.",
  alternates: { canonical: "https://auditmy.cv/career-gap-framer/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "AuditMyCV Career Gap Framer",
      url: "https://auditmy.cv/career-gap-framer/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How should I list a layoff or career break on an ATS resume?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Include explicit Month/Year dates and a brief, neutral label such as 'Career Break — Professional Development' or 'Role Eliminated (Company Restructuring)' to preserve ATS timeline continuity.",
          },
        },
      ],
    },
  ],
};

export default function CareerGapFramerPage() {
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Career Gap Framer</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          The Career Gap Framer audits how you present a layoff, sabbatical, or caregiving break on your resume.
          It checks locally for Month/Year timeline continuity, neutral ATS-friendly labels, and red-flag wording—so
          recruiters see clarity without your personal history leaving your browser.
        </p>
      </section>

      <CareerGapTool />

      <section className="bg-white border border-slate-200 rounded-xl p-4 text-sm text-slate-700 space-y-2">
        <p className="font-semibold text-slate-900">Related Career &amp; Compensation Planning Tools</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Estimating net take-home pay for your next offer? Use{" "}
            <a href="https://paycalcfig.com/" className="text-emerald-700 underline" target="_blank" rel="noopener">
              PayCalcFig Take-Home Pay Calculators
            </a>.
          </li>
          <li>
            Renewing a state credential during a career transition? Check{" "}
            <a href="https://licensefig.com/" className="text-emerald-700 underline" target="_blank" rel="noopener">
              LicenseFig State Licensing Guides
            </a>.
          </li>
          <li>
            Review our scoring rules on the{" "}
            <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link> page.
          </li>
        </ul>
      </section>
    </div>
  );
}
