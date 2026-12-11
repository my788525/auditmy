import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Federal vs. Private Resume Rules (2026)",
  description:
    "2026 side-by-side comparison of USAJOBS federal resume requirements vs. private-sector ATS resume rules: page length, hours/week, salary/grade, and dates.",
  alternates: { canonical: "https://auditmy.cv/federal-vs-private-resume-rules/" },
};

const COMPARISON_ROWS = [
  {
    rule: "Target Length",
    federal: "3–5 pages (detailed accomplishment & duties)",
    privateSector: "1–2 pages (concise impact bullets)",
  },
  {
    rule: "Hours Worked per Week",
    federal: "Mandatory (e.g., 40 hrs/week) for every role",
    privateSector: "Omitted (assumed full-time unless part-time)",
  },
  {
    rule: "Salary & GS Grade History",
    federal: "Mandatory for federal/equivalent roles (e.g., GS-12)",
    privateSector: "Never included on resume",
  },
  {
    rule: "Date Precision",
    federal: "MM/DD/YYYY or MM/YYYY required to prove 52-week TIG",
    privateSector: "MM/YYYY or Month YYYY",
  },
  {
    rule: "Supervisor Name & Contact",
    federal: "Recommended / often required per role",
    privateSector: "Omitted ('References available upon request' obsolete)",
  },
  {
    rule: "Format Preference",
    federal: "USAJOBS Resume Builder or plain-text-safe DOCX",
    privateSector: "Single-column DOCX or text-based PDF",
  },
];

export default function FederalVsPrivateResumeRulesPage() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
          Benchmark Data · Verified 2026-12-11 · By AuditMyCV Editorial Team
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Federal vs. Private-Sector Resume Rules (2026)
        </h1>
        <p className="text-slate-700 leading-relaxed">
          Applying to a federal role on USAJOBS with a 1-page private-sector resume is a common cause of automatic
          disqualification. Use our{" "}
          <Link href="/federal-resume-checker/" className="text-emerald-700 underline font-medium">
            Federal Resume Checker
          </Link>{" "}
          and{" "}
          <Link href="/impact-verb-auditor/" className="text-emerald-700 underline font-medium">
            Impact Verb Auditor
          </Link>{" "}
          to verify compliance before you submit.
        </p>
      </header>

      <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
        <table className="min-w-full text-sm text-left border-collapse">
          <thead className="bg-slate-100 text-slate-900 font-semibold">
            <tr>
              <th className="p-3 border-b border-slate-200">Requirement</th>
              <th className="p-3 border-b border-slate-200">USAJOBS Federal Resume</th>
              <th className="p-3 border-b border-slate-200">Private-Sector ATS Resume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-700">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.rule} className="hover:bg-slate-50">
                <td className="p-3 font-medium text-slate-900 whitespace-nowrap">{row.rule}</td>
                <td className="p-3">{row.federal}</td>
                <td className="p-3">{row.privateSector}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-sm text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Sources &amp; Verification</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            USAJOBS Help Center —{" "}
            <a href="https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              What Should I Include in My Federal Resume?
            </a>
          </li>
          <li>
            U.S. Office of Personnel Management (OPM) —{" "}
            <a href="https://www.opm.gov/policy-data-oversight/classification-qualifications/" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              General Schedule Qualification Standards
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
