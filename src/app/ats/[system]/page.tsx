import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ATS_SYSTEMS } from '@/data/atsSystems';
import { TrustBar } from '@/components/TrustBar';
import { UnifiedAuditWorkspace } from '@/components/UnifiedAuditWorkspace';
import { buildBreadcrumbSchema, buildFaqSchema, buildWebApplicationSchema } from '@/lib/schema';

export function generateStaticParams() {
  return ATS_SYSTEMS.map((s) => ({ system: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ system: string }> }) {
  const { system } = await params;
  const data = ATS_SYSTEMS.find((s) => s.slug === system);
  if (!data) return {};
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: `https://auditmy.cv/ats/${data.slug}/` },
  };
}

export default async function AtsSystemPage({ params }: { params: Promise<{ system: string }> }) {
  const { system } = await params;
  const data = ATS_SYSTEMS.find((s) => s.slug === system);
  if (!data) notFound();

  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: `${data.name} Resume Checker`, path: `/ats/${data.slug}/` },
  ]);
  const appSchema = buildWebApplicationSchema({
    name: `${data.name} Resume Checker`,
    description: data.description,
    path: `/ats/${data.slug}/`,
  });
  const faqSchema = buildFaqSchema([
    {
      q: `How does ${data.name} parse PDF and DOCX resumes in 2027?`,
      a: data.quirks[0],
    },
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="space-y-4">
        <TrustBar />
        <h1 className="text-3xl font-extrabold text-slate-900">{data.name} Resume Checker (2027)</h1>
        <p className="text-base text-slate-600 max-w-3xl">{data.description}</p>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-slate-800 leading-relaxed max-w-3xl">
          <strong className="font-semibold text-emerald-950">Direct Answer:</strong>{" "}
          To pass {data.name} in 2027, submit a single-column <code className="font-mono text-xs">.docx</code> or text-based <code className="font-mono text-xs">.pdf</code> without tables, text boxes, or header/footer contact blocks. {data.quirks[0]}
        </div>
      </div>

      <UnifiedAuditWorkspace atsPreset={data.id} defaultFederalMode={data.id === 'usajobs'} />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{data.name} Parser Quirks</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            {data.quirks.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Pass/Fail Checklist</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            {data.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="pt-2">
            <Link href="/ats-parser-compatibility-matrix/" className="text-sm font-semibold text-sky-700 hover:underline">
              Compare All 6 ATS Parsers in 2027 Matrix →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
