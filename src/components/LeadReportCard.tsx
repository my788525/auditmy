'use client';

import React, { useState } from 'react';
import { InlineOfferConversionHook } from '@/components/InlineOfferConversionHook';

interface LeadReportCardProps {
  toolName?: string;
  siteDomain?: string;
}

export function LeadReportCard({
  toolName = '2026 Mortgage Prequalification & Closing Cost Worksheet',
  siteDomain = 'ratefig.com',
}: LeadReportCardProps) {
  const [email, setEmail] = useState('');
  const [loanGoal, setLoanGoal] = useState('Conventional 30-Year Fixed Home Purchase');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errMsg, setErrMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setStatus('error');
      setErrMsg('Please enter a valid email address.');
      return;
    }
    setStatus('loading');
    setErrMsg('');
    try {
      const r = await fetch('https://send.lianu.com/api/report/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: clean,
          site: siteDomain,
          calculator_name: `${toolName} — ${loanGoal}`,
          user_inputs: {
            Loan_Track: loanGoal,
            Page_Path: typeof window !== 'undefined' ? window.location.pathname : '/',
          },
          calculated_results: {
            Underwriting_Benchmark: '28/36 Conventional DTI & 2026 FHA/VA Limits',
            Closing_Timeline: '30–45 Days Standard Origination to Clear-to-Close',
          },
        }),
      });
      if (!r.ok) throw new Error('Unable to send worksheet right now.');
      setStatus('success');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setErrMsg(err?.message || 'Delivery error. Please try again.');
    }
  };

  return (
    <div className="my-8 rounded-2xl border border-slate-200 bg-slate-900 text-white p-6 sm:p-8 shadow-lg no-print">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-2">
            2026 Homebuyer Action Kit
          </span>
          <h3 className="text-xl font-bold text-white mb-2">
            Email My Mortgage Prequalification &amp; Lender Comparison Sheet
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Keep a formatted copy of your 28/36 DTI benchmarks and Loan Estimate fee checklist for rate shopping, or print a physical worksheet.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white transition"
            >
              Print / Save PDF Sheet
            </button>
            <a
              href="https://mail.lianu.com/api/creem/checkout?pid=prod_zZEsRI4nhOBLPb3tQp5d1&src=ratefig_LeadReportCard&redirect_url=https%3A%2F%2Fratefig.com%2Ftoolkits%2F%3Fstatus%3Dsuccess"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                fetch('https://send.lianu.com/api/vip/track-click', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ site: 'ratefig.com', product_id: 'prod_zZEsRI4nhOBLPb3tQp5d1', source: 'lead_card_cta' }),
                }).catch(() => {});
              }}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition shadow-md"
            >
              Unlock VIP Junk-Fee Elimination Suite ($39) &rarr;
            </a>
          </div>
        </div>

        <div className="w-full lg:w-80 bg-slate-800/80 border border-slate-700 rounded-xl p-4">
          {status === 'success' ? (
            <div className="text-sm text-emerald-300 font-medium py-3">
              Worksheet dispatched! Check your inbox within 1–2 minutes.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Loan Scenario</label>
                <select
                  value={loanGoal}
                  onChange={(e) => setLoanGoal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-xs text-white"
                >
                  <option value="Conventional 30-Year Fixed Home Purchase">Conventional 30-Year Fixed Purchase</option>
                  <option value="FHA 3.5% Down First-Time Buyer">FHA 3.5% Down First-Time Buyer</option>
                  <option value="15-Year Refinance Break-Even Check">15-Year Refinance Break-Even</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              {status === 'error' && <p className="text-xs text-rose-400">{errMsg}</p>}
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-2 px-4 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 text-xs font-bold text-white transition"
              >
                {status === 'loading' ? 'Sending...' : 'Email Mortgage Worksheet'}
              </button>
            </form>
          )}
        </div>
      </div>
          <div className="mt-3"><a href="https://checkout.dodopayments.com/buy/pdt_0Nrtcu7IdOS64jAbJO7g5?src=ratefig_LeadReportCard&redirect_url=https%3A%2F%2Fratefig.com%2Ftoolkits%2F%3Fstatus%3Dsuccess" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition">Also Get: 2026 Mortgage Principal Curtailment & $100... ($23.99)</a></div>

      <InlineOfferConversionHook
        calculationType={toolName}
        slot="lead_report_card"
        dark={true}
      />

      {/* Corporate Reimbursement & Trust Reassurance */}
      <div className="mt-4 pt-3 border-t border-slate-700/60 text-center flex flex-col gap-1.5">
        <div className="text-xs text-slate-400">
          Need all 36 North America Office Matrix tools?{" "}
          <a
            href="https://checkout.dodopayments.com/buy/pdt_0NryTUNyfdta6f959Z51a?src=ratefig_LeadReportCard&redirect_url=https%3A%2F%2Fratefig.com%2Ftoolkits%2F%3Fstatus%3Dsuccess"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              fetch('https://send.lianu.com/api/vip/track-click', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ site: 'ratefig.com', product_id: 'pdt_0NryTUNyfdta6f959Z51a', source: 'lead_card_pass' }),
              }).catch(() => {});
            }}
            className="text-indigo-400 font-bold hover:underline"
          >
            Get All-Access Monthly Pass ($9.90/mo) →
          </a>
        </div>
        <div className="text-[11px] text-slate-400 flex flex-wrap justify-center items-center gap-2">
          <span>🧾 100% Tax-Deductible &amp; Eligible for Expense Reimbursement</span>
          <span>·</span>
          <span> Apple Pay / G Pay / Visa / MC / AMEX</span>
          <span>·</span>
          <span>🔒 256-Bit SSL Encrypted</span>
        </div>
      </div>
</div>
  );
}
