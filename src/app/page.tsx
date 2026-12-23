import Link from 'next/link';
import { TrustBar } from '@/components/TrustBar';
import { UnifiedAuditWorkspace } from '@/components/UnifiedAuditWorkspace';
import { buildOrganizationSchema, buildWebApplicationSchema } from '@/lib/schema';

export const metadata = {
  title: 'AuditMyCV — 2027 Local ATS Resume & Federal USAJOBS Checker',
  description:
    'Drop a PDF or DOCX resume to run a 100% browser-local 5-dimension ATS formatting, JD keyword, impact verb, and Federal OPM audit. Zero bytes uploaded.',
  alternates: {
    canonical: 'https://auditmy.cv/',
  },
};

export default function HomePage() {
  const orgSchema = buildOrganizationSchema();
  const appSchema = buildWebApplicationSchema({
    name: 'AuditMyCV Local Resume & ATS Diagnostic',
    description:
      '100% browser-local ATS resume formatting, JD keyword matching, and Federal USAJOBS compliance checker.',
    path: '/',
  });

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />

      <div className="space-y-4">
        <TrustBar />
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            2027 Local ATS Resume &amp; Federal USAJOBS Audit
          </h1>
          <p className="text-base text-slate-600 max-w-3xl">
            Drop your PDF/DOCX or paste your resume below. All parsing, keyword matching, and OPM checks run
            100% locally in your browser—zero bytes ever leave your device.
          </p>
        </div>
      </div>

      <UnifiedAuditWorkspace />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-5 pt-4">
        <Link
          href="/ats-formatting-scanner/"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 transition-colors"
        >
          <h2 className="text-base font-bold text-slate-900">ATS Formatting Scanner →</h2>
          <p className="text-sm text-slate-600 mt-1">
            Catch multi-column tabs, tables, header/footer loss, and PDF ligatures locally.
          </p>
        </Link>
        <Link
          href="/templates/"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 transition-colors"
        >
          <h2 className="text-base font-bold text-slate-900">Free Verified 2027 Templates →</h2>
          <p className="text-sm text-slate-600 mt-1">
            Download ungated single-column ATS, Tech, and OPM-compliant Federal resume templates.
          </p>
        </Link>
        <Link
          href="/ats/workday-resume-checker/"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 transition-colors"
        >
          <h2 className="text-base font-bold text-slate-900">ATS System Checkers →</h2>
          <p className="text-sm text-slate-600 mt-1">
            Test parser compatibility for Workday, Greenhouse, iCIMS, Lever, Taleo, and USAJOBS.
          </p>
        </Link>
        <Link
          href="/keywords/software-engineer/"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 transition-colors"
        >
          <h2 className="text-base font-bold text-slate-900">Role Keyword &amp; GS Hubs →</h2>
          <p className="text-sm text-slate-600 mt-1">
            20 high-demand role keyword libraries and 10 Federal GS-series compliance checklists.
          </p>
        </Link>
      </section>
    </main>
  );
}
