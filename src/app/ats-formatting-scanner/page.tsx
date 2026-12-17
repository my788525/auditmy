import type { Metadata } from "next";
import Link from "next/link";
import { AtsScannerTool } from "@/components/tools/AtsScannerTool";
import {
  EDITORIAL_AUTHOR,
  EDITORIAL_REVIEWER,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/schema";

const CANONICAL_URL = "https://auditmy.cv/ats-formatting-scanner/";

export const metadata: Metadata = {
  title: "ATS Formatting Scanner — Check Workday, Greenhouse & Taleo Risks (2027)",
  description:
    "Free zero-upload ATS formatting scanner. Detects tab-aligned multi-columns, pipe tables, header/footer contact loss, PDF ligatures, and season dates locally.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: "ATS Formatting Scanner — Check Workday, Greenhouse & Taleo Risks (2027)",
    description:
      "Scan your resume locally in your browser for formatting hazards that scramble Workday, Greenhouse, and Taleo parsers.",
    url: CANONICAL_URL,
    type: "article",
    modifiedTime: "2026-12-17T00:00:00Z",
  },
};

const SOURCES = [
  {
    label: "U.S. Department of Labor (ODEP) — Accessible Electronic Document Design",
    url: "https://www.dol.gov/agencies/odep",
  },
  {
    label: "U.S. Equal Employment Opportunity Commission (EEOC) — AI & Algorithmic Fairness in Hiring",
    url: "https://www.eeoc.gov/ai",
  },
  {
    label: "USAJOBS Help Center — Federal Resume Formatting & Required Document Rules",
    url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/",
  },
  {
    label: "U.S. Office of Personnel Management (OPM) — Qualification Standards & Document Review",
    url: "https://www.opm.gov/policy-data-oversight/classification-qualifications/",
  },
  {
    label: "U.S. Bureau of Labor Statistics (BLS) — Occupational Outlook & Application Guidance",
    url: "https://www.bls.gov/ooh/",
  },
];

const FAQS = [
  {
    q: "Why do multi-column resumes fail Workday and Greenhouse ATS?",
    a: "Many ATS parsers extract text streams left-to-right across the full page width, interleaving sidebar skills with job history dates and titles into scrambled sentences.",
  },
  {
    q: "Why do PDF ligatures (ﬁ, ﬂ) and season dates lower ATS scores?",
    a: "Legacy parsers sometimes fail to normalize Unicode ligatures like 'ﬁ' back into 'fi', breaking keyword matching on words like 'financial' or 'workflow', while season dates like 'Summer 2024' fail automated tenure math.",
  },
  {
    q: "Does AuditMyCV upload my resume to a server?",
    a: "No. All formatting checks run deterministically in your browser with zero server uploads or third-party API calls.",
  },
];

