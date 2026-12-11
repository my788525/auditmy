'use client';

import React, { useState } from 'react';

interface InlineOfferConversionHookProps {
  calculationType?: string;
  slot?: string;
  dark?: boolean;
}

export function InlineOfferConversionHook({
  calculationType = '2026 TRID Loan Estimate Auditor & Principal Curtailment Lab',
  slot = 'inline',
  dark = false,
}: InlineOfferConversionHookProps) {
  const [sampleOpen, setSampleOpen] = useState(false);
  const [emailFormOpen, setEmailFormOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [emailErr, setEmailErr] = useState('');

  const track = (eventName: string, payload: Record<string, unknown>) => {
    if (
      typeof window !== 'undefined' &&
      typeof (window as unknown as { matrixTrack?: (e: string, p?: Record<string, unknown>) => void }).matrixTrack === 'function'
    ) {
      (window as unknown as { matrixTrack: (e: string, p?: Record<string, unknown>) => void }).matrixTrack(eventName, payload);
    }
  };

  const handleToggleSample = () => {
    const next = !sampleOpen;
    setSampleOpen(next);
    if (next) {
      track('SampleOpened', {
        site: 'ratefig.com',
        slot,
        calculation_type: calculationType,
      });
    }
  };

  const handleOpenEmailForm = () => {
    const next = !emailFormOpen;
    setEmailFormOpen(next);
    if (next) {
      track('EmailFormOpened', {
        site: 'ratefig.com',
        slot,
        calculation_type: calculationType,
      });
    }
  };

  const handleSendSample = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = recipientEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setEmailStatus('error');
      setEmailErr('Please enter a valid email address.');
      return;
    }
    setEmailStatus('sending');
    setEmailErr('');
    try {
      const res = await fetch('https://send.lianu.com/api/report/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient_email: clean,
          site_domain: 'ratefig.com',
          calculation_type: calculationType,
          summary_data: `Free TRID & Mortgage Sample Excerpt requested from ${slot} (${calculationType})`,
        }),
      });
      if (!res.ok) throw new Error('Unable to send free sample right now.');
      setEmailStatus('sent');
      setRecipientEmail('');
      track('EmailSubmitted', {
        site: 'ratefig.com',
        slot,
        calculation_type: calculationType,
      });
    } catch (err: unknown) {
      setEmailStatus('error');
      setEmailErr(err instanceof Error ? err.message : 'Delivery error. Please try again.');
    }
  };

  return (
    <div className="mt-3 space-y-3">
      {/* Secondary Conversion Hook Row */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleToggleSample}
          className={
            dark
              ? 'inline-flex items-center rounded-lg border border-amber-400/50 bg-slate-800 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-slate-700 transition cursor-pointer'
              : 'inline-flex items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50 transition cursor-pointer'
          }
        >
          Preview Sample (Free) ▾
        </button>
        <a
          href="/toolkits/"
          className={
            dark
              ? 'text-xs font-bold text-indigo-300 hover:text-indigo-200 underline'
              : 'text-xs font-bold text-emerald-700 hover:text-emerald-800 underline'
          }
        >
          Or Customize w/ AI →
        </a>
      </div>

      {/* 40/60 Redacted Sample Preview Box */}
      {sampleOpen && (
        <div
          className={
            dark
              ? 'rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-200 space-y-2.5'
              : 'rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-800 space-y-2.5 shadow-xs'
          }
        >
          <div className={dark ? 'text-[10.5px] font-bold uppercase tracking-wider text-emerald-400' : 'text-[10.5px] font-bold uppercase tracking-wider text-emerald-700'}>
            40% Clear Sample Excerpt · 2026 TRID &amp; Mortgage Audit
          </div>
          <div className="leading-relaxed space-y-1">
            <p>
              <strong>1. TRID Section A &amp; B Junk-Fee Benchmarks:</strong> Flag lender origination/processing charges exceeding $0–$995 and verify 0% tolerance violations on Section A lender fees vs. 10% cumulative tolerance on Section C title/settlement services.
            </p>
            <p>
              <strong>2. Principal Curtailment Impact ($400k @ 6.50%):</strong> Adding $250/mo extra principal cuts 6.2 years off a 30-year fixed schedule and saves $108,420+ in lifetime interest.
            </p>
          </div>
          <div
            aria-hidden="true"
            className="border-t border-dashed border-slate-300 dark:border-slate-700 pt-2.5 leading-relaxed blur-[4px] select-none pointer-events-none opacity-80"
          >
            <p>
              <strong>3. Word-for-Word Loan Officer Rate-Match &amp; Fee-Waiver Scripts (Locked 60%):</strong> Copy-paste escalation templates citing Regulation Z (12 CFR § 1026.19) to force a Section A lender credit or matched par rate before rate-lock expiration.
            </p>
            <p>
              <strong>4. 3-Lender Side-by-Side Excel Solver &amp; Amortization Waterfall (Locked):</strong> Automated basis-point APR verification, 5-year breakeven points solver, and Closing Disclosure tolerance cure calculator.
            </p>
          </div>
        </div>
      )}

      {/* Inline Email Free Sample Mini-Form */}
      <div className={dark ? 'pt-2 border-t border-slate-700/70' : 'pt-2.5 border-t border-slate-200/80'}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleOpenEmailForm}
            className={
              dark
                ? 'text-xs font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer'
                : 'text-xs font-bold text-slate-900 hover:text-emerald-700 underline cursor-pointer'
            }
          >
            ✉ Email Free Sample
          </button>
          <span className={dark ? 'text-[11px] text-slate-400' : 'text-[11px] text-slate-500'}>
            Get the 2026 TRID &amp; Rate-Match Sample Excerpt in your inbox
          </span>
        </div>

        {emailFormOpen && (
          <form onSubmit={handleSendSample} className="mt-2.5 flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="you@example.com"
              className={
                dark
                  ? 'flex-1 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-400'
                  : 'flex-1 rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500'
              }
            />
            <button
              type="submit"
              disabled={emailStatus === 'sending'}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs transition cursor-pointer"
            >
              {emailStatus === 'sending' ? 'Sending...' : 'Send Free Sample'}
            </button>
          </form>
        )}
        {emailStatus === 'sent' && (
          <p className="mt-1.5 text-[11px] font-semibold text-emerald-600">
            Sample sent! Check your inbox within 1–2 minutes.
          </p>
        )}
        {emailStatus === 'error' && (
          <p className="mt-1.5 text-[11px] font-semibold text-rose-600">{emailErr}</p>
        )}
      </div>
    </div>
  );
}
