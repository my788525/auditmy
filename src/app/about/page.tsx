import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About AuditMyCV — Zero-Upload ATS & Federal Resume Diagnostics',
  description:
    'Learn why AuditMyCV exists, how our 100% browser-local parsing engine works, and our editorial standards.',
  alternates: { canonical: 'https://auditmy.cv/about/' },
};

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-800">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">About AuditMyCV</p>
        <h1 className="text-3xl font-bold text-slate-900">Zero-Upload Resume &amp; ATS Diagnostics</h1>
        <p className="text-base text-slate-600">
          Built to help job seekers catch silent ATS formatting failures and Federal OPM omissions without uploading
          sensitive personal data to third-party servers.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Our Mission</h2>
        <p className="leading-relaxed">
          Most online resume checkers require you to create an account and upload your full work history, phone
          number, and home address to a remote server before showing a score. AuditMyCV takes the opposite
          approach: every PDF coordinate check, DOCX XML inspection, keyword match, and USAJOBS compliance audit
          runs 100% locally in your browser.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Editorial &amp; Technical Standards</h2>
        <p className="leading-relaxed">
          Our guides and benchmark tables are grounded in verifiable parser behavior (Workday, Greenhouse, Lever,
          iCIMS, Taleo) and published U.S. Office of Personnel Management (OPM) / USAJOBS qualification standards.
          We review and update our heuristics annually for the 2027 hiring cycle. See our{' '}
          <Link href="/methodology/" className="text-emerald-700 underline font-medium">
            Methodology
          </Link>{' '}
          for exact scoring formulas.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Maintainer Profile</h2>
        <p className="text-sm text-slate-700">
          <strong>Maintainer:</strong> TODO_MAINTAINER_NAME
        </p>
        <p className="text-sm text-slate-700">
          <strong>Bio:</strong> TODO_MAINTAINER_BIO
        </p>
      </section>
    </main>
  );
}
