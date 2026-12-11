import Link from "next/link";
import { GUIDES } from "@/data/guides";

const TOOLS = [
  {
    href: "/ats-formatting-scanner/",
    title: "ATS Formatting Scanner",
    desc: "Detect Workday and Greenhouse parsing hazards: multi-column layouts, tables, headers/footers, and non-ASCII symbols.",
  },
  {
    href: "/jd-keyword-matcher/",
    title: "JD Keyword Matcher",
    desc: "Compare your resume against a job description locally to calculate hard-skill match rate and missing terms.",
  },
  {
    href: "/federal-resume-checker/",
    title: "Federal Resume Checker",
    desc: "Audit USAJOBS federal resume length, hours/week, salary/grade history, and required OPM elements.",
  },
  {
    href: "/impact-verb-auditor/",
    title: "Impact Verb Auditor",
    desc: "Flag weak passive verbs and unquantified bullet points that lack numbers, dollars, or percentages.",
  },
  {
    href: "/career-gap-framer/",
    title: "Career Gap Framer",
    desc: "Check layoff and career-gap framing for ATS continuity and recruiter clarity.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
          Zero-Upload ATS &amp; Federal Resume Audit Tools
        </h1>
        <p className="text-slate-700 max-w-3xl leading-relaxed">
          AuditMyCV runs 100% locally in your browser. Paste your resume or job description to diagnose parsing hazards,
          keyword gaps, USAJOBS requirements, weak action verbs, and career-gap framing—without uploading personal data.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="block p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-600 hover:shadow-sm transition"
          >
            <h2 className="text-lg font-semibold text-slate-900">{tool.title}</h2>
            <p className="text-sm text-slate-600 mt-2">{tool.desc}</p>
            <span className="inline-block mt-4 text-sm font-semibold text-emerald-700">
              Launch Tool →
            </span>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">2026 Benchmark Data</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/ats-parser-compatibility-matrix/"
            className="block p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-600 transition"
          >
            <h3 className="font-semibold text-slate-900">ATS Parser Compatibility Matrix (2026)</h3>
            <p className="text-sm text-slate-600 mt-1">
              Workday, Greenhouse, Lever, iCIMS, and Taleo parsing rules compared side-by-side.
            </p>
          </Link>
          <Link
            href="/federal-vs-private-resume-rules/"
            className="block p-5 bg-white rounded-xl border border-slate-200 hover:border-emerald-600 transition"
          >
            <h3 className="font-semibold text-slate-900">Federal vs. Private-Sector Resume Rules (2026)</h3>
            <p className="text-sm text-slate-600 mt-1">
              USAJOBS OPM requirements vs. private-sector ATS standards.
            </p>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Resume &amp; ATS Guides</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}/`}
              className="block p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-600 transition"
            >
              <h3 className="text-sm font-semibold text-slate-900">{g.title}</h3>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{g.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
