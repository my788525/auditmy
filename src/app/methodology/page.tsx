import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How AuditMyCV locally evaluates ATS formatting, JD keyword match, USAJOBS elements, action verbs, and career gaps.",
  alternates: { canonical: "https://auditmy.cv/methodology/" },
};

export default function MethodologyPage() {
  return (
    <article className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">AuditMyCV Methodology</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        All five AuditMyCV diagnostic tools run deterministically in your browser. No AI black-box scoring or
        server-side storage is used.
      </p>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">1. ATS Formatting Scanner</h2>
        <p className="text-slate-700">
          Detects structural patterns that commonly break Workday, Greenhouse, and Taleo parsers: tab-delimited
          multi-column text, pipe/ASCII table borders, non-standard Unicode bullets or emojis, and missing standard
          section headers.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">2. JD Keyword Matcher</h2>
        <p className="text-slate-700">
          Tokenizes the pasted job description, filters common English stop words, extracts high-signal hard skills
          and domain terms, and computes exact/stemmed match coverage against your resume text.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">3. Federal Resume Checker (USAJOBS)</h2>
        <p className="text-slate-700">
          Checks for OPM/USAJOBS-recommended elements: hours per week, salary/GS-grade history, supervisor/reference
          indicators, month-year date ranges, and federal-appropriate detail depth.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">4. Impact Verb Auditor</h2>
        <p className="text-slate-700">
          Scans bullet lines for weak passive openers (e.g., &ldquo;responsible for&rdquo;, &ldquo;helped with&rdquo;,
          &ldquo;worked on&rdquo;) and checks whether each bullet contains measurable metrics (numbers, percentages,
          or dollar amounts).
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">5. Career Gap Framer</h2>
        <p className="text-slate-700">
          Evaluates how employment gaps or layoffs are labeled, checking for clear date continuity, neutral framing,
          and absence of red-flag phrasing.
        </p>
      </section>
    </article>
  );
}