export default function AtsFormattingScannerPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...buildWebApplicationSchema({
          name: "AuditMyCV ATS Formatting Scanner",
          description:
            "Browser-local ATS formatting diagnostic checking multi-column tabs, tables, headers/footers, PDF ligatures, and standard section headings.",
          path: "/ats-formatting-scanner/",
        }),
        dateModified: "2026-12-17",
        author: EDITORIAL_AUTHOR,
        reviewedBy: EDITORIAL_REVIEWER,
        citation: SOURCES.map((s) => s.url),
      },
      buildArticleSchema({
        headline: "ATS Formatting Scanner — Workday, Greenhouse & Taleo Parser Risk Check",
        description:
          "How deterministic formatting diagnostics detect silent ATS layout failures before application submission.",
        path: "/ats-formatting-scanner/",
        datePublished: "2026-12-11",
        dateModified: "2026-12-17",
        authorName: EDITORIAL_AUTHOR.name,
        authorUrl: EDITORIAL_AUTHOR.url,
        authorJobTitle: EDITORIAL_AUTHOR.jobTitle,
        reviewerName: EDITORIAL_REVIEWER.name,
        reviewerUrl: EDITORIAL_REVIEWER.url,
        reviewerJobTitle: EDITORIAL_REVIEWER.jobTitle,
        citations: SOURCES.map((s) => s.url),
      }),
      buildFaqSchema(FAQS),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "ATS Formatting Scanner", path: "/ats-formatting-scanner/" },
      ]),
    ],
  };

  return (
    <div className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="space-y-3">
        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-emerald-800">Updated: Dec 17, 2026</span>
          <span>·</span>
          <span>
            By{" "}
            <Link href="/about/#daniel-chen" className="text-emerald-700 underline font-medium">
              Daniel Chen
            </Link>
          </span>
          <span>·</span>
          <span>
            Reviewed by{" "}
            <Link href="/about/#rachel-holloway" className="text-emerald-700 underline font-medium">
              Rachel Holloway
            </Link>
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ATS Formatting Scanner</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg leading-relaxed">
          Scan your resume locally for layout hazards that scramble Workday, Greenhouse, and Taleo parsers—including
          tabbed multi-columns, pipe tables, header/footer artifacts, and PDF ligatures. Cross-check parser rules in
          our{" "}
          <Link href="/ats-parser-compatibility-matrix/" className="text-emerald-700 underline font-medium">
            2027 ATS Parser Compatibility Matrix
          </Link>{" "}
          and verify skill coverage with the{" "}
          <Link href="/jd-keyword-matcher/" className="text-emerald-700 underline font-medium">
            JD Keyword Matcher
          </Link>
          .
        </p>
      </section>

      <AtsScannerTool />

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">Worked Example: Fixing a 63/100 Multi-Column Draft</h2>
          <p className="text-sm text-slate-600">
            Below is an exact penalty breakdown from our deterministic engine (starting at 100 points) for a typical
            two-column Word export:
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-4 space-y-2 text-sm">
            <p className="font-bold text-rose-950">Before (Score: 63/100 — 3 Hazards)</p>
            <pre className="whitespace-pre-wrap font-mono text-xs text-rose-900 bg-white/80 p-3 rounded border border-rose-200">
{`Resume of Alex Rivera - Page 1 of 2
Experience
Operations Lead    05/2023 - Present
Managed fulfillment    SQL, Tableau
Summer 2022    Supply Chain Intern
Education
BS Supply Chain
Skills
Operations, Logistics`}
            </pre>
            <ul className="list-disc pl-5 text-xs text-rose-900 space-y-1">
              <li>
                <strong>MULTI_COLUMN (2 lines):</strong> <code className="font-mono">min(30, 15 + 2×2) = -19 pts</code>
              </li>
              <li>
                <strong>HEADER_FOOTER (1 match):</strong> <code className="font-mono">min(20, 8 + 1) = -9 pts</code>
              </li>
              <li>
                <strong>SEASON_DATES (1 match):</strong> <code className="font-mono">min(20, 8 + 1) = -9 pts</code>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-sm">
            <p className="font-bold text-emerald-950">After (Score: 100/100 — Parser-Safe)</p>
            <pre className="whitespace-pre-wrap font-mono text-xs text-emerald-950 bg-white/90 p-3 rounded border border-emerald-200">
{`Alex Rivera | rivera@example.com | (555) 019-2834
Experience
Operations Lead | 05/2023 - Present
- Managed regional fulfillment using SQL and Tableau.
Supply Chain Intern | 06/2022 - 08/2022
Education
BS Supply Chain Management
Skills
SQL, Tableau, Operations, Logistics`}
            </pre>
            <p className="text-xs text-emerald-900">
              Linear single-column flow, body-placed contact header, and <code className="font-mono">MM/YYYY</code>{" "}
              dates remove all 37 penalty points cleanly.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Penalty Weights &amp; Scope Boundaries</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            <li>
              <strong>High-risk structures</strong> (tabs/wide multi-column spaces, pipe tables): up to 30 pts deducted
              per rule.
            </li>
            <li>
              <strong>Medium-risk artifacts</strong> (header/footer strings, PDF ligatures{" "}
              <code className="font-mono text-xs">ﬁ/ﬂ</code>, decorative icons, season dates): up to 20 pts per rule.
            </li>
            <li>
              <strong>Boundary condition:</strong> Pasting plain text cannot detect image-only scanned PDFs or floating
              Word text boxes that drop out during copy-paste. To inspect raw binary PDF/DOCX layers, drop your file
              into the{" "}
              <Link href="/" className="text-emerald-700 underline font-medium">
                Local Audit Workspace
              </Link>
              .
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Authoritative Standards &amp; Sources</h2>
          <ul className="list-disc pl-5 text-sm space-y-1.5 text-slate-700">
            {SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <div key={faq.q} className="border-b border-slate-100 last:border-b-0 pb-3 last:pb-0">
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{faq.q}</h3>
              <p className="text-sm text-slate-700 mt-1">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="text-sm text-slate-600 flex flex-wrap gap-4 pt-1">
        <Link href="/methodology/" className="text-emerald-700 underline font-medium">
          Full Audit Methodology
        </Link>
        <Link href="/ats-resume-readability-audit/" className="text-emerald-700 underline font-medium">
          24-Hour Readability Checklist
        </Link>
        <Link href="/templates/" className="text-emerald-700 underline font-medium">
          Free ATS-Safe Templates
        </Link>
      </section>
    </div>
  );
}
