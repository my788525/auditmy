'use client';

import React, { useMemo, useState } from 'react';

export default function PmiRovAppealClient() {
  const [balance, setBalance] = useState(360000);
  const [monthlyPmi, setMonthlyPmi] = useState(225);
  const [upgrades, setUpgrades] = useState(32000);
  const [targetValue, setTargetValue] = useState(465000);
  const [lenderName, setLenderName] = useState('Loan Servicer Escrow & PMI Dept');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const reqValue80 = Math.round(balance / 0.8);
    const currentLtv = targetValue > 0 ? (balance / targetValue) * 100 : 0;
    const annualPmiSavings = monthlyPmi * 12;
    const meets80 = targetValue >= reqValue80;
    const paydownNeeded = Math.max(0, Math.round(balance - targetValue * 0.8));

    const rovLetter = `RECONSIDERATION OF VALUE (ROV) & PMI REMOVAL REQUEST\nTO: ${lenderName}\n\nDear Valuation & PMI Review Team,\n\nI respectfully request a Reconsideration of Value (ROV) for the recent appraisal/BPO on my property. The valuation omitted documented capital improvements totaling $${upgrades.toLocaleString()} and relied on dated or non-comparable sales.\n\nEnclosed are 3 closed, arm's-length comparable sales within 0.5 miles supporting a fair market value of $${targetValue.toLocaleString()} (resulting in ${currentLtv.toFixed(1)}% LTV against my $${balance.toLocaleString()} principal balance). Removing PMI restores $${annualPmiSavings.toLocaleString()}/yr in household cash flow.\n\nPlease review the attached Comparable Sales Grid and issue an updated PMI cancellation determination.`;

    return { reqValue80, currentLtv, annualPmiSavings, meets80, paydownNeeded, rovLetter };
  }, [balance, monthlyPmi, upgrades, targetValue, lenderName]);

  const copyLetter = () => {
    navigator.clipboard?.writeText(calc.rovLetter).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 my-8">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-semibold text-emerald-950">
        100% Client-Side · Zero Lender or Broker Lead-Gen · Private Lender Appraisals Are Not Shared With County Tax Assessors
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">1. Loan &amp; Valuation Inputs</div>
          <label className="block text-xs font-bold text-slate-800">
            Mortgage Servicer / Dept
            <input type="text" value={lenderName} onChange={(e) => setLenderName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs font-bold text-slate-800">
            Current Mortgage Principal ($)
            <input type="number" min={0} value={balance} onChange={(e) => setBalance(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-xs font-bold text-slate-800">
            Target Market Value from Local Comps ($)
            <input type="number" min={0} value={targetValue} onChange={(e) => setTargetValue(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-bold text-slate-800">
              Monthly PMI ($)
              <input type="number" min={0} value={monthlyPmi} onChange={(e) => setMonthlyPmi(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-bold text-slate-800">
              Omitted Upgrades ($)
              <input type="number" min={0} value={upgrades} onChange={(e) => setUpgrades(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </label>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-slate-900 text-white p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">80% LTV &amp; ROV AUDIT</div>
              <h2 className="text-xl font-extrabold">{calc.meets80 ? 'Qualifies for 80% LTV PMI Removal' : `Need $${calc.paydownNeeded.toLocaleString()} Curtailment for 80% LTV`}</h2>
            </div>
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2 text-right">
              <div className="text-[10px] font-mono text-emerald-300">ANNUAL PMI SAVED</div>
              <div className="text-2xl font-black text-emerald-300">${calc.annualPmiSavings.toLocaleString()}/yr</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-slate-400">80% LTV Target</div>
              <div className="text-base font-bold">${calc.reqValue80.toLocaleString()}</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-slate-400">Your Comps LTV</div>
              <div className="text-base font-bold">{calc.currentLtv.toFixed(1)}%</div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <div className="text-slate-400">HPA Auto-Drop</div>
              <div className="text-base font-bold">78% Original</div>
            </div>
          </div>

          <pre className="rounded-xl bg-black/40 border border-white/10 p-4 text-[11px] font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">{calc.rovLetter}</pre>

          <button type="button" onClick={copyLetter} className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs cursor-pointer transition">
            {copied ? '✓ Copied ROV Rebuttal' : 'Copy Free ROV Rebuttal'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-700">100% Matched Digital Pack · $19 One-Time</div>
          <h3 className="text-lg font-extrabold text-slate-900">RateFig PMI Removal ROV &amp; Property Tax Comps Appeal Pack (2026)</h3>
          <p className="text-xs text-slate-600 mt-1">Includes editable Lender ROV &amp; County Tax Appeal .DOCX letters, Comparable Sales Scoring .XLSX, and HPA 78% Playbook .PDF.</p>
        </div>
        <a
          href="https://checkout.dodopayments.com/buy/pdt_0Nt8vARRO5ygUUQztLuPV"
          target="_blank"
          rel="noopener noreferrer"
          data-offer-action="buy"
          data-offer-id="pdt_0Nt8vARRO5ygUUQztLuPV"
          className="shrink-0 inline-flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-extrabold text-white shadow-md no-underline"
        >
          Get ROV &amp; Comps Pack ($19) →
        </a>
      </div>
    </div>
  );
}
