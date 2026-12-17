import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES } from "@/data/guides";
import { EDITORIAL_AUTHOR, EDITORIAL_REVIEWER, buildFaqSchema } from "@/lib/schema";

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
    author: EDITORIAL_AUTHOR,
    reviewedBy: EDITORIAL_REVIEWER,
    publisher: { "@type": "Organization", "@id": "https://auditmy.cv/#organization", name: "AuditMyCV", url: "https://auditmy.cv/" },
  };
  const faqLd = guide.faqs?.length ? buildFaqSchema(guide.faqs) : null;

  return (
    <article className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {faqLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      )}
      <header className="space-y-2">
        <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
          Guide · Updated {guide.updatedAt} · AuditMyCV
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

      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">ATS &amp; Recruiter Screening Pipeline (2027)</h2>
        <svg viewBox="0 0 720 120" className="w-full h-auto" role="img" aria-label="ATS parsing and recruiter screening pipeline">
          <rect x="10" y="20" width="150" height="76" rx="10" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
          <text x="85" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">1. File Upload</text>
          <text x="85" y="70" textAnchor="middle" fontSize="11" fill="#475569">DOCX / Text PDF</text>
          <path d="M165 58 L195 58" stroke="#059669" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <rect x="200" y="20" width="150" height="76" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
          <text x="275" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065f46">2. Parser Extraction</text>
          <text x="275" y="70" textAnchor="middle" fontSize="11" fill="#047857">Single-Column Order</text>
          <path d="M355 58 L385 58" stroke="#059669" strokeWidth="2.5" />
          <rect x="390" y="20" width="150" height="76" rx="10" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
          <text x="465" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">3. Keyword &amp; OPM</text>
          <text x="465" y="70" textAnchor="middle" fontSize="11" fill="#475569">JD + GS Alignment</text>
          <path d="M545 58 L575 58" stroke="#059669" strokeWidth="2.5" />
          <rect x="580" y="20" width="130" height="76" rx="10" fill="#0f172a" />
          <text x="645" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">4. Human Review</text>
          <text x="645" y="70" textAnchor="middle" fontSize="11" fill="#cbd5e1">6–10s Skim + Metrics</text>
        </svg>
      </section>

      {guide.sections?.map((sec) => (
        <section key={sec.heading} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">{sec.heading}</h2>
          {sec.paragraphs.map((p, i) => (
            <p key={i} className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}

      {guide.faqs && guide.faqs.length > 0 && (
        <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {guide.faqs.map((faq) => (
              <div key={faq.q} className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900">{faq.q}</h3>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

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
