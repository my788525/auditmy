'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Printer,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Scale,
  Home,
} from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { DodoCheckoutButton } from '@/components/DodoCheckoutButton';
import SmartEngagementBar from '@/components/SmartEngagementBar';
import AirGappedPrivacyShield from '@/components/AirGappedPrivacyShield';

type LienPosition = 'first_conforming' | 'first_jumbo' | 'subordinate';
type FlipWindow = 'none' | 'within_90' | '91_to_180';

const SMALL_LOAN_EXEMPTION_THRESHOLD = 34200; // 2026/2027 CFPB inflation-adjusted tier (12 CFR § 1026.35(c)(2)(ii))

const LIEN_CONFIG: Record<
  LienPosition,
  { label: string; shortLabel: string; spreadThresholdPct: number; citation: string }
> = {
  first_conforming: {
    label: 'First Lien (Conforming)',
    shortLabel: '1st Lien Conforming',
    spreadThresholdPct: 1.5,
    citation: 'APOR + 1.50% (150 bps)',
  },
  first_jumbo: {
    label: 'First Lien (Jumbo)',
    shortLabel: '1st Lien Jumbo',
    spreadThresholdPct: 2.5,
    citation: 'APOR + 2.50% (250 bps)',
  },
  subordinate: {
    label: 'Subordinate Lien (2nd / HELOAN)',
    shortLabel: 'Subordinate Lien',
    spreadThresholdPct: 3.5,
    citation: 'APOR + 3.50% (350 bps)',
  },
};

