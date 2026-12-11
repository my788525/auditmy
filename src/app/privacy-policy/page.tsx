import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy (Zero-Upload)",
  description: "AuditMyCV processes all resume and job description text 100% locally in your browser with zero uploads.",
  alternates: { canonical: "https://auditmy.cv/privacy-policy/" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy — Zero-Upload Guarantee</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        <strong>Zero-Upload · 100% Browser-Local:</strong> Any resume text, job description, or career-gap note you
        paste into AuditMyCV stays strictly in your browser&apos;s memory. We never transmit, log, or store your
        resume content on any server.
      </p>
      <p className="text-slate-700 leading-relaxed">
        We use lightweight, privacy-respecting page-view analytics to understand overall tool usage without
        collecting personal resume data or form inputs.
      </p>
    </article>
  );
}
