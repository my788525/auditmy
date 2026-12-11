import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES } from "@/data/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `https://auditmy.cv/guides/${guide.slug}/` },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    dateModified: guide.updatedAt,
    author: { "@type": "Organization", name: "AuditMyCV Editorial Team" },
    publisher: { "@type": "Organization", name: "AuditMyCV", sameAs: [] },
  };

  return (
    <article className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="space-y-2">
        <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
          Guide · Updated {guide.updatedAt} · By AuditMyCV Editorial Team
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{guide.title}</h1>
        <p className="text-slate-700 leading-relaxed">
          {guide.introText}{" "}
          {guide.introTools.map((tool, idx) => (
            <span key={tool.href}>
              {idx > 0 && " · "}
              <Link href={tool.href} className="text-emerald-700 underline font-medium">
                {tool.label}
              </Link>
            </span>
          ))}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">{guide.comparisonTitle}</h2>
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead className="bg-slate-100 text-slate-900 font-semibold">
              <tr>
                {guide.comparisonHeaders.map((h) => (
                  <th key={h} className="p-3 border-b border-slate-200">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {guide.comparisonRows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{row[0]}</td>
                  <td className="p-3">{row[1]}</td>
                  <td className="p-3">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-1">
          <h3 className="text-sm font-semibold text-rose-900">Before (High Risk)</h3>
          <p className="text-sm text-rose-800">{guide.beforeExample}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1">
          <h3 className="text-sm font-semibold text-emerald-900">After (ATS-Safe)</h3>
          <p className="text-sm text-emerald-800">{guide.afterExample}</p>
        </div>
      </section>

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Key Takeaways</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
          {guide.keyTakeaways.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-2 text-sm text-slate-700">
        <h2 className="text-lg font-semibold text-slate-900">Sources &amp; Benchmark Data</h2>
        <ul className="list-disc pl-5 space-y-1">
          {guide.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            Benchmark Reference:{" "}
            <Link href={guide.dataPageLink.href} className="text-emerald-700 underline font-medium">
              {guide.dataPageLink.label}
            </Link>
          </li>
        </ul>
      </section>
    </article>
  );
}
