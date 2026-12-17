import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_AUTHOR, EDITORIAL_REVIEWER, buildArticleSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Editorial Policy & Fact-Checking Standards",
  description:
    "AuditMyCV editorial standards, primary .gov source verification, annual ATS parser testing cadence, and corrections policy.",
  alternates: { canonical: "https://auditmy.cv/editorial-policy/" },
};

export default function EditorialPolicyPage() {
  const schema = buildArticleSchema({
    headline: "AuditMyCV Editorial Policy & Fact-Checking Standards",
    description:
      "How AuditMyCV verifies ATS parser rules and OPM federal resume standards against primary documentation.",
    path: "/editorial-policy/",
    datePublished: "2026-12-11",
    dateModified: "2026-12-17",
    authorName: EDITORIAL_AUTHOR.name,
    authorUrl: EDITORIAL_AUTHOR.url,
    authorJobTitle: EDITORIAL_AUTHOR.jobTitle,
    reviewerName: EDITORIAL_REVIEWER.name,
    reviewerUrl: EDITORIAL_REVIEWER.url,
    reviewerJobTitle: EDITORIAL_REVIEWER.jobTitle,
  });

  return (
    <article className="max-w-3xl space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="space-y-2 border-b border-slate-200 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          E-E-A-T · Editorial Governance
        </p>
        <h1 className="text-3xl font-bold text-slate-900">Editorial Policy</h1>
        <p className="text-sm text-slate-600">
          Authored by{" "}
          <Link href="/about/#daniel-chen" className="text-emerald-700 underline font-medium">
            Daniel Chen
          </Link>{" "}
          · Reviewed by{" "}
          <Link href="/about/#rachel-holloway" className="text-emerald-700 underline font-medium">
            Rachel Holloway
          </Link>{" "}
          · Updated: Dec 17, 2026
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">1. Primary Source Verification</h2>
        <p className="text-slate-700 leading-relaxed">
          All ATS formatting diagnostics, federal resume checklists, and hiring guides on AuditMyCV are authored by
          technical recruiting engineer{" "}
          <Link href="/about/#daniel-chen" className="text-emerald-700 underline">
            Daniel Chen
          </Link>{" "}
          and reviewed for regulatory accuracy by federal HR specialist{" "}
          <Link href="/about/#rachel-holloway" className="text-emerald-700 underline">
            Rachel Holloway
          </Link>
          . Federal rules are verified directly against U.S. Office of Personnel Management (OPM), USAJOBS, EEOC,
          and Department of Labor documentation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">2. Independence &amp; Non-Affiliation</h2>
        <p className="text-slate-700 leading-relaxed">
          We do not accept payment to alter tool scoring, promote specific resume-writing services, or inflate pass
          rates. AuditMyCV is independent and not affiliated with Workday, Greenhouse, Lever, iCIMS, Oracle Taleo,
          or USAJOBS/OPM.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">3. Update Cadence &amp; Corrections</h2>
        <p className="text-slate-700 leading-relaxed">
          Every core tool and benchmark table is audited at least once per hiring cycle (most recently December 17,
          2026) and stamped with a visible update date. Full deterministic scoring rules are documented in our{" "}
          <Link href="/methodology/" className="text-emerald-700 underline">
            Methodology
          </Link>
          . To report a parser edge case or policy update, email{" "}
          <Link href="/contact/" className="text-emerald-700 underline">
            our editorial desk
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
