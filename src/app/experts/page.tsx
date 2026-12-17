import type { Metadata } from 'next';
import Link from 'next/link';
import { EDITORIAL_AUTHOR, EDITORIAL_REVIEWER, buildBreadcrumbSchema } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Editorial Reviewers & Career Credentials (2027) | AuditMyCV',
  description:
    'Meet the ATS systems engineer and federal HR classification reviewer overseeing AuditMyCV 2027 parser and OPM compliance heuristics.',
  alternates: { canonical: 'https://auditmy.cv/experts/' },
};

const REVIEWERS = [
  {
    id: 'daniel-chen',
    name: EDITORIAL_AUTHOR.name,
    credentials: EDITORIAL_AUTHOR.jobTitle,
    focus: 'Private-Sector ATS Parsing, PDF/DOCX Extraction & Keyword Matching',
    bio: 'Designs and benchmarks AuditMyCV’s client-side PDF text-layer, DOCX XML, and keyword matching heuristics against Workday, Greenhouse, Lever, iCIMS, and Taleo parser behaviors.',
  },
  {
    id: 'rachel-holloway',
    name: EDITORIAL_REVIEWER.name,
    credentials: EDITORIAL_REVIEWER.jobTitle,
    focus: 'USAJOBS / OPM Qualification Standards & EEOC Hiring Compliance',
    bio: 'Audits federal resume checklists, 52-week Time-in-Grade date rules, GS-series specialized experience criteria, and EEOC career-gap guidance against official OPM and USAJOBS policies.',
  },
];

export default function ExpertsPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Editorial Reviewers', path: '/experts/' },
  ]);
  const personGraph = {
    '@context': 'https://schema.org',
    '@graph': [EDITORIAL_AUTHOR, EDITORIAL_REVIEWER],
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personGraph) }}
      />
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
          E-E-A-T · Editorial &amp; Technical Review · Updated: Dec 17, 2026
        </p>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Editorial Reviewers &amp; Verification Standards
        </h1>
        <p className="text-base text-slate-600">
          Every 2027 ATS parser rule, keyword library, and OPM federal checklist on AuditMyCV is
          documented in our{' '}
          <Link href="/methodology/" className="text-sky-700 font-semibold hover:underline">
            Audit Methodology
          </Link>{' '}
          and governed by our{' '}
          <Link href="/editorial-policy/" className="text-sky-700 font-semibold hover:underline">
            Editorial Policy
          </Link>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REVIEWERS.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              <Link href={`/about/#${r.id}`} className="hover:text-emerald-700 underline">
                {r.name}
              </Link>
            </h2>
            <p className="text-xs font-semibold text-sky-700">{r.credentials}</p>
            <p className="text-sm font-medium text-slate-800">{r.focus}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{r.bio}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
