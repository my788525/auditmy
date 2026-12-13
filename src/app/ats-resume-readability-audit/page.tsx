import type { Metadata } from "next";
import Link from "next/link";
import AtsReadabilityAuditClient from "./AtsReadabilityAuditClient";

const CANONICAL_URL = "https://auditmy.cv/ats-resume-readability-audit/";

export const metadata: Metadata = {
  title: "ATS Resume Readability Self-Audit & Printable 24-Hour Checklist",
  description:
    "Run a free interactive ATS resume readability self-audit (single-column, file type, MM/YYYY dates, headers/footers, quantified bullets) and print a 24-hour pre-apply checklist.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: "ATS Resume Readability Self-Audit & Printable 24-Hour Checklist",
    description:
      "Check your resume against Workday, Greenhouse, and USAJOBS parser rules with an instant pass/risk score and printable pre-apply checklist.",
    url: CANONICAL_URL,
    type: "article",
    modifiedTime: "2026-12-13T00:00:00Z",
  },
};

const FAQS = [
  {
    q: "What makes a resume ATS-readable?",
    a: "An ATS-readable resume uses a single-column layout, a text-selectable .docx or .pdf file, standard section headings, contact details in the main body (not headers/footers), and consistent MM/YYYY dates.",
  },
  {
    q: "Should I use a 1-column or 2-column resume for ATS?",
    a: "Use a single-column layout for maximum compatibility. Many applicant tracking systems read text left-to-right across the full page width, which can scramble 2-column sidebars.",
  },
  {
    q: "Why do Word headers and footers cause ATS parsing issues?",
    a: "Some legacy ATS parsers ignore or strip text placed inside Word header and footer regions, which can cause your name, phone number, or email to be missing from your candidate profile.",
  },
];

export default function AtsResumeReadabilityAuditPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="space-y-2">
        <div className="text-xs text-slate-500">
          <span>Updated: Dec 13, 2026</span> · <span>Zero-Upload Local Audit</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          ATS Resume Readability Self-Audit &amp; 24-Hour Pre-Apply Checklist
        </h1>
        <p className="text-sm sm:text-base text-slate-700 bg-white border-l-4 border-emerald-700 p-4 rounded-r-lg">
          Use this interactive <strong>ATS resume readability audit</strong> to verify your layout, file type, date formatting, and bullet structure before submitting an application. For automated text scanning, pair this with our{" "}
          <Link href="/ats-formatting-scanner/" className="text-emerald-700 underline">
            ATS Formatting Scanner
          </Link>{" "}
          or match your skills using the{" "}
          <Link href="/jd-keyword-matcher/" className="text-emerald-700 underline">
            JD Keyword Matcher
          </Link>
          .
        </p>
      </section>

      <AtsReadabilityAuditClient />

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          ATS Parser Compatibility Matrix
        </h2>
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-800">
                <th className="p-3 border-b border-slate-200">Resume Element</th>
                <th className="p-3 border-b border-slate-200">Safe Standard</th>
                <th className="p-3 border-b border-slate-200">Common Parser Risk</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="p-3 font-semibold">Layout</td>
                <td className="p-3">Single-column, top-to-bottom</td>
                <td className="p-3">2-column sidebars &amp; tables scramble reading order</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="p-3 font-semibold">File Format</td>
                <td className="p-3">.docx or text-selectable .pdf</td>
                <td className="p-3">Scanned PDFs or image exports return blank text</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="p-3 font-semibold">Dates</td>
                <td className="p-3">MM/YYYY (e.g., 04/2024 – 12/2026)</td>
                <td className="p-3">Seasons (&ldquo;Summer 2024&rdquo;) fail tenure math</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Contact Info</td>
                <td className="p-3">Top of main document body</td>
                <td className="p-3">Word headers/footers are skipped by legacy parsers</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
        <h2 className="text-xl font-bold text-slate-900">
          Worked Example: Fixing a Failing Bullet
        </h2>
        <p className="text-sm text-slate-700">
          <strong>Before (Weak):</strong> &ldquo;Responsible for managing customer support tickets and helping the team.&rdquo;
        </p>
        <p className="text-sm text-slate-700">
          <strong>After (ATS + Recruiter Ready):</strong> &ldquo;Resolved 45+ tier-2 SaaS support tickets weekly in Zendesk, cutting average first-response time by 32% over 6 months.&rdquo;
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          Printable Pre-Apply 24-Hour Checklist
        </h2>
        <p className="text-sm text-slate-600">
          Click <strong>Print Audit &amp; 24-Hour Checklist</strong> above to save a PDF or print a hard copy for your final application review.
        </p>
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-800">
                <th className="p-3 border-b border-slate-200">Check</th>
                <th className="p-3 border-b border-slate-200">Pre-Apply Action</th>
                <th className="p-3 border-b border-slate-200">Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                "Copy-paste entire PDF into Notepad/TextEdit to verify clean reading order",
                "Confirm target job title & top 5 hard skills appear naturally in Summary/Experience",
                "Verify all employment dates use consistent MM/YYYY formatting",
                "Check filename uses FirstName_LastName_Resume.pdf (no spaces or special chars)",
                "Proofread company names, metrics, and contact links one final time",
              ].map((step, i) => (
                <tr key={step} className="border-b border-slate-100 last:border-b-0">
                  <td className="p-3 font-semibold">{i + 1}</td>
                  <td className="p-3">{step}</td>
                  <td className="p-3 text-slate-400">[ &nbsp; ] Done</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((faq) => (
            <div key={faq.q} className="p-4 bg-white border border-slate-200 rounded-lg">
              <h3 className="font-semibold text-slate-900 text-base">{faq.q}</h3>
              <p className="text-sm text-slate-700 mt-1">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Authoritative Career &amp; HR References</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <a href="https://www.usajobs.gov/help/how-to/account/documents/resume/" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              USAJOBS.gov — Official Federal Resume Formatting &amp; Document Guidelines
            </a>
          </li>
          <li>
            <a href="https://www.careeronestop.org/JobSeekers/ResumesAndApplications/resumes-and-applications.aspx" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              U.S. Department of Labor CareerOneStop — Resume &amp; Application Standards
            </a>
          </li>
          <li>
            <a href="https://www.shrm.org/topics-tools/news/talent-acquisition" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              SHRM — Talent Acquisition &amp; Applicant Tracking System Insights
            </a>
          </li>
          <li>
            <a href="https://www.naceweb.org/career-readiness/competencies/" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
              NACE — National Association of Colleges and Employers Career Readiness
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
