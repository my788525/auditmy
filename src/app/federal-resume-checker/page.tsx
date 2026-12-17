import type { Metadata } from "next";
import Link from "next/link";
import { FederalCheckerTool } from "@/components/tools/FederalCheckerTool";
import {
  EDITORIAL_AUTHOR,
  EDITORIAL_REVIEWER,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/schema";

const CANONICAL_URL = "https://auditmy.cv/federal-resume-checker/";

export const metadata: Metadata = {
  title: "Federal Resume Checker for USAJOBS (2027 OPM Compliance Audit)",
  description:
    "Audit your USAJOBS federal resume locally for hours/week, GS-grade & salary history, supervisor contact, MM/YYYY dates, and prohibited PII. Zero uploads.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: "Federal Resume Checker for USAJOBS (2027 OPM Compliance Audit)",
    description:
      "Verify mandatory USAJOBS & OPM federal resume elements locally in your browser without uploading sensitive records.",
    url: CANONICAL_URL,
    type: "article",
    modifiedTime: "2026-12-17T00:00:00Z",
  },
};

const SOURCES = [
  {
    label: "USAJOBS Help Center — What to Include in a Federal Resume",
    url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/",
  },
  {
    label: "U.S. Office of Personnel Management (OPM) — General Schedule Qualification Policies",
    url: "https://www.opm.gov/policy-data-oversight/classification-qualifications/general-schedule-qualification-policies/",
  },
  {
    label: "U.S. Office of Personnel Management (OPM) — General Schedule Qualification Standards",
    url: "https://www.opm.gov/policy-data-oversight/classification-qualifications/general-schedule-qualification-standards/",
  },
  {
    label: "U.S. Department of Labor (VETS) — Federal Employment & Veterans' Preference Guidance",
    url: "https://www.dol.gov/agencies/vets",
  },
  {
    label: "U.S. Bureau of Labor Statistics (BLS) — Federal Employment & Occupational Classifications",
    url: "https://www.bls.gov/ooh/",
  },
];

const FAQS = [
  {
    q: "What does USAJOBS require that private-sector resumes omit?",
    a: "USAJOBS federal resumes require hours worked per week (e.g., 40 hours/week), salary or GS-grade history, supervisor contact indicators, and exact Month/Year dates for every role.",
  },
  {
    q: "Should I include my SSN or date of birth on a USAJOBS resume?",
    a: "No. USAJOBS explicitly warns applicants never to include a Social Security Number, date of birth, or personal photos on federal resumes.",
  },
  {
    q: "How long should a federal resume be under 2026–2027 OPM guidance?",
    a: "Always check the specific Job Opportunity Announcement (JOA). While traditional federal resumes run 3–5 pages (600+ words) to prove 52-week specialized experience, newer OPM/agency announcements increasingly enforce a strict 2-page cap.",
  },
];

