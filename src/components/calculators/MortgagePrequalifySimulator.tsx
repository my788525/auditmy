'use client';

import { useMemo, useState } from 'react';
import { formatCurrency } from '@/lib/format';

type LoanType = 'conventional' | 'fha' | 'va';

interface CreditTier {
  id: string;
  label: string;
  minScore: number;
  rateSpread: number;
  convBackCap: number;
  summary: string;
}

const CREDIT_TIERS: CreditTier[] = [
  {
    id: '760',
    label: '760+ (Prime)',
    minScore: 760,
    rateSpread: 0,
    convBackCap: 0.45,
    summary: 'Best conventional LLPA pricing and highest AUS approval headroom.',
  },
  {
    id: '720',
    label: '720–759 (Strong)',
    minScore: 720,
    rateSpread: 0.15,
    convBackCap: 0.45,
    summary: 'Strong pricing tier; minimal rate adjustments and up to 45% DTI.',
  },
  {
    id: '680',
    label: '680–719 (Good)',
    minScore: 680,
    rateSpread: 0.35,
    convBackCap: 0.43,
    summary: 'Qualifies for Conventional, FHA, and VA; moderate PMI/LLPA impact.',
  },
  {
    id: '640',
    label: '640–679 (Fair)',
    minScore: 640,
    rateSpread: 0.65,
    convBackCap: 0.4,
    summary: 'FHA often outperforms Conventional here due to lower credit-score pricing.',
  },
  {
    id: '580',
    label: '580–639 (FHA Min)',
    minScore: 580,
    rateSpread: 0.95,
    convBackCap: 0.36,
    summary: 'Below standard 620 Conventional floor; FHA (3.5% down) or VA is primary path.',
  },
];

const DEFAULT_BASE_RATES: Record<LoanType, number> = {
  conventional: 6.75,
  fha: 6.25,
  va: 6.15,
};

interface ChecklistItem {
  id: string;
  category: 'Income' | 'Assets' | 'Identity & Credit';
  title: string;
  detail: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'w2',
    category: 'Income',
    title: 'Last 2 Years of W-2 Statements',
    detail: 'All employers for the past 24 months (plus 1099s if you earn commission or bonus income).',
  },
  {
    id: 'tax-returns',
    category: 'Income',
    title: 'Last 2 Years of Federal Tax Returns (IRS Form 1040)',
    detail: 'Complete signed returns with all schedules; required if self-employed, 25%+ owner, or claiming rental income.',
  },
  {
    id: 'pay-stubs',
    category: 'Income',
    title: 'Most Recent 30 Days of Pay Stubs',
    detail: 'Must show year-to-date (YTD) gross earnings, employer name, and regular deductions.',
  },
  {
    id: 'bank-statements',
    category: 'Assets',
    title: 'Last 60 Days of Bank & Asset Statements',
    detail: 'All pages (even blank ones) for checking, savings, brokerage, and 401(k)/IRA accounts for down payment & reserves.',
  },
  {
    id: 'gift-letter',
    category: 'Assets',
    title: 'Down Payment Source / Gift Letter Trail',
    detail: 'Documentation for large non-payroll deposits (>50% of monthly income) or signed donor gift letter.',
  },
  {
    id: 'id-credit',
    category: 'Identity & Credit',
    title: 'Government-Issued Photo ID & SSN',
    detail: 'Driver license or passport plus Social Security Number for soft/hard tri-merge credit verification.',
  },
  {
    id: 'debt-statements',
    category: 'Identity & Credit',
    title: 'Monthly Debt & Housing History',
    detail: 'Current statements for student loans, auto loans, credit card minimums, or 12-month rent payment ledger.',
  },
];

