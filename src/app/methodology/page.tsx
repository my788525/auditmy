import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_AUTHOR, EDITORIAL_REVIEWER, buildArticleSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Methodology — Deterministic ATS & Federal Resume Scoring",
  description:
    "How AuditMyCV locally evaluates ATS formatting, JD keyword match, USAJOBS OPM elements, action verbs, and career gaps using transparent rules.",
  alternates: { canonical: "https://auditmy.cv/methodology/" },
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
    label: "U.S. Department of Labor (ODEP) — Digital & Accessible Hiring Practices",
    url: "https://www.dol.gov/agencies/odep",
  },
  {
    label: "U.S. Equal Employment Opportunity Commission (EEOC) — AI & Algorithmic Fairness in Hiring",
    url: "https://www.eeoc.gov/ai",
  },
  {
    label: "U.S. Bureau of Labor Statistics (BLS) — Occupational Outlook & Skills Reference",
    url: "https://www.bls.gov/ooh/",
  },
];

export default function MethodologyPage() {
  const schema = buildArticleSchema({
    headline: "AuditMyCV Methodology — Deterministic ATS & Federal Resume Scoring",
    description:
      "Explicit scoring formulas, parser hazard weights, keyword extraction logic, and federal OPM checklist rules used in AuditMyCV.",
    path: "/methodology/",
    datePublished: "2026-12-11",
    dateModified: "2026-12-17",
    authorName: EDITORIAL_AUTHOR.name,
    authorUrl: EDITORIAL_AUTHOR.url,
    authorJobTitle: EDITORIAL_AUTHOR.jobTitle,
    reviewerName: EDITORIAL_REVIEWER.name,
    reviewerUrl: EDITORIAL_REVIEWER.url,
    reviewerJobTitle: EDITORIAL_REVIEWER.jobTitle,
    citations: SOURCES.map((s) => s.url),
  });

  return (
    <article className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="space-y-2 border-b border-slate-200 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          E-E-A-T · Deterministic Scoring Specification
        </p>
        <h1 className="text-3xl font-bold text-slate-900">AuditMyCV Methodology</h1>
        <p className="text-sm text-slate-600">
          By{" "}
          <Link href="/about/#daniel-chen" className="text-emerald-700 underline font-medium">
            Daniel Chen
          </Link>{" "}
          · Reviewed by{" "}
          <Link href="/about/#rachel-holloway" className="text-emerald-700 underline font-medium">
            Rachel Holloway
          </Link>{" "}
          · Updated: Dec 17, 2026
        </p>
      </header>

      <p className="text-slate-700 leading-relaxed">
        All five AuditMyCV diagnostic tools run deterministically in your browser. No black-box LLM scoring or
        server-side storage is used: identical input text always produces the exact same diagnostic score and rule
        trace. See our{" "}
        <Link href="/editorial-policy/" className="text-emerald-700 underline font-medium">
          Editorial Policy
        </Link>{" "}
        for review cycles and correction procedures.
      </p>

      <section className="space-y-2 bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-xl font-semibold text-slate-900">1. ATS Formatting Scanner</h2>
        <p className="text-slate-700 leading-relaxed">
          Starts at <strong>100 points</strong> and subtracts deterministic penalties for structural patterns that
          scramble Workday, Greenhouse, iCIMS, and Taleo parsers:
        </p>
        <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
          <li>
            <strong>High-severity hazards</strong> (tab/wide-space multi-column alignment, pipe/ASCII tables):{" "}
            <code className="font-mono text-xs">min(30, 15 + 2 × count)</code> points each.
          </li>
          <li>
            <strong>Medium-severity hazards</strong> (page header/footer artifacts, PDF ligatures{" "}
            <code className="font-mono text-xs">ﬁ/ﬂ/ﬀ</code>, non-ASCII icons, season-based dates such as &ldquo;Summer
            2024&rdquo;): <code className="font-mono text-xs">min(20, 8 + count)</code> points each.
          </li>
          <li>
            <strong>Low-severity hazards</strong> (missing standard Experience, Education, or Skills headings):{" "}
            <code className="font-mono text-xs">5 × missingCount</code> points.
          </li>
        </ul>
      </section>

      <section className="space-y-2 bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-xl font-semibold text-slate-900">2. JD Keyword Matcher</h2>
        <p className="text-slate-700 leading-relaxed">
          Tokenizes the pasted job description (preserving technical tokens containing <code className="font-mono text-xs">+</code>,{" "}
          <code className="font-mono text-xs">#</code>, <code className="font-mono text-xs">.</code>,{" "}
          <code className="font-mono text-xs">/</code>, and <code className="font-mono text-xs">-</code>), removes
          high-frequency English and HR filler stop words, ranks the top 35 weighted terms by frequency, and computes{" "}
          <code className="font-mono text-xs">round(matched / total × 100)</code>.
        </p>
      </section>

      <section className="space-y-2 bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-xl font-semibold text-slate-900">3. Federal Resume Checker (USAJOBS / OPM)</h2>
        <p className="text-slate-700 leading-relaxed">
          Evaluates 6 equal-weight binary checks aligned with USAJOBS and OPM qualification standards:{" "}
          <code className="font-mono text-xs">hours/week</code> notation, salary or GS-grade level, supervisor/reference
          indicator, Month/Year date formatting, federal narrative depth (600+ words unless capped at 2 pages by the
          specific JOA), and absence of prohibited PII (SSN or date of birth).
        </p>
      </section>

      <section className="space-y-2 bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-xl font-semibold text-slate-900">4. Impact Verb Auditor &amp; 5. Career Gap Framer</h2>
        <p className="text-slate-700 leading-relaxed">
          The{" "}
          <Link href="/impact-verb-auditor/" className="text-emerald-700 underline">
            Impact Verb Auditor
          </Link>{" "}
          flags weak passive openers (&ldquo;responsible for&rdquo;, &ldquo;helped with&rdquo;, &ldquo;worked on&rdquo;)
          and unquantified bullets lacking numeric metrics. The{" "}
          <Link href="/career-gap-framer/" className="text-emerald-700 underline">
            Career Gap Framer
          </Link>{" "}
          checks Month/Year timeline continuity, neutral framing, and EEOC medical-privacy guardrails.
        </p>
      </section>

      <section className="space-y-2 bg-slate-100 border border-slate-200 rounded-xl p-5">
        <h2 className="text-lg font-semibold text-slate-900">Primary Regulatory &amp; Official Sources</h2>
        <ul className="list-disc pl-5 text-sm space-y-1.5 text-slate-700">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