export default function FederalResumeCheckerPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...buildWebApplicationSchema({
          name: "AuditMyCV Federal Resume Checker",
          description:
            "Browser-local USAJOBS and OPM federal resume compliance checker for hours/week, GS-grade/salary, supervisor info, dates, and PII.",
          path: "/federal-resume-checker/",
        }),
        dateModified: "2026-12-17",
        author: EDITORIAL_REVIEWER,
        reviewedBy: EDITORIAL_AUTHOR,
        citation: SOURCES.map((s) => s.url),
      },
      buildArticleSchema({
        headline: "Federal Resume Checker (USAJOBS) — 2027 OPM Compliance Audit",
        description:
          "Deterministic 6-point verification of mandatory USAJOBS resume fields and prohibited PII exclusions.",
        path: "/federal-resume-checker/",
        datePublished: "2026-12-11",
        dateModified: "2026-12-17",
        authorName: EDITORIAL_REVIEWER.name,
        authorUrl: EDITORIAL_REVIEWER.url,
        authorJobTitle: EDITORIAL_REVIEWER.jobTitle,
        reviewerName: EDITORIAL_AUTHOR.name,
        reviewerUrl: EDITORIAL_AUTHOR.url,
        reviewerJobTitle: EDITORIAL_AUTHOR.jobTitle,
        citations: SOURCES.map((s) => s.url),
      }),
      buildFaqSchema(FAQS),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Federal Resume Checker", path: "/federal-resume-checker/" },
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
            <Link href="/about/#rachel-holloway" className="text-emerald-700 underline font-medium">
              Rachel Holloway
            </Link>
          </span>
          <span>·</span>
          <span>
            Reviewed by{" "}
            <Link href="/about/#daniel-chen" className="text-emerald-700 underline font-medium">
              Daniel Chen
            </Link>
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Federal Resume Checker (USAJOBS)</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg leading-relaxed">
          USAJOBS HR specialists rate packets Ineligible if OPM-mandatory fields—such as{" "}
          <code className="font-mono text-xs">hours/week</code>, GS-grade or salary, supervisor contact, and exact{" "}
          <code className="font-mono text-xs">MM/YYYY</code> dates—are omitted. Review key differences in our{" "}
          <Link href="/federal-vs-private-resume-rules/" className="text-emerald-700 underline font-medium">
            Federal vs. Private-Sector Resume Rules
          </Link>{" "}
          and{" "}
          <Link href="/guides/usajobs-federal-resume-format-guide/" className="text-emerald-700 underline font-medium">
            USAJOBS Federal Resume Format Guide
          </Link>
          .
        </p>
      </section>

      <FederalCheckerTool />

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Worked Example: GS-0343-12 Management &amp; Program Analyst Header Fix
        </h2>
        <p className="text-sm text-slate-700">
          Under OPM 52-week Time-in-Grade and Specialized Experience review, HR specialists cannot assume full-time
          status from a job title alone. Compare how our 6-check engine scores each entry:
        </p>
        <div className="grid gap-4 md:grid-cols-2 text-sm">
          <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-4 space-y-2">
            <p className="font-bold text-rose-950">Disqualified Private-Style Entry (33% — 2/6 Passed)</p>
            <pre className="whitespace-pre-wrap font-mono text-xs text-rose-900 bg-white/80 p-3 rounded border border-rose-200">
{`Program Analyst, Acme Federal Advisory (03/2023 - 12/2026)
- Led $4.2M agency compliance audit and workflow redesign.`}
            </pre>
            <p className="text-xs text-rose-900">
              Fails <strong>Hours/Week</strong> (cannot verify 52 weeks full-time credit), <strong>Salary/Grade</strong>,{" "}
              <strong>Supervisor Contact</strong>, and <strong>Detail Depth</strong>.
            </p>
          </div>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
            <p className="font-bold text-emerald-950">OPM-Compliant USAJOBS Entry (100% — 6/6 Passed)</p>
            <pre className="whitespace-pre-wrap font-mono text-xs text-emerald-950 bg-white/90 p-3 rounded border border-emerald-200">
{`Management & Program Analyst | GS-0343-11 | $82,764/yr
03/2023 - 12/2026 | 40 hours/week
Supervisor: Marcus Vance, (202) 555-0148 (May contact: Yes)
- Specialized Experience: Executed GAO-aligned internal controls... [600+ words across roles, zero SSN/DOB PII]`}
            </pre>
            <p className="text-xs text-emerald-900">
              Passes all 6 deterministic OPM/USAJOBS checks with clear Time-in-Grade proof.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">6-Check Scoring &amp; JOA Boundary Rule</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            <li>
              <strong>Equal 1/6 weighting:</strong> Hours/week, salary or GS-grade, supervisor/reference, Month/Year
              dates, 600+ word narrative depth, and zero prohibited SSN/DOB PII.
            </li>
            <li>
              <strong>2-Page JOA Exception:</strong> If a specific USAJOBS announcement states a hard 2-page resume
              limit, prioritize concise 2-page formatting over hitting 600+ words while keeping{" "}
              <code className="font-mono text-xs">hours/week</code>, dates, and salary/grade intact.
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Official USAJOBS &amp; OPM Sources</h2>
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
          Federal Scoring Methodology
        </Link>
        <Link href="/federal/gs-0343-management-analyst/" className="text-emerald-700 underline font-medium">
          GS-0343 Management Analyst Checklist
        </Link>
        <Link href="/templates/" className="text-emerald-700 underline font-medium">
          USAJOBS OPM Template (.RTF)
        </Link>
      </section>
    </div>
  );
}
