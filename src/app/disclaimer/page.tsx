import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "AuditMyCV diagnostic disclaimer.",
  alternates: { canonical: "https://auditmy.cv/disclaimer/" },
};

export default function DisclaimerPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">Disclaimer</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        AuditMyCV provides automated, browser-local resume diagnostics for informational purposes only. Passing an
        ATS or federal resume check does not guarantee an interview or job offer, as employer-specific ATS
        configurations and hiring criteria vary.
      </p>
    </article>
  );
}
