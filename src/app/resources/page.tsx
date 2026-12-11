import type { Metadata } from "next";
import { ResourceKitsClient } from "@/components/ResourceKitsClient";

export const metadata: Metadata = {
  title: "Free ATS & Federal Resume Resource Kits (2026)",
  description:
    "Download free 2026 ATS-safe resume templates, USAJOBS OPM compliance checklists, 150+ quantified action verbs, and EEOC-compliant career gap scripts.",
  alternates: {
    canonical: "https://auditmy.cv/resources/",
  },
};

export default function ResourcesPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold text-slate-900">
          Free ATS &amp; Federal Resume Resource Kits (2026)
        </h1>
        <p className="text-slate-700 max-w-3xl leading-relaxed">
          Get instant access to our 4 practical resume toolkits: an ATS-safe single-column template,
          USAJOBS OPM 2-page &amp; 5-page compliance checklist, 150+ quantified action verbs, and
          EEOC-compliant career gap scripts. Just enter your email to unlock all downloads.
        </p>
      </section>

      <ResourceKitsClient />
    </div>
  );
}
