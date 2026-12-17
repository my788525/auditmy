import type { Metadata } from "next";
import Link from "next/link";
import { JdMatcherTool } from "@/components/tools/JdMatcherTool";
import {
  EDITORIAL_AUTHOR,
  EDITORIAL_REVIEWER,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/schema";

const CANONICAL_URL = "https://auditmy.cv/jd-keyword-matcher/";

export const metadata: Metadata = {
  title: "JD Keyword Matcher (2027) — Local Resume vs. Job Description Gap Check",
  description:
    "Compare your resume against any job description 100% locally in your browser. Extracts top weighted hard skills, calculates match rate, and flags missing terms.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: "JD Keyword Matcher (2027) — Local Resume vs. Job Description Gap Check",
    description:
      "Compute your resume-to-JD keyword match rate locally in your browser with zero uploads and identify missing hard skills.",
    url: CANONICAL_URL,
    type: "article",
    modifiedTime: "2026-12-17T00:00:00Z",
  },
};

const SOURCES = [
  {
    label: "U.S. Bureau of Labor Statistics (BLS) — Occupational Employment & Skills Profiles",
    url: "https://www.bls.gov/oes/",
  },
  {
    label: "O*NET OnLine (U.S. DOL / ETA) — Standardized Occupation Skills & Technology Taxonomy",
    url: "https://www.onetonline.org/",
  },
  {
    label: "U.S. Department of Labor (ETA) — Industry Competency Models",
    url: "https://www.dol.gov/agencies/eta",
  },
  {
    label: "U.S. Equal Employment Opportunity Commission (EEOC) — Automated Employment Selection Tools",
    url: "https://www.eeoc.gov/ai",
  },
  {
    label: "U.S. Office of Personnel Management (OPM) — Skills-Based Hiring & Competency Standards",
    url: "https://www.opm.gov/policy-data-oversight/assessment-and-selection/",
  },
];

const FAQS = [
  {
    q: "What is a good JD keyword match rate for ATS?",
    a: "Aim for 65% to 80% coverage of core hard skills and domain terms mentioned in the job description without keyword stuffing or hidden text.",
  },
  {
    q: "How does the JD Keyword Matcher rank terms from a job posting?",
    a: "It removes common English and HR filler stop words, preserves technical tokens such as C++, C#, CI/CD, and SQL, ranks the top 35 terms by JD frequency, and checks exact coverage in your resume.",
  },
  {
    q: "Should I copy-paste entire sentences from the job description?",
    a: "No. Integrate verified missing terms into authentic accomplishment bullets with measurable metrics so both ATS search filters and human hiring managers see real evidence.",
  },
];

export default function JdKeywordMatcherPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...buildWebApplicationSchema({
          name: "AuditMyCV JD Keyword Matcher",
          description:
            "Browser-local resume vs. job description keyword extraction and hard-skill coverage analyzer.",
          path: "/jd-keyword-matcher/",
        }),
        dateModified: "2026-12-17",
        author: EDITORIAL_AUTHOR,
        reviewedBy: EDITORIAL_REVIEWER,
        citation: SOURCES.map((s) => s.url),
      },
      buildArticleSchema({
        headline: "JD Keyword Matcher — Deterministic Resume-to-Job-Description Alignment",
        description:
          "How to measure hard-skill match rate locally and close high-signal JD gaps without keyword stuffing.",
        path: "/jd-keyword-matcher/",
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
        { name: "JD Keyword Matcher", path: "/jd-keyword-matcher/" },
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
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">JD Keyword Matcher</h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg leading-relaxed">
          Compare your resume against any job description 100% locally to extract top weighted hard skills, compute your
          exact coverage percentage, and surface missing terms. Pair keyword checks with our{" "}
          <Link href="/ats-formatting-scanner/" className="text-emerald-700 underline font-medium">
            ATS Formatting Scanner
          </Link>{" "}
          and{" "}
          <Link href="/guides/tailor-resume-keywords-without-stuffing/" className="text-emerald-700 underline font-medium">
            keyword tailoring without stuffing guide
          </Link>
          .
        </p>
      </section>

      <JdMatcherTool />

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Worked Example: Closing a Data Analyst Keyword Gap (50% → 88%)</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Suppose a Data Analyst job posting emphasizes 8 recurring technical terms:{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
            python, sql, snowflake, dbt, airflow, tableau, forecasting, attribution
          </code>
          .
        </p>
        <div className="grid gap-4 md:grid-cols-2 text-sm">
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 space-y-2">
            <p className="font-bold text-amber-950">Generic Draft (4 / 8 matched = 50%)</p>
            <p className="text-xs text-amber-900 leading-relaxed">
              &ldquo;Built executive dashboards in Tableau and wrote Python and SQL scripts for quarterly revenue
              forecasting.&rdquo;
            </p>
            <p className="text-xs text-amber-900">
              <strong>Missing from parser search:</strong> <code className="font-mono">snowflake, dbt, airflow, attribution</code>
            </p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
            <p className="font-bold text-emerald-950">Tailored Evidence Bullet (7 / 8 matched = 88%)</p>
            <p className="text-xs text-emerald-950 leading-relaxed">
              &ldquo;Orchestrated daily Snowflake data models via dbt and Airflow, cutting ETL runtime 34% and powering
              Tableau revenue forecasting and attribution dashboards in Python and SQL.&rdquo;
            </p>
            <p className="text-xs text-emerald-900">
              Every added keyword is tied directly to a verifiable system and measurable outcome—no keyword stuffing.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Match Rate Interpretation &amp; Boundary Rules</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-100 text-slate-900">
                <tr>
                  <th className="p-2 border-b border-slate-200">Match Band</th>
                  <th className="p-2 border-b border-slate-200">Diagnostic Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="p-2 font-semibold">Below 45%</td>
                  <td className="p-2">High filter risk; add missing required tools or check role fit.</td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold">45% – 64%</td>
                  <td className="p-2">Integrate exact JD acronyms (e.g., AWS, SQL, GAAP) into bullets.</td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold text-emerald-800">65% – 85%</td>
                  <td className="p-2">Optimal natural alignment without sounding copied verbatim.</td>
                </tr>
                <tr>
                  <td className="p-2 font-semibold">Above 90%</td>
                  <td className="p-2">Check for unnatural repetition; human reviewers reject copy-paste.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Boundary condition:</strong> Deterministic matching checks exact token substrings, not semantic
            synonyms. If a JD writes &ldquo;Kubernetes&rdquo; and your resume only says &ldquo;K8s&rdquo;, include both
            forms once so neither strict keyword filters nor recruiters miss it.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Authoritative Labor &amp; Skills Sources</h2>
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
          Keyword Extraction Formula
        </Link>
        <Link href="/keywords/software-engineer/" className="text-emerald-700 underline font-medium">
          Role Keyword Libraries
        </Link>
        <Link href="/impact-verb-auditor/" className="text-emerald-700 underline font-medium">
          Impact Verb Auditor
        </Link>
      </section>
    </div>
  );
}
