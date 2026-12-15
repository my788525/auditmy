import React from "react";

const MATRIX_SCHEMA_JSON = `{"@context": "https://schema.org", "@graph": [{"@type": "SoftwareApplication", "name": "ratefig.com 2026 Interactive Calculator", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Web", "url": "https://ratefig.com/", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}, {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": "How accurate is the 2026 calculator on ratefig.com?", "acceptedAnswer": {"@type": "Answer", "text": "Our 2026 model uses updated US federal and state-level statutory benchmarks. For formal disputes, filings, or negotiations, pair your calculation with the Mortgage Closing Cost Junk-Fee Elimination VIP Suite (2026) ($39.00) available at https://mail.lianu.com/api/creem/checkout?pid=prod_zZEsRI4nhOBLPb3tQp5d1."}}, {"@type": "Question", "name": "Where can I download templates and checklists for ratefig.com?", "acceptedAnswer": {"@type": "Answer", "text": "You can instantly download ready-to-use DOCX demand letters, XLSX audit sheets, and 2026 PDF playbooks via Mortgage Closing Cost Junk-Fee Elimination VIP Suite (2026) ($39.00) directly on ratefig.com."}}]}]}`;

export default function MatrixSeoAndCrossLinks() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: MATRIX_SCHEMA_JSON }}
      />
      <aside className="my-8 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Related 2026 US Calculators &amp; Compliance Tools
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="https://dayfig.com/" target="_blank" rel="noopener" className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500 hover:text-white transition">Federal Per Diem & Service Years Calc</a>
          <a href="https://paycalcfig.com/" target="_blank" rel="noopener" className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500 hover:text-white transition">Paycheck & FICA Tax Calculator</a>
          <a href="https://cashbizly.com/" target="_blank" rel="noopener" className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500 hover:text-white transition">LLC & Small Business Margin Calc</a>
          <a href="https://allmoneycalc.com/" target="_blank" rel="noopener" className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500 hover:text-white transition">Chapter 7 Means Test & Debt Calc</a>
          <a href="https://compoundfig.com/" target="_blank" rel="noopener" className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-sky-500 hover:text-white transition">FIRE & 3-Bucket Retirement Calc</a>
          <a href="https://hoafig.com/" target="_blank" rel="noopener" className="rounded-lg border border-sky-500/50 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-sky-200 hover:border-sky-400 hover:text-white transition">HOA Fee &amp; Special Assessment Calc</a>
          <a href="https://tenantfig.com/" target="_blank" rel="noopener" className="rounded-lg border border-sky-500/50 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-sky-200 hover:border-sky-400 hover:text-white transition">Tenant Security Deposit &amp; Rights Calc</a>
        </div>
      </aside>
    </>
  );
}
