import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "AuditMyCV affiliate and monetization disclosure.",
  alternates: { canonical: "https://auditmy.cv/affiliate-disclosure/" },
};

export default function AffiliateDisclosurePage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">Affiliate Disclosure</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        AuditMyCV tools are free to use. If we link to partner career or compensation calculators in the future,
        those links do not affect our browser-local resume audit results.
      </p>
    </article>
  );
}
