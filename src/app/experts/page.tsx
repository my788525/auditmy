import Link from 'next/link';
import { buildBreadcrumbSchema } from '@/lib/schema';

export const metadata = {
  title: 'Editorial Reviewers & Career Credentials (2027) | AuditMyCV',
  description:
    'Meet the career coaching and federal HR review team overseeing AuditMyCV 2027 ATS and OPM compliance heuristics.',
};

const REVIEWERS = [
  {
    name: 'TODO_REVIEWER_NAME_1',
    credentials: 'TODO_REVIEWER_CREDENTIALS_1 (e.g., CPRW / NCRW)',
    focus: 'Private-Sector ATS Parsing & Executive Resume Architecture',
    bio: 'TODO_REVIEWER_BIO_1: Add verified recruiting/ATS parser testing background.',
  },
  {
    name: 'TODO_REVIEWER_NAME_2',
    credentials: 'TODO_REVIEWER_CREDENTIALS_2 (e.g., Federal HR Specialist)',
    focus: 'USAJOBS / OPM Qualification Standards & GS-Series Compliance',
    bio: 'TODO_REVIEWER_BIO_2: Add verified federal HR classification and OPM review background.',
  },
];

export default function ExpertsPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Editorial Reviewers', path: '/experts/' },
  ]);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
          E-E-A-T · Editorial &amp; Technical Review
        </p>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Editorial Reviewers &amp; Verification Standards
        </h1>
        <p className="text-base text-slate-600">
          Every 2027 ATS parser rule, keyword library, and OPM federal checklist on AuditMyCV is
          documented in our{' '}
          <Link href="/methodology/" className="text-sky-700 font-semibold hover:underline">
            Audit Methodology
          </Link>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REVIEWERS.map((r) => (
          <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-slate-900">{r.name}</h2>
            <p className="text-xs font-semibold text-sky-700">{r.credentials}</p>
            <p className="text-sm font-medium text-slate-800">{r.focus}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{r.bio}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
