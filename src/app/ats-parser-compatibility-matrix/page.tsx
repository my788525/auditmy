import type { Metadata } from "next";
import Link from "next/link";
import { TrustBar } from "@/components/TrustBar";
import { buildBreadcrumbSchema, buildDatasetSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "2027 ATS Parser Compatibility Benchmark Matrix",
  description:
    "2027 technical comparison of Workday, Greenhouse, Lever, iCIMS, Taleo, and USAJOBS resume parsers: multi-column handling, tables, headers/footers, PDF vs. DOCX, and date formats.",
  alternates: { canonical: "https://auditmy.cv/ats-parser-compatibility-matrix/" },
};

const MATRIX_ROWS = [
  {
    feature: "Single-Column DOCX",
    workday: "Pass (Recommended)",
    greenhouse: "Pass (Recommended)",
    lever: "Pass (Recommended)",
    icims: "Pass (Recommended)",
    taleo: "Pass (Recommended)",
    usajobs: "Pass (USAJOBS Builder or DOCX)",
  },
  {
    feature: "Text-Based PDF",
    workday: "Pass (Text-layer only)",
    greenhouse: "Pass",
    lever: "Pass",
    icims: "Pass (Avoid PDF/A)",
    taleo: "Caution (DOCX safer)",
    usajobs: "Pass (Text-layer only)",
  },
  {
    feature: "Two-Column / Sidebar Layout",
    workday: "High Risk (Reads across)",
    greenhouse: "Moderate Risk",
    lever: "Moderate Risk",
    icims: "High Risk (Scrambles)",
    taleo: "Fail (Drops/Scrambles)",
    usajobs: "High Risk (Scrambles)",
  },
  {
    feature: "Tables & Text Boxes",
    workday: "Fail (Content skipped)",
    greenhouse: "Caution (Flattened)",
    lever: "Caution (Flattened)",
    icims: "Fail (Cell order lost)",
    taleo: "Fail (Often ignored)",
    usajobs: "Fail (Content skipped)",
  },
  {
    feature: "Word Headers & Footers",
    workday: "Fail (Contact info lost)",
    greenhouse: "Caution (Inconsistent)",
    lever: "Caution (Inconsistent)",
    icims: "Fail (Often stripped)",
    taleo: "Fail (Ignored)",
    usajobs: "Fail (Contact info lost)",
  },
  {
    feature: "Standard Dates (MM/YYYY)",
    workday: "Pass",
    greenhouse: "Pass",
    lever: "Pass",
    icims: "Pass",
    taleo: "Pass",
    usajobs: "Pass (Required + hrs/wk)",
  },
  {
    feature: "Non-ASCII Icons / Skill Bars",
    workday: "Fail (Garbled/Ignored)",
    greenhouse: "Ignored",
    lever: "Ignored",
    icims: "Fail (Garbled)",
    taleo: "Fail (Garbled)",
    usajobs: "Fail (Garbled)",
  },
];

export default function AtsParserCompatibilityMatrixPage() {
  const datasetSchema = buildDatasetSchema({
    name: "2027 ATS Parser Compatibility Benchmark Matrix",
    description:
      "Empirical compatibility matrix comparing Workday, Greenhouse, Lever, iCIMS, Taleo, and USAJOBS resume parsers across layout, file format, and date structures.",
    url: "https://auditmy.cv/ats-parser-compatibility-matrix/",
    dateModified: "2026-12-12",
    keywords: ["ATS parser", "Workday", "Greenhouse", "Lever", "iCIMS", "Taleo", "USAJOBS"],
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: "https://auditmy.cv/" },
    { name: "2027 ATS Parser Compatibility Matrix", url: "https://auditmy.cv/ats-parser-compatibility-matrix/" },
  ]);

  return (
    <article className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([datasetSchema, breadcrumbSchema]) }}
      />
      <TrustBar />
      <header className="space-y-3">
        <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
          2027 Benchmark Data · Updated 2026-12-12
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          2027 ATS Parser Compatibility Benchmark Matrix
        </h1>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-slate-800 leading-relaxed">
          <strong className="font-semibold text-emerald-950">Direct Answer:</strong>{" "}
          A single-column <code className="font-mono text-xs">.docx</code> or text-based <code className="font-mono text-xs">.pdf</code> with standard <code className="font-mono text-xs">MM/YYYY</code> dates passes all six major 2027 ATS parsers (Workday, Greenhouse, Lever, iCIMS, Taleo, and USAJOBS). Two-column sidebars, Word tables, text boxes, and header/footer contact blocks cause high-risk extraction failures in Workday, iCIMS, and Taleo.
        </div>
        <p className="text-slate-700 leading-relaxed">
          Enterprise Applicant Tracking Systems (ATS) extract resume text using different document-object parsers.
          Before submitting an application, run your draft through our{" "}
          <Link href="/ats-formatting-scanner/" className="text-emerald-700 underline font-medium">
            ATS Formatting Scanner
          </Link>{" "}
          and{" "}
          <Link href="/jd-keyword-matcher/" className="text-emerald-700 underline font-medium">
            JD Keyword Matcher
          </Link>{" "}
          to catch layout hazards locally.
        </p>
      </header>

      <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
        <table className="min-w-full text-sm text-left border-collapse">
          <thead className="bg-slate-100 text-slate-900 font-semibold">
            <tr>
              <th className="p-3 border-b border-slate-200">Resume Element</th>
              <th className="p-3 border-b border-slate-200">Workday</th>
              <th className="p-3 border-b border-slate-200">Greenhouse</th>
              <th className="p-3 border-b border-slate-200">Lever</th>
              <th className="p-3 border-b border-slate-200">iCIMS</th>
              <th className="p-3 border-b border-slate-200">Oracle Taleo</th>
              <th className="p-3 border-b border-slate-200">USAJOBS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-700">
            {MATRIX_ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-slate-50">
                <td className="p-3 font-medium text-slate-900 whitespace-nowrap">{row.feature}</td>
                <td className="p-3">{row.workday}</td>
                <td className="p-3">{row.greenhouse}</td>
                <td className="p-3">{row.lever}</td>
                <td className="p-3">{row.icims}</td>
                <td className="p-3">{row.taleo}</td>
                <td className="p-3">{row.usajobs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-sm text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Sources &amp; Verification</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            U.S. Department of Labor (DOL) —{" "}
            <a href="https://www.dol.gov/agencies/odep" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              Accessible Technology &amp; Digital Hiring Guidance
            </a>
          </li>
          <li>
            U.S. Equal Employment Opportunity Commission (EEOC) —{" "}
            <a href="https://www.eeoc.gov/ai" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              Artificial Intelligence and Algorithmic Fairness Initiative
            </a>
          </li>
          <li>
            Public vendor documentation &amp; XML/DOCX parsing specifications (Workday, Greenhouse, Lever, iCIMS, Oracle Taleo), verified 2026-12-11.
          </li>
        </ul>
      </section>
    </article>
  );
}
