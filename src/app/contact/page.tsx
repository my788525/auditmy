import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact AuditMyCV Editorial Team.",
  alternates: { canonical: "https://auditmy.cv/contact/" },
};

export default function ContactPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">Contact AuditMyCV</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        For feedback, bug reports, or editorial corrections, email{" "}
        <a href="mailto:team@auditmy.cv" className="text-emerald-700 underline">
          team@auditmy.cv
        </a>
        . Please do not email confidential personal documents.
      </p>
    </article>
  );
}
