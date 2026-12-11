import type { Metadata } from "next";
import Link from "next/link";
import { AtsScannerTool } from "@/components/tools/AtsScannerTool";

export const metadata: Metadata = {
  title: "ATS Formatting Scanner",
  description: "Free zero-upload ATS formatting scanner for Workday and Greenhouse. Detects multi-column tabs, tables, headers/footers, and special characters.",
  alternates: { canonical: "https://auditmy.cv/ats-formatting-scanner/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "AuditMyCV ATS Formatting Scanner",
      url: "https://auditmy.cv/ats-formatting-scanner/",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Why do multi-column resumes fail Workday and Greenhouse ATS?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Many ATS parsers read text left-to-right across the entire page width, scrambling multi-column or table layouts into unreadable sentences.",
          },
        },
        {
          "@type": "Question",
          name: "Does AuditMyCV upload my resume to a server?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. All formatting checks run 100% locally in your browser with zero server uploads.",
          },
        },
      ],
    },
  ],
};

export default function AtsFormattingScannerPage() {
  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ATS Formatting Scanner</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          An ATS formatting scanner checks your resume locally for layout hazards that break Workday, Greenhouse,
          and Taleo parsers—including tab-aligned multi-columns, pipe tables, page header/footer artifacts, and
          non-ASCII symbols. Paste your text below to get an instant score and fix list without uploading data.
        </p>
      </section>

      <AtsScannerTool />

      <section className="text-sm text-slate-600 space-y-2 pt-2">
        <p>
          Review how we score formatting hazards in our{" "}
          <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link>.
        </p>
      </section>
    </div>
  );
}
