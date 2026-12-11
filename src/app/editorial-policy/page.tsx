import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description: "AuditMyCV editorial standards and review process by AuditMyCV Editorial Team.",
  alternates: { canonical: "https://auditmy.cv/editorial-policy/" },
};

export default function EditorialPolicyPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">Editorial Policy</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        All tools, checklists, and guidance on AuditMyCV are authored and reviewed by the AuditMyCV Editorial Team.
        We base our ATS and federal resume rules on documented parser behavior and public USAJOBS/OPM application
        requirements.
      </p>
      <p className="text-slate-700 leading-relaxed">
        We do not accept payment to alter tool scoring or recommend specific resume-writing services.
      </p>
    </article>
  );
}