function monthlyPIFactor(annualRatePct: number, years = 30): number {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r <= 0) return 1 / n;
  return (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export function MortgagePrequalifySimulator() {
  const [grossIncome, setGrossIncome] = useState<number>(8500);
  const [monthlyDebt, setMonthlyDebt] = useState<number>(650);
  const [creditTierId, setCreditTierId] = useState<string>('720');
  const [downPayment, setDownPayment] = useState<number>(60000);
  const [loanType, setLoanType] = useState<LoanType>('conventional');
  const [baseRate, setBaseRate] = useState<number>(DEFAULT_BASE_RATES.conventional);
  const [taxInsRatePct, setTaxInsRatePct] = useState<number>(1.55);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({
    w2: true,
    'pay-stubs': true,
  });

  const handleLoanTypeChange = (nextType: LoanType) => {
    setLoanType(nextType);
    setBaseRate(DEFAULT_BASE_RATES[nextType]);
  };

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const results = useMemo(() => {
    const tier = CREDIT_TIERS.find((t) => t.id === creditTierId) ?? CREDIT_TIERS[1];
    const effectiveRate = Math.max(2.5, Math.min(12, baseRate + tier.rateSpread));
    const piFactor = monthlyPIFactor(effectiveRate, 30);
    const annualEscrowRate = Math.max(0, taxInsRatePct) / 100;

    // Program DTI rules (2026 agency guidelines)
    let frontCap = 0.28;
    let backCap = tier.convBackCap;
    let minDownPct = 0.03;

    if (loanType === 'fha') {
      frontCap = 0.31;
      backCap = tier.minScore >= 640 ? 0.43 : 0.43;
      minDownPct = 0.035;
    } else if (loanType === 'va') {
      frontCap = 1.0; // VA has no fixed front-end cap; uses residual income + 41% back-end guideline
      backCap = 0.41;
      minDownPct = 0;
    }

    const currentDebtDti = grossIncome > 0 ? (monthlyDebt / grossIncome) * 100 : 100;
    const maxPitiByFront = grossIncome * frontCap;
    const maxPitiByBack = Math.max(0, grossIncome * backCap - monthlyDebt);
    const maxMonthlyPiti = Math.max(0, Math.min(maxPitiByFront, maxPitiByBack));

    // Solve for max Home Price via binary search so LTV-dependent PMI/MIP is exact
    const computePitiForPrice = (price: number) => {
      const loan = Math.max(0, price - downPayment);
      const ltv = price > 0 ? loan / price : 0;
      const pi = loan * piFactor;
      const taxIns = (price * annualEscrowRate) / 12;
      let mi = 0;
      if (loanType === 'conventional' && ltv > 0.8) {
        const pmiRate = tier.minScore >= 740 ? 0.0045 : tier.minScore >= 680 ? 0.0068 : 0.0095;
        mi = (loan * pmiRate) / 12;
      } else if (loanType === 'fha' && loan > 0) {
        mi = (loan * 0.0055) / 12;
      }
      return { piti: pi + taxIns + mi, pi, taxIns, mi, loan, ltv };
    };

    let lo = downPayment;
    let hi = downPayment + 4000000;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const { piti } = computePitiForPrice(mid);
      if (piti <= maxMonthlyPiti) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    // Cap home price by minimum down payment requirement
    const maxPriceByDown = minDownPct > 0 ? downPayment / minDownPct : Number.POSITIVE_INFINITY;
    const maxHomePrice = Math.floor(Math.min(lo, maxPriceByDown));
    const breakdown = computePitiForPrice(maxHomePrice);

    const projectedFrontDti = grossIncome > 0 ? (breakdown.piti / grossIncome) * 100 : 0;
    const projectedBackDti = grossIncome > 0 ? ((breakdown.piti + monthlyDebt) / grossIncome) * 100 : 0;

    // Prequalification Tier Verdict
    const convIneligibleScore = loanType === 'conventional' && tier.minScore < 620;
    let verdictTitle = 'Tier B — Standard Prequalified';
    let verdictTone: 'emerald' | 'sky' | 'amber' | 'rose' = 'sky';
    let verdictDetail = 'Your income, debt load, and credit tier fit standard 2026 underwriting guidelines.';

    if (maxMonthlyPiti <= 0 || breakdown.loan <= 0 || convIneligibleScore) {
      verdictTitle = convIneligibleScore
        ? 'Pivot Recommended — FHA / VA Eligible'
        : 'Needs Debt Reduction First';
      verdictTone = 'rose';
      verdictDetail = convIneligibleScore
        ? 'Conventional loans generally require a 620+ credit score. Switch to FHA (580+ floor) or VA to unlock prequalification.'
        : 'Existing monthly debts exceed the program back-end DTI ceiling. Reducing revolving debt or adding a co-borrower is required.';
    } else if (projectedBackDti <= 36 && tier.minScore >= 720) {
      verdictTitle = 'Tier A — Pre-Approval Ready';
      verdictTone = 'emerald';
      verdictDetail = 'Strong credit and low debt-to-income headroom. You are positioned for fast automated underwriting (DU/LP) approval.';
    } else if (projectedBackDti > 41 || tier.minScore < 660) {
      verdictTitle = 'Tier C — Conditional / Tight DTI';
      verdictTone = 'amber';
      verdictDetail = 'Eligible, but near program ceilings. Keep 2–3 months of PITI cash reserves and avoid new credit inquiries before closing.';
    }

    // Rate-Lock Readiness
    let lockStatus = 'Lock-Eligible (Compare Float-Down)';
    let lockDetail = 'Compare 30-day vs 45-day lock pricing across at least 3 lenders after ratified contract.';
    if (verdictTone === 'rose') {
      lockStatus = 'Hold — Improve Profile Before Locking';
      lockDetail = 'Resolve credit floor or pay down high-payment debts before requesting a formal rate lock.';
    } else if (tier.minScore >= 740 && breakdown.ltv <= 0.8 && projectedBackDti <= 38) {
      lockStatus = 'Lock-Ready (Prime Pricing Tier)';
      lockDetail = '740+ credit and <=80% LTV avoid conventional LLPA/PMI surcharges — ideal for immediate lock on contract.';
    } else if (tier.minScore < 720 && loanType === 'conventional') {
      lockStatus = 'Conditional — Check FHA vs Conv Spread';
      lockDetail = 'Below 720 credit, conventional LLPAs raise your effective APR; price an FHA quote side-by-side before locking.';
    }

    return {
      tier,
      effectiveRate,
      frontCap,
      backCap,
      currentDebtDti,
      maxMonthlyPiti,
      maxHomePrice,
      breakdown,
      projectedFrontDti,
      projectedBackDti,
      verdictTitle,
      verdictTone,
      verdictDetail,
      lockStatus,
      lockDetail,
    };
  }, [grossIncome, monthlyDebt, creditTierId, downPayment, loanType, baseRate, taxInsRatePct]);

  const completedCount = CHECKLIST_ITEMS.filter((item) => checkedDocs[item.id]).length;

  const badgeColors = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    sky: 'bg-sky-50 border-sky-200 text-sky-900',
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-900',
  }[results.verdictTone];

  return (
    <div className="space-y-8 my-8">
      {/* Interactive Simulator Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden">
        <div className="bg-primary text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white m-0">
              Mortgage Prequalification Readiness &amp; DTI Simulator
            </h2>
            <p className="text-xs text-white/80 mt-0.5 mb-0">
              100% client-side soft-check estimate — no SSN, no email, zero credit impact.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15 text-white">
            2026 Agency Guidelines
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Inputs Panel */}
          <div className="lg:col-span-5 p-6 bg-slate-50/70 border-b lg:border-b-0 lg:border-r border-border space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-text-muted mb-2">
                Target Loan Program
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'conventional', label: 'Conventional' },
                    { id: 'fha', label: 'FHA (3.5%)' },
                    { id: 'va', label: 'VA (0% Down)' },
                  ] as const
                ).map((prog) => (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => handleLoanTypeChange(prog.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      loanType === prog.id
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-white text-text border-border hover:border-primary/50'
                    }`}
                  >
                    {prog.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="prequal-income" className="text-sm font-semibold text-text">
                  Gross Monthly Income
                </label>
                <span className="text-xs text-text-muted">Before taxes</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
                <input
                  id="prequal-income"
                  type="number"
                  min={1000}
                  max={100000}
                  step={250}
                  value={grossIncome}
                  onChange={(e) => setGrossIncome(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2 bg-white border border-border rounded-lg text-sm font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="prequal-debt" className="text-sm font-semibold text-text">
                  Monthly Debt Payments
                </label>
                <span className="text-xs text-text-muted">Auto, student, cards</span>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
                <input
                  id="prequal-debt"
                  type="number"
                  min={0}
                  max={50000}
                  step={50}
                  value={monthlyDebt}
                  onChange={(e) => setMonthlyDebt(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-7 pr-3 py-2 bg-white border border-border rounded-lg text-sm font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prequal-credit" className="block text-sm font-semibold text-text mb-1.5">
                Estimated Credit Score Tier
              </label>
              <select
                id="prequal-credit"
                value={creditTierId}
                onChange={(e) => setCreditTierId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-border rounded-lg text-sm font-medium text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {CREDIT_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-text-muted mt-1">{results.tier.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="prequal-down" className="block text-sm font-semibold text-text mb-1.5">
                  Down Payment
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
                  <input
                    id="prequal-down"
                    type="number"
                    min={0}
                    max={2000000}
                    step={1000}
                    value={downPayment}
                    onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-7 pr-2 py-2 bg-white border border-border rounded-lg text-sm font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prequal-rate" className="block text-sm font-semibold text-text mb-1.5">
                  Base 30-Yr Rate (%)
                </label>
                <input
                  id="prequal-rate"
                  type="number"
                  min={2.5}
                  max={12}
                  step={0.125}
                  value={baseRate}
                  onChange={(e) => setBaseRate(Math.max(2.5, Number(e.target.value) || 6.5))}
                  className="w-full px-3 py-2 bg-white border border-border rounded-lg text-sm font-semibold text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prequal-escrow" className="block text-xs font-semibold text-text-muted mb-1">
                Est. Annual Property Tax + Insurance (% of home value)
              </label>
              <input
                id="prequal-escrow"
                type="number"
                min={0.3}
                max={5}
                step={0.05}
                value={taxInsRatePct}
                onChange={(e) => setTaxInsRatePct(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-1.5 bg-white border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7 p-6 space-y-5">
            <div className={`rounded-xl border p-4 ${badgeColors}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">Prequalification Verdict</span>
                <span className="text-xs font-semibold">
                  Est. Rate: {results.effectiveRate.toFixed(2)}%
                </span>
              </div>
              <div className="text-lg font-bold mt-1">{results.verdictTitle}</div>
              <p className="text-xs mt-1 opacity-90 mb-0">{results.verdictDetail}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
                <div className="text-xs font-semibold text-text-muted uppercase">Max Estimated Loan Amount</div>
                <div className="text-2xl font-extrabold text-primary mt-1">
                  {formatCurrency(results.breakdown.loan)}
                </div>
                <div className="text-xs text-text-muted mt-1">
                  Max Home Price: <strong>{formatCurrency(results.maxHomePrice)}</strong> ({(results.breakdown.ltv * 100).toFixed(1)}% LTV)
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-border">
                <div className="text-xs font-semibold text-text-muted uppercase">Max Monthly Housing (PITI)</div>
                <div className="text-2xl font-extrabold text-text mt-1">
                  {formatCurrency(results.breakdown.piti)}
                  <span className="text-xs font-normal text-text-muted">/mo</span>
                </div>
                <div className="text-xs text-text-muted mt-1">
                  P&amp;I {formatCurrency(results.breakdown.pi)} · Tax/Ins {formatCurrency(results.breakdown.taxIns)}
                  {results.breakdown.mi > 0 ? ` · MI ${formatCurrency(results.breakdown.mi)}` : ''}
                </div>
              </div>
            </div>

            {/* DTI Bars */}
            <div className="space-y-3 p-4 rounded-xl border border-border bg-white">
              <div className="flex justify-between text-xs font-semibold">
                <span>Front-End DTI (Housing / Gross Income)</span>
                <span>
                  {results.projectedFrontDti.toFixed(1)}%{' '}
                  <span className="text-text-muted font-normal">
                    (Cap: {loanType === 'va' ? 'No hard cap' : `${(results.frontCap * 100).toFixed(0)}%`})
                  </span>
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-secondary rounded-full transition-all"
                  style={{ width: `${Math.min(100, (results.projectedFrontDti / 50) * 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs font-semibold pt-1">
                <span>Back-End DTI (Housing + Debts / Gross Income)</span>
                <span>
                  {results.projectedBackDti.toFixed(1)}%{' '}
                  <span className="text-text-muted font-normal">
                    (Cap: {(results.backCap * 100).toFixed(0)}% · Current Debt: {results.currentDebtDti.toFixed(1)}%)
                  </span>
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    results.projectedBackDti > results.backCap * 100 ? 'bg-rose-500' : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.min(100, (results.projectedBackDti / 55) * 100)}%` }}
                />
              </div>
            </div>

            {/* Rate-Lock Readiness */}
            <div className="p-4 rounded-xl border border-border bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-primary">
                  Rate-Lock Readiness: {results.lockStatus}
                </div>
                <p className="text-xs text-text-muted mt-1 mb-0">{results.lockDetail}</p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="print:hidden shrink-0 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-light transition cursor-pointer"
              >
                Print Summary &amp; Checklist
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Summary & Document Checklist (uses global .print-section) */}
      <div className="print-section bg-white rounded-2xl shadow-lg border border-border p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4 mb-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              RateFig Lender Readiness Worksheet
            </div>
            <h3 className="text-xl font-bold text-text mt-1 mb-0">
              Lender Prequalification Document Checklist
            </h3>
            <p className="text-xs text-text-muted mt-1 mb-0">
              Bring this completed worksheet and document packet to compare 3+ lenders within a 14-day credit shopping window.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-text">
              Checklist Progress: {completedCount}/{CHECKLIST_ITEMS.length} Ready
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="print:hidden mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary text-primary text-xs font-semibold hover:bg-primary/5 transition cursor-pointer"
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Snapshot Summary for Print */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 p-4 rounded-xl bg-slate-50 border border-border text-xs">
          <div>
            <div className="text-text-muted">Target Program</div>
            <div className="font-bold text-text uppercase mt-0.5">{loanType}</div>
          </div>
          <div>
            <div className="text-text-muted">Max Loan / Home Price</div>
            <div className="font-bold text-text mt-0.5">
              {formatCurrency(results.breakdown.loan)} / {formatCurrency(results.maxHomePrice)}
            </div>
          </div>
          <div>
            <div className="text-text-muted">Front / Back DTI</div>
            <div className="font-bold text-text mt-0.5">
              {results.projectedFrontDti.toFixed(1)}% / {results.projectedBackDti.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-text-muted">Readiness Tier</div>
            <div className="font-bold text-text mt-0.5">{results.verdictTitle}</div>
          </div>
        </div>

        {/* Interactive Checklist */}
        <div className="space-y-2.5">
          {CHECKLIST_ITEMS.map((item) => {
            const isChecked = !!checkedDocs[item.id];
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer ${
                  isChecked ? 'bg-emerald-50/50 border-emerald-200' : 'bg-white border-border hover:border-primary/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleDoc(item.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-text">{item.title}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-text-muted">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5 mb-0">{item.detail}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
