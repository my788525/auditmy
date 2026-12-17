import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FEDERAL_SERIES } from '@/data/federalSeries';
import { TrustBar } from '@/components/TrustBar';
import { UnifiedAuditWorkspace } from '@/components/UnifiedAuditWorkspace';
import { buildBreadcrumbSchema } from '@/lib/schema';

export function generateStaticParams() {
  return FEDERAL_SERIES.map((f) => ({ series: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ series: string }> }) {
  const { series } = await params;
  const data = FEDERAL_SERIES.find((f) => f.slug === series);
  if (!data) return {};
  return {
    title: `${data.seriesCode} ${data.title} Federal Resume Checker (2027) | AuditMyCV`,
    description: `OPM qualification essentials, mandatory USAJOBS resume fields, and local compliance audit for ${data.seriesCode} ${data.title}.`,
    alternates: { canonical: `https://auditmy.cv/federal/${data.slug}/` },
  };
}

export default async function FederalSeriesPage({ params }: { params: Promise<{ series: string }> }) {
  const { series } = await params;
  const data = FEDERAL_SERIES.find((f) => f.slug === series);
  if (!data) notFound();

  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: `${data.seriesCode} Federal Checker`, path: `/federal/${data.slug}/` },
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <div className="space-y-4">
        <TrustBar />
        <h1 className="text-3xl font-extrabold text-slate-900">
          {data.seriesCode} {data.title} — Federal Resume Checker (2027)
        </h1>
        <p className="text-base text-slate-600 max-w-3xl">{data.opmSummary}</p>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-slate-800 leading-relaxed max-w-3xl">
          <strong className="font-semibold text-emerald-950">Direct Answer:</strong>{' '}
          To qualify for {data.seriesCode} ({data.title}) on USAJOBS in 2027, your federal resume must include <code className="font-mono text-xs">hours/week</code>, exact <code className="font-mono text-xs">MM/DD/YYYY</code> or <code className="font-mono text-xs">MM/YYYY</code> dates, GS grade/series history, and 52 weeks of Specialized Experience matching OPM qualification standards.
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Mandatory USAJOBS / OPM Fields</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            <li>Hours per week (e.g., 40 hours/week) for every position</li>
            <li>Start and end dates (MM/YYYY or MM/DD/YYYY)</li>
            <li>Target/prior GS Grade &amp; Series ({data.seriesCode})</li>
            <li>Detailed Specialized Experience narrative</li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold">
            <a href="https://www.opm.gov/policy-data-oversight/classification-qualifications/" target="_blank" rel="noopener noreferrer" className="text-sky-700 hover:underline">
              OPM Qualification Standards ↗
            </a>
            <a href="https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" target="_blank" rel="noopener noreferrer" className="text-sky-700 hover:underline">
              USAJOBS Resume Guide ↗
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{data.seriesCode} Specialized Keywords</h2>
          <div className="flex flex-wrap gap-2">
            {data.specializedKeywords.map((k) => (
              <span key={k} className="rounded-md bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-semibold text-sky-900">
                {k}
              </span>
            ))}
          </div>
          <div className="pt-2">
            <Link href="/federal-resume-checker/" className="text-sm font-semibold text-sky-700 hover:underline">
              Open Standalone Federal Resume Checker →
            </Link>
          </div>
        </div>
      </section>

      <UnifiedAuditWorkspace defaultTab="federalOpm" atsPreset="usajobs" defaultFederalMode={true} />
    </main>
  );
}