export function HpmlAppraisalExemption2027Calculator() {
  const [loanAmount, setLoanAmount] = useState<number>(385000);
  const [aprPct, setAprPct] = useState<number>(7.85);
  const [aporPct, setAporPct] = useState<number>(6.15);
  const [lienPosition, setLienPosition] = useState<LienPosition>('first_conforming');
  const [recentFlip, setRecentFlip] = useState<boolean>(false);
  const [flipWindow, setFlipWindow] = useState<Exclude<FlipWindow, 'none'>>('within_90');

  const results = useMemo(() => {
    const safeLoan = Math.max(1000, loanAmount || 0);
    const safeApr = Math.max(0, aprPct || 0);
    const safeApor = Math.max(0, aporPct || 0);

    const cfg = LIEN_CONFIG[lienPosition];
    const hpmlTriggerApr = safeApor + cfg.spreadThresholdPct;
    const actualSpreadPct = safeApr - safeApor;
    const spreadMarginBps = Math.round((safeApr - hpmlTriggerApr) * 100);
    const isHpml = safeApr >= hpmlTriggerApr - 1e-9;

    const isSmallLoanExempt = safeLoan <= SMALL_LOAN_EXEMPTION_THRESHOLD;
    const amountOverExemption = Math.max(0, safeLoan - SMALL_LOAN_EXEMPTION_THRESHOLD);
    const amountUnderExemption = Math.max(0, SMALL_LOAN_EXEMPTION_THRESHOLD - safeLoan);

    // Mandatory appraisal rules apply only if HPML AND NOT small-loan exempt
    const interiorAppraisalRequired = isHpml && !isSmallLoanExempt;
    const secondAppraisalRequired = interiorAppraisalRequired && recentFlip;

    const flipMarkupThresholdPct = flipWindow === 'within_90' ? 10 : 20;

    return {
      safeLoan,
      safeApr,
      safeApor,
      cfg,
      hpmlTriggerApr,
      actualSpreadPct,
      spreadMarginBps,
      isHpml,
      isSmallLoanExempt,
      amountOverExemption,
      amountUnderExemption,
      interiorAppraisalRequired,
      secondAppraisalRequired,
      flipMarkupThresholdPct,
    };
  }, [loanAmount, aprPct, aporPct, lienPosition, recentFlip, flipWindow]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden">
        {/* Top Toolbar */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-sm font-bold tracking-tight m-0 text-white">
                2027 CFPB HPML Appraisal Exemption &amp; APOR Threshold Checker
              </h2>
              <p className="text-[11px] text-slate-300 m-0">
                12 CFR § 1026.35 · Federal Register (2026-11-30) · $34,200 Small-Loan Tier
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Compliance Sheet
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* LEFT: Inputs */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 bg-slate-50/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
                Loan &amp; APOR Parameters
              </span>
              <span className="text-[11px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                TILA § 1026.35
              </span>
            </div>

            {/* Quick Presets */}
            <div>
              <span className="block text-[11px] font-semibold text-text-muted mb-1.5">
                Quick Scenario Presets
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setLoanAmount(32000);
                    setAprPct(8.25);
                    setAporPct(6.15);
                    setLienPosition('first_conforming');
                    setRecentFlip(false);
                  }}
                  className="px-2 py-1.5 rounded-lg border border-border bg-white hover:border-primary text-[11px] font-semibold text-text transition cursor-pointer"
                >
                  $32k Small-Loan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoanAmount(385000);
                    setAprPct(7.85);
                    setAporPct(6.15);
                    setLienPosition('first_conforming');
                    setRecentFlip(true);
                    setFlipWindow('within_90');
                  }}
                  className="px-2 py-1.5 rounded-lg border border-border bg-white hover:border-primary text-[11px] font-semibold text-text transition cursor-pointer"
                >
                  HPML + Flip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoanAmount(925000);
                    setAprPct(8.1);
                    setAporPct(6.15);
                    setLienPosition('first_jumbo');
                    setRecentFlip(false);
                  }}
                  className="px-2 py-1.5 rounded-lg border border-border bg-white hover:border-primary text-[11px] font-semibold text-text transition cursor-pointer"
                >
                  Jumbo (+2.5%)
                </button>
              </div>
            </div>

            {/* Loan Amount */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="hpml-loan-amount" className="text-xs font-bold text-text">
                  Loan Amount ($)
                </label>
                <span className="text-xs font-mono font-bold text-primary">
                  {formatCurrency(results.safeLoan)}
                </span>
              </div>
              <input
                id="hpml-loan-amount"
                type="number"
                min={1000}
                max={10000000}
                step={500}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-white text-sm font-mono font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-[11px] text-text-muted mt-1 mb-0">
                CFPB small-loan HPML appraisal exemption cap:{' '}
                <strong className="text-text">{formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)}</strong>
              </p>
            </div>

            {/* APR and APOR */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="hpml-apr" className="block text-xs font-bold text-text mb-1">
                  Loan APR (%)
                </label>
                <input
                  id="hpml-apr"
                  type="number"
                  min={0}
                  max={30}
                  step={0.05}
                  value={aprPct}
                  onChange={(e) => setAprPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white text-sm font-mono font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-[11px] text-text-muted">From Loan Estimate p. 3</span>
              </div>
              <div>
                <label htmlFor="hpml-apor" className="block text-xs font-bold text-text mb-1">
                  Current APOR (%)
                </label>
                <input
                  id="hpml-apor"
                  type="number"
                  min={0}
                  max={25}
                  step={0.05}
                  value={aporPct}
                  onChange={(e) => setAporPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-white text-sm font-mono font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-[11px] text-text-muted">FFIEC weekly APOR</span>
              </div>
            </div>

            {/* Lien Position */}
            <div>
              <span className="block text-xs font-bold text-text mb-1.5">
                Lien Position &amp; Loan Tier
              </span>
              <div className="space-y-1.5">
                {(Object.keys(LIEN_CONFIG) as LienPosition[]).map((key) => {
                  const item = LIEN_CONFIG[key];
                  const active = lienPosition === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLienPosition(key)}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition flex items-center justify-between cursor-pointer ${
                        active
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-border bg-white text-text hover:border-slate-400'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-[11px]">{item.citation}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent Property Flip (< 180 Days) */}
            <div className="p-3.5 rounded-xl border border-border bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-text flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-primary" />
                    Recent Property Flip (&lt; 180 Days)
                  </div>
                  <p className="text-[11px] text-text-muted m-0">
                    Seller acquired the property within the last 180 days?
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={recentFlip}
                  onClick={() => setRecentFlip((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    recentFlip ? 'bg-amber-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      recentFlip ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {recentFlip && (
                <div className="pt-2 border-t border-border/70 space-y-1.5">
                  <span className="block text-[11px] font-semibold text-text-muted">
                    Resale Holding Period &amp; Price Markup Trigger:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFlipWindow('within_90')}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                        flipWindow === 'within_90'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-border bg-white text-text-muted'
                      }`}
                    >
                      ≤ 90 Days (&gt;10% markup)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlipWindow('91_to_180')}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                        flipWindow === '91_to_180'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-border bg-white text-text-muted'
                      }`}
                    >
                      91–180 Days (&gt;20% markup)
                    </button>
                  </div>
                </div>
              )}
            </div>

            <AirGappedPrivacyShield />
          </div>

          {/* RIGHT: Results & Compliance Output */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-5">
            {/* Primary Verdict Banner */}
            <div
              className={`rounded-xl p-4 border-2 ${
                !results.isHpml
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : results.isSmallLoanExempt
                  ? 'border-sky-300 bg-sky-50/70'
                  : 'border-amber-400 bg-amber-50/80'
              }`}
            >
              <div className="flex items-start gap-3">
                {!results.isHpml ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : results.isSmallLoanExempt ? (
                  <ShieldCheck className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                        !results.isHpml
                          ? 'bg-emerald-600 text-white'
                          : results.isSmallLoanExempt
                          ? 'bg-sky-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {!results.isHpml
                        ? 'NOT AN HPML'
                        : results.isSmallLoanExempt
                        ? 'HPML — SMALL-LOAN EXEMPT'
                        : 'HPML — FULL APPRAISAL MANDATED'}
                    </span>
                    <span className="text-xs font-mono font-semibold text-text-muted">
                      Spread: {results.actualSpreadPct >= 0 ? '+' : ''}
                      {results.actualSpreadPct.toFixed(2)}% vs. {results.cfg.spreadThresholdPct.toFixed(2)}% trigger
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-text m-0">
                    {!results.isHpml
                      ? 'Standard Appraisal Rules Apply (Below APOR Threshold)'
                      : results.isSmallLoanExempt
                      ? `Exempt Under 2027 CFPB Small-Loan Tier (≤ ${formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)})`
                      : 'Mandatory Interior Physical Appraisal & HPML Protections Active'}
                  </h3>

                  <p className="text-xs sm:text-sm text-text-muted mt-1 mb-0 leading-relaxed">
                    {!results.isHpml ? (
                      <>
                        Your loan APR (<strong>{results.safeApr.toFixed(2)}%</strong>) is{' '}
                        <strong>{Math.abs(results.spreadMarginBps)} bps below</strong> the{' '}
                        {results.cfg.shortLabel} HPML trigger of{' '}
                        <strong>{results.hpmlTriggerApr.toFixed(2)}%</strong>. Federal TILA § 1026.35(c) HPML appraisal mandates do not apply.
                      </>
                    ) : results.isSmallLoanExempt ? (
                      <>
                        Your APR (<strong>{results.safeApr.toFixed(2)}%</strong>) exceeds the{' '}
                        {results.cfg.shortLabel} HPML threshold (<strong>{results.hpmlTriggerApr.toFixed(2)}%</strong>) by{' '}
                        <strong>+{results.spreadMarginBps} bps</strong>, making it an HPML. However, because the loan amount (
                        <strong>{formatCurrency(results.safeLoan)}</strong>) is{' '}
                        <strong>{formatCurrency(results.amountUnderExemption)}</strong> at or below the{' '}
                        <strong>{formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)}</strong> CFPB exemption ceiling, it is exempt from TILA § 1026.35(c) HPML appraisal rules.
                      </>
                    ) : (
                      <>
                        Your APR (<strong>{results.safeApr.toFixed(2)}%</strong>) exceeds the{' '}
                        {results.cfg.shortLabel} HPML trigger (<strong>{results.hpmlTriggerApr.toFixed(2)}%</strong>) by{' '}
                        <strong>+{results.spreadMarginBps} bps</strong>, and your loan exceeds the{' '}
                        <strong>{formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)}</strong> small-loan exemption by{' '}
                        <strong>{formatCurrency(results.amountOverExemption)}</strong>.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* 3-Card Statutory Breakdown */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-border bg-slate-50/70">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  APOR Trigger Rate
                </div>
                <div className="text-xl font-extrabold font-mono text-text mt-0.5">
                  {results.hpmlTriggerApr.toFixed(2)}%
                </div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  {results.safeApor.toFixed(2)}% APOR + {results.cfg.spreadThresholdPct.toFixed(2)}%
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-slate-50/70">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Small-Loan Exemption
                </div>
                <div
                  className={`text-xl font-extrabold font-mono mt-0.5 ${
                    results.isSmallLoanExempt ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {results.isSmallLoanExempt ? 'QUALIFIES' : 'EXCEEDS CAP'}
                </div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  Cap: {formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)} (12 CFR § 1026.35)
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-slate-50/70">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Anti-Flipping 2nd Appraisal
                </div>
                <div
                  className={`text-xl font-extrabold font-mono mt-0.5 ${
                    results.secondAppraisalRequired ? 'text-amber-700' : 'text-slate-700'
                  }`}
                >
                  {results.secondAppraisalRequired ? 'REQUIRED ($0 FEE)' : 'NOT TRIGGERED'}
                </div>
                <div className="text-[11px] text-text-muted mt-0.5">
                  {recentFlip
                    ? `Flip <180d (>${results.flipMarkupThresholdPct}% markup rule)`
                    : 'No flip within 180 days'}
                </div>
              </div>
            </div>

            {/* Statutory Protections Checklist */}
            <div className="rounded-xl border border-border bg-white p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted m-0">
                Mandatory Consumer Protections &amp; Lender Duties
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2.5">
                  {results.interiorAppraisalRequired ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="text-text">Interior Physical Inspection (12 CFR § 1026.35(c)(3)):</strong>{' '}
                    <span className="text-text-muted">
                      {results.interiorAppraisalRequired
                        ? 'Lender MUST obtain a written appraisal by a certified/licensed appraiser who physically inspects the interior. Exterior-only drive-bys, AVMs, and appraisal waivers are prohibited (unless QM-exempt).'
                        : 'Not mandated under HPML rules for this scenario (standard agency/lender valuation rules apply).'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  {results.secondAppraisalRequired ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="text-text">Anti-Flipping Second Appraisal (12 CFR § 1026.35(c)(4)):</strong>{' '}
                    <span className="text-text-muted">
                      {results.secondAppraisalRequired
                        ? `Because the property was acquired within 180 days, if the resale price exceeds the seller's acquisition price by >${results.flipMarkupThresholdPct}%, the lender MUST obtain a second independent interior appraisal and CANNOT charge you for it ($0 borrower fee).`
                        : 'Not triggered. Second-appraisal anti-flipping rule only applies to non-exempt HPMLs on properties resold within 180 days above the 10% (≤90d) or 20% (91–180d) markup threshold.'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text">Free Copy 3 Business Days Before Closing (12 CFR § 1026.35(c)(6)):</strong>{' '}
                    <span className="text-text-muted">
                      For covered HPMLs (and all first-lien dwellings under ECOA 12 CFR § 1002.14), the lender must deliver a free copy of every appraisal at least 3 business days prior to consummation.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <SmartEngagementBar
              productId="prod_2ItCgsXe7hMx7iWnjpoqEn"
              source="hpml_2027_floating_bar"
              label="Export HPML &amp; TRID Audit ($4.99)"
              calcName="2027 HPML Appraisal Exemption Check"
            />

            {/* Result-Anchored Conversion CTA */}
            <div className="rounded-xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  {results.interiorAppraisalRequired
                    ? 'HPML Appraisal & TRID Fee Protection'
                    : 'TRID Closing Disclosure Audit Kit'}
                </span>
                <span className="text-[11px] font-mono text-emerald-800">
                  Loan: {formatCurrency(results.safeLoan)} · {results.cfg.shortLabel}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-text mb-1">
                  {results.secondAppraisalRequired
                    ? 'Protect Yourself From Illegal Second-Appraisal Charges & Section A/B Junk Fees'
                    : 'Audit Your Loan Estimate & Appraisal Fees Under CFPB 0% Tolerance Rules'}
                </h3>
                <p className="text-xs text-text-muted leading-relaxed m-0">
                  {results.secondAppraisalRequired
                    ? `On a ${formatCurrency(results.safeLoan)} HPML flip, lenders are legally barred from charging you for the mandatory second appraisal (12 CFR § 1026.35(c)(4)(v)), and first-appraisal + origination fees are locked at 0% TRID tolerance.`
                    : `Whether your ${formatCurrency(results.safeLoan)} loan triggers HPML appraisal rules or not, Section B appraisal fees and Section A origination points are subject to 0% CFPB tolerance under 12 CFR § 1026.19(e).`}
                </p>
              </div>

              <div className="pt-2 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-lg font-extrabold text-text">$19.00</span>
                  <span className="text-[11px] text-text-muted ml-2">
                    Instant .XLSX + .DOCX Download · 100% Air-Gapped
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <DodoCheckoutButton
                    productId="prod_1cs9UoTkLspTOZPXweMKUX"
                    zipFile="RateFig-TRID-Closing-Disclosure-Audit-Defense-Kit.zip"
                    source="hpml_2027_calc_suite"
                    label="Get TRID & Appraisal Defense Suite ($19) →"
                  />
                  <DodoCheckoutButton
                    productId="prod_2ItCgsXe7hMx7iWnjpoqEn"
                    zipFile="RateFig-Lender-Fee-Tolerance-Violation-Demand-Pack.zip"
                    source="hpml_2027_calc_quick"
                    label="Fee Cure Pack ($4.99)"
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-white px-3 py-2 text-xs font-bold text-text hover:bg-slate-50 transition cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-text-muted border-t border-emerald-200/50">
                <span>Want to audit your Loan Estimate first?</span>
                <Link
                  href="/tools/trid-loan-estimate-auditor/"
                  className="font-medium text-primary hover:underline"
                >
                  Open Free TRID Loan Estimate Auditor →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1-Page Printable Compliance Sheet (@media print only) */}
      <div
        id="print-area"
        className="print-section hidden print:block bg-white text-slate-900 p-6 max-w-4xl mx-auto"
      >
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-end">
          <div>
            <h1 className="text-lg font-bold uppercase tracking-wide text-slate-900 m-0">
              2027 CFPB HPML Appraisal Exemption &amp; APOR Audit Sheet
            </h1>
            <p className="text-xs text-slate-600 m-0">
              12 CFR § 1026.35 · {results.cfg.label} · Small-Loan Exemption Cap: {formatCurrency(SMALL_LOAN_EXEMPTION_THRESHOLD)}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>Prepared: {new Date().toLocaleDateString('en-US')}</div>
            <div>ratefig.com/tools/hpml-appraisal-exemption-2027/</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
          <div className="border border-slate-300 p-3 rounded">
            <div className="font-bold uppercase text-slate-700 mb-1">Loan Inputs</div>
            <div>Loan Amount: <strong>{formatCurrency(results.safeLoan)}</strong></div>
            <div>Loan APR: <strong>{results.safeApr.toFixed(2)}%</strong></div>
            <div>Current APOR: <strong>{results.safeApor.toFixed(2)}%</strong></div>
            <div>Lien Position: <strong>{results.cfg.label}</strong></div>
            <div>Recent Flip (&lt;180 days): <strong>{recentFlip ? 'Yes' : 'No'}</strong></div>
          </div>
          <div className="border border-slate-300 p-3 rounded">
            <div className="font-bold uppercase text-slate-700 mb-1">Statutory Determination</div>
            <div>HPML Status: <strong>{results.isHpml ? 'HPML' : 'Not HPML'}</strong></div>
            <div>Trigger APR: <strong>{results.hpmlTriggerApr.toFixed(2)}%</strong></div>
            <div>Small-Loan Exempt: <strong>{results.isSmallLoanExempt ? 'Yes' : 'No'}</strong></div>
            <div>Interior Physical Appraisal: <strong>{results.interiorAppraisalRequired ? 'Mandatory' : 'Not Mandated'}</strong></div>
            <div>2nd Flip Appraisal: <strong>{results.secondAppraisalRequired ? 'Mandatory ($0 to borrower)' : 'Not Triggered'}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
