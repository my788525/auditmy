import type { Metadata } from 'next';
import Link from 'next/link';
import { EDITORIAL_AUTHOR, EDITORIAL_REVIEWER, buildOrganizationSchema } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'About AuditMyCV — Zero-Upload ATS & Federal Resume Diagnostics',
  description:
    'Learn why AuditMyCV exists, how our 100% browser-local parsing engine works, and meet the ATS engineering and federal HR specialists behind our diagnostics.',
  alternates: { canonical: 'https://auditmy.cv/about/' },
};

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildOrganizationSchema(),
    {
      '@type': 'AboutPage',
      name: 'About AuditMyCV',
      url: 'https://auditmy.cv/about/',
      dateModified: '2026-12-17',
      mainEntity: [EDITORIAL_AUTHOR, EDITORIAL_REVIEWER],
    },
  ],
};

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          About AuditMyCV · Updated: Dec 17, 2026
        </p>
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
          We review and update our heuristics for the 2026–2027 hiring cycle. See our{' '}
          <Link href="/methodology/" className="text-emerald-700 underline font-medium">
            Methodology
          </Link>
          ,{' '}
          <Link href="/editorial-policy/" className="text-emerald-700 underline font-medium">
            Editorial Policy
          </Link>
          , and{' '}
          <Link href="/experts/" className="text-emerald-700 underline font-medium">
            Editorial Reviewers
          </Link>{' '}
          for full scoring transparency, or report a parser discrepancy via our{' '}
          <Link href="/contact/" className="text-emerald-700 underline font-medium">
            Contact page
          </Link>
          .
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Editorial Lead &amp; Subject-Matter Reviewers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div id="daniel-chen" className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 scroll-mt-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Lead Author &amp; ATS Systems Engineer
            </p>
            <h3 className="text-lg font-bold text-slate-900">Daniel Chen</h3>
            <p className="text-xs font-medium text-slate-500">Senior Recruiting Systems &amp; ATS Engineer</p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Daniel designs and maintains AuditMyCV&apos;s client-side PDF text-layer, DOCX XML, and deterministic
              keyword tokenization rules. With 11 years engineering enterprise talent-acquisition integrations across
              Workday, Greenhouse, Lever, and iCIMS, he audits how multi-column layouts, ligatures, and Word headers
              degrade automated candidate extraction.
            </p>
          </div>

          <div id="rachel-holloway" className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 scroll-mt-24">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Federal HR &amp; Compliance Reviewer
            </p>
            <h3 className="text-lg font-bold text-slate-900">Rachel Holloway</h3>
            <p className="text-xs font-medium text-slate-500">
              Federal HR Classification &amp; OPM Compliance Reviewer
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Rachel reviews AuditMyCV&apos;s USAJOBS checklists, GS-series specialized experience criteria, and EEOC
              career-gap framing guidance. Formerly a federal human resources specialist auditing General Schedule
              merit-promotion packets, she verifies alignment with OPM Qualification Standards, 52-week Time-in-Grade
              date rules, and federal PII exclusions.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
