import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ROLE_KEYWORDS } from '@/data/roleKeywords';
import { TrustBar } from '@/components/TrustBar';
import { UnifiedAuditWorkspace } from '@/components/UnifiedAuditWorkspace';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/schema';

export function generateStaticParams() {
  return ROLE_KEYWORDS.map((r) => ({ role: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const data = ROLE_KEYWORDS.find((r) => r.slug === role);
  if (!data) return {};
  return {
    title: `${data.title} Resume Keywords & ATS Skills (2027) | AuditMyCV`,
    description: `25+ verified 2027 ATS resume keywords, Must-Have vs. Nice-to-Have skills, and quantified bullet examples for ${data.title} roles.`,
    alternates: { canonical: `https://auditmy.cv/keywords/${data.slug}/` },
  };
}

export default async function RoleKeywordsPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const data = ROLE_KEYWORDS.find((r) => r.slug === role);
  if (!data) notFound();

  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: `${data.title} Keywords`, path: `/keywords/${data.slug}/` },
  ]);
  const faq = buildFaqSchema([
    {
      q: `What are the top ATS keywords for a ${data.title} resume in 2027?`,
      a: `Top must-have keywords include ${data.mustHave.slice(0, 6).join(', ')}.`,
    },
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />

      <div className="space-y-4">
        <TrustBar />
        <h1 className="text-3xl font-extrabold text-slate-900">
          {data.title} Resume Keywords &amp; Skills (2027)
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">
          Test your {data.title} resume against our pre-loaded 2027 keyword benchmark below, or{' '}
          <Link href="/jd-keyword-matcher/" className="text-sky-700 font-semibold hover:underline">
            open the full JD Keyword Matcher
          </Link>
          .
        </p>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-slate-800 leading-relaxed max-w-3xl">
          <strong className="font-semibold text-emerald-950">Direct Answer:</strong>{' '}
          For 2027 {data.title} roles, prioritize exact-match hard skills such as{' '}
          {data.mustHave.slice(0, 4).join(', ')} in your experience bullets and skills section, paired with quantified outcomes rather than keyword stuffing.
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Must-Have Hard Skills (15)</h2>
          <div className="flex flex-wrap gap-2">
            {data.mustHave.map((k) => (
              <span key={k} className="rounded-md bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-semibold text-sky-900">
                {k}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Nice-to-Have / Differentiators (10)</h2>
          <div className="flex flex-wrap gap-2">
            {data.niceToHave.map((k) => (
              <span key={k} className="rounded-md bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800">
                {k}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
        <h2 className="text-lg font-bold text-slate-900">Quantified Bullet Example</h2>
        <p className="text-sm text-emerald-900 font-medium">• {data.bullets[0]}</p>
      </div>

      <UnifiedAuditWorkspace defaultTab="jdMatch" defaultJobDescription={data.sampleJd} />
    </main>
  );
}
