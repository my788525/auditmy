'use client';

import { useState } from 'react';
import Link from 'next/link';
import { InlineOfferConversionHook } from '@/components/InlineOfferConversionHook';

export function ClosingCostNegotiationWidget() {
  const [loanAmount, setLoanAmount] = useState(400000);
  const [sectionA, setSectionA] = useState(1850);
  const [sectionC, setSectionC] = useState(2100);
  const [copied, setCopied] = useState(false);

  const conservativeSavings = Math.round(sectionA * 0.5 + sectionC * 0.15);
  const aggressiveSavings = Math.round(sectionA * 1.0 + sectionC * 0.3);
  const totalEstClosing = Math.round(loanAmount * 0.03);

  const scriptText = `Hi [Loan Officer Name], thanks for sending the Loan Estimate for my $${loanAmount.toLocaleString()} loan. I received a competing Loan Estimate with $0 lender origination/underwriting fees in Section A (versus $${sectionA.toLocaleString()} on this sheet) and lower title/settlement charges in Section C. I prefer working with your team—can you match or waive Section A lender charges so we can lock today?`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-primary/25 bg-primary/5 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Interactive TRID Section A &amp; C Estimator
          </span>
          <h2 className="mt-1 text-xl font-bold text-text">
            Closing Cost Negotiation Savings Calculator
          </h2>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-primary/30 bg-white px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10 print:hidden"
        >
          Print Lender Checklist
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-muted" htmlFor="cc-loan">
            Loan Amount ($)
          </label>
          <input
            id="cc-loan"
            type="number"
            value={loanAmount}
            min={50000}
            step={10000}
            onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-text"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-muted" htmlFor="cc-seca">
            Section A: Lender Fees ($)
          </label>
          <input
            id="cc-seca"
            type="number"
            value={sectionA}
            min={0}
            step={100}
            onChange={(e) => setSectionA(Number(e.target.value) || 0)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-text"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-text-muted" htmlFor="cc-secc">
            Section C: Title/Escrow ($)
          </label>
          <input
            id="cc-secc"
            type="number"
            value={sectionC}
            min={0}
            step={100}
            onChange={(e) => setSectionC(Number(e.target.value) || 0)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-text"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div>
          <div className="text-xs text-text-muted">Est. Total Closing (~3%)</div>
          <div className="text-lg font-bold text-text">${totalEstClosing.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-xs text-text-muted">Realistic Negotiation Target</div>
          <div className="text-lg font-bold text-primary">
            ${conservativeSavings.toLocaleString()} – ${aggressiveSavings.toLocaleString()}
          </div>
        </div>
        <div className="flex items-center justify-start sm:justify-end">
          <Link
            href="/tools/closing-cost-worksheet/"
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-light print:hidden"
          >
            Full 50-State Worksheet &rarr;
          </Link>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-text-muted">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-semibold text-text">Ready-to-Send Loan Officer Email Script</span>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/5 print:hidden"
          >
            {copied ? 'Copied!' : 'Copy Script'}
          </button>
        </div>
        <p className="italic leading-relaxed">{scriptText}</p>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Avg. Buyer Fee Savings: $1,450–$2,600 &middot; 76x ROI
            </span>
            <p className="mt-1.5 text-base font-bold text-slate-900">
              2026 TRID 3-Lender Auditor &amp; Principal Curtailment Lab
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 line-through">$79.00</span>
            <span className="ml-1.5 text-lg font-extrabold text-slate-900">$19.00</span>
          </div>
        </div>
        <div className="my-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <img
            src="/assets/vip/preview-trid-auditor.webp"
            alt="Preview of 2026 TRID 3-Lender Loan Estimate Auditor Excel Workbook"
            className="w-full h-auto block"
            loading="lazy"
          />
        </div>
        <div className="my-3 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
          <div className="mb-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Inside Your Instant ZIP Package:
          </div>
          <ul className="space-y-1">
            <li>&#128202; 01_TRID_3Lender_Loan_Estimate_&_Curtailment_Lab.xlsx <span className="text-slate-400">(Live formulas)</span></li>
            <li>&#128221; 02_Lender_Fee_Match_&_Concession_Scripts.txt <span className="text-slate-400">(5 copy-paste emails)</span></li>
            <li>&#9745;&#65039; 00_START_HERE_Closing_Cost_Checklist.html <span className="text-slate-400">(Printable TRID audit)</span></li>
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            &#128274; 100% Private &amp; Offline &middot; No Phone Number, No Broker Spam Calls, No Subscription
          </span>
          <a
            href="https://mail.lianu.com/api/creem/checkout?pid=prod_1cs9UoTkLspTOZPXweMKUX?redirect_url=https%3A%2F%2Fratefig.com%2Fcheckout%2Fsuccess%2F%3Fzip%3DRateFig-TRID-Loan-Estimate-Auditor-Curtailment-Lab-2026.zip&src=ratefig_ClosingCostNegotiationWidget"
            className="inline-flex items-center rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Unlock Full Excel Pack ($19) &rarr;
          </a>
        </div>
        <InlineOfferConversionHook
          calculationType="2026 TRID 3-Lender Auditor & Closing Cost Negotiation"
          slot="closing_cost_widget"
        />
      </div>
    </div>
  );
}
