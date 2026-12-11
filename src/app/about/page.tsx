import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About AuditMyCV",
  description: "About AuditMyCV: zero-upload, browser-local ATS and federal resume diagnostic tools.",
  alternates: { canonical: "https://auditmy.cv/about/" },
};

export default function AboutPage() {
  return (
    <article className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold text-slate-900">About AuditMyCV</h1>
      <p className="text-sm text-slate-500">By AuditMyCV Editorial Team · Updated Dec 11, 2026</p>
      <p className="text-slate-700 leading-relaxed">
        AuditMyCV builds free, zero-upload resume diagnostic tools that run entirely inside your web browser.
        Whether you are applying through Workday, Greenhouse, or USAJOBS, our tools help you identify formatting
        hazards, missing job-description keywords, weak bullet points, and federal resume omissions without sending
        your personal career history to any external server.
      </p>
      <p className="text-slate-700 leading-relaxed">
        Every calculation and text check is executed locally in JavaScript/TypeScript. Learn how our scoring rules
        work on our <Link href="/methodology/" className="text-emerald-700 underline">Methodology</Link> page.
      </p>
    </article>
  );
}
