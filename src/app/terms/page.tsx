import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — AuditMyCV',
  description:
    'Terms of Service for AuditMyCV: acceptable use, educational career-guidance scope, intellectual property, and limitation of liability.',
  alternates: { canonical: 'https://auditmy.cv/terms/' },
};

export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-800">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Legal · Effective December 13, 2026</p>
        <h1 className="text-3xl font-bold text-slate-900">Terms of Service</h1>
        <p className="text-base text-slate-600">
          By accessing or using AuditMyCV (auditmy.cv), you agree to be bound by these Terms of Service.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">1. Educational &amp; Informational Scope</h2>
        <p className="leading-relaxed">
          AuditMyCV provides browser-local resume formatting diagnostics, keyword alignment checks, and Federal
          USAJOBS/OPM readiness checklists strictly for educational and informational purposes. We do not guarantee
          job interviews, employment offers, federal qualification ratings, or specific Applicant Tracking System
          (ATS) outcomes. Hiring decisions are made solely by employers, recruiters, and federal HR specialists.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">2. Acceptable Use</h2>
        <p className="leading-relaxed">
          You may use AuditMyCV tools for personal career preparation or non-commercial educational review. You agree
          not to attempt to disrupt, overload, scrape, or reverse-engineer our static hosting infrastructure, nor use
          automated bots to abuse contact forms or public endpoints.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">3. Non-Affiliation</h2>
        <p className="leading-relaxed">
          AuditMyCV is an independent platform and is not affiliated with, endorsed by, or sponsored by Workday,
          Greenhouse, Lever, iCIMS, Oracle Taleo, USAJOBS, or the U.S. Office of Personnel Management (OPM). All
          third-party product names and trademarks remain the property of their respective owners.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">4. Intellectual Property</h2>
        <p className="leading-relaxed">
          All original guides, benchmark tables, scoring heuristics, and interface code on AuditMyCV are protected by
          copyright. You retain 100% ownership of any resume, CV, or job description text you inspect in your browser.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">5. Limitation of Liability &amp; Updates</h2>
        <p className="leading-relaxed">
          AuditMyCV is provided &ldquo;as is&rdquo; without warranties of any kind. To the fullest extent permitted by
          law, AuditMyCV and its maintainer shall not be liable for any indirect, incidental, or consequential damages
          arising from your use of the site. We may update these Terms at any time by posting a revised version here.
          Questions may be directed to our{' '}
          <Link href="/contact/" className="text-emerald-700 underline font-medium">
            Contact page
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
