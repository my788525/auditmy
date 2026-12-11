'use client';

import { useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';

function fmtMoney(value: number, decimals = 0): string {
  if (!isFinite(value)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function fmtPct(value: number): string {
  if (!isFinite(value)) return '0.0%';
  return `${value.toFixed(1)}%`;
}

/**
 * Debt-to-Income (DTI) ratio calculator.
 *
 * Front-end DTI = housing payment / gross monthly income.
 * Back-end DTI  = total monthly debt obligations / gross monthly income.
 *
 * Thresholds reflect widely used US mortgage underwriting guidance:
 *  - The "28/36 rule" (housing <= 28% of gross income; total debt <= 36%).
 *  - The conventional underwriting benchmark of 43% back-end DTI (CFPB pricing rule)
 *    (truth-in-lending / ability-to-repay framework). Source: CFPB.
 *  - FHA officially allows front-end up to 31% and back-end up to 43%.
 *
 * These are benchmarks, not offers. Actual approval depends on credit,
 * assets, loan program, and lender overlays.
 */
export function DtiCalculatorFull() {
  const [annualIncome, setAnnualIncome] = useState(96000);
  const [housing, setHousing] = useState(1800);
  const [otherDebt, setOtherDebt] = useState(450);

  const r = useMemo(() => {
    const grossMonthly = annualIncome / 12;
    const totalDebt = housing + otherDebt;

    const front = grossMonthly > 0 ? (housing / grossMonthly) * 100 : 0;
    const back = grossMonthly > 0 ? (totalDebt / grossMonthly) * 100 : 0;

    // Capacity ceilings at standard thresholds.
    const maxHousing28 = grossMonthly * 0.28;
    const maxTotal36 = grossMonthly * 0.36;
    const maxTotal43 = grossMonthly * 0.43;

    // Headroom before crossing each threshold.
    const housingHeadroom = maxHousing28 - housing;
    const totalHeadroom = maxTotal43 - totalDebt;

    // Verdict logic (educational guidance only).
    let verdict = '';
    let verdictTone: 'good' | 'warn' | 'bad' = 'good';
    if (back <= 36) {
      verdict = 'Within conventional comfort zone (back-end DTI ≤ 36%).';
      verdictTone = 'good';
    } else if (back <= 43) {
      verdict =
        'Acceptable but tighter — back-end DTI is above the 36% guideline but at/under the 43% Underwriting Benchmark. Some lenders require compensating factors.';
      verdictTone = 'warn';
    } else if (back <= 50) {
      verdict =
        'High — back-end DTI exceeds the 43% Underwriting Benchmark. Approval is possible only with strong compensating factors (large reserves, high credit score) and typically at higher rates.';
      verdictTone = 'warn';
    } else {
      verdict =
        'Very high — back-end DTI above 50% is outside standard mortgage guidelines. Most conventional and FHA loans will not qualify without significant exceptions.';
      verdictTone = 'bad';
    }

    return {
      grossMonthly,
      totalDebt,
      front,
      back,
      maxHousing28,
      maxTotal36,
      maxTotal43,
      housingHeadroom,
      totalHeadroom,
      verdict,
      verdictTone,
    };
  }, [annualIncome, housing, otherDebt]);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all';

  const toneClass =
    r.verdictTone === 'good'
      ? 'bg-success/10 border-success/30 text-success'
      : r.verdictTone === 'warn'
        ? 'bg-warning/10 border-warning/30 text-warning'
        : 'bg-danger/10 border-danger/30 text-danger';

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton label="Print / Save as PDF" />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Your Details</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Annual Gross Income
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      value={annualIncome}
                      onChange={(e) => setAnnualIncome(Number(e.target.value) || 0)}
                      className={inputCls}
                    />
                  </div>
                  <p className="text-sm text-text-muted mt-1">
                    Gross (pre-tax) income before deductions.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Monthly Housing Payment (PITI)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      value={housing}
                      onChange={(e) => setHousing(Number(e.target.value) || 0)}
                      className={inputCls}
                    />
                  </div>
                  <p className="text-sm text-text-muted mt-1">
                    Proposed or current rent / principal, interest, taxes &amp; insurance.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">
                    Other Monthly Debt Payments
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      value={otherDebt}
                      onChange={(e) => setOtherDebt(Number(e.target.value) || 0)}
                      className={inputCls}
                    />
                  </div>
                  <p className="text-sm text-text-muted mt-1">
                    Minimums on auto, credit cards, student &amp; personal loans.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Your Debt-to-Income Ratios</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-primary/5 rounded-lg p-5 text-center">
                  <p className="text-sm text-text-muted mb-1">Front-End DTI (Housing)</p>
                  <p className="text-3xl font-bold text-primary">{fmtPct(r.front)}</p>
                  <p className="text-xs text-text-muted mt-2">Housing ÷ gross income</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-5 text-center">
                  <p className="text-sm text-text-muted mb-1">Back-End DTI (Total Debt)</p>
                  <p className="text-3xl font-bold text-secondary">{fmtPct(r.back)}</p>
                  <p className="text-xs text-text-muted mt-2">All debt ÷ gross income</p>
                </div>
              </div>

              <div
                className={`rounded-lg p-4 border text-sm font-medium ${toneClass}`}
              >
                {r.verdict}
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Gross Monthly Income</span>
                  <span className="font-medium text-text">{fmtMoney(r.grossMonthly)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Total Monthly Debt</span>
                  <span className="font-medium text-text">{fmtMoney(r.totalDebt)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Max Housing @ 28% Rule</span>
                  <span className="font-medium text-text">{fmtMoney(r.maxHousing28)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Max Total Debt @ 36% Rule</span>
                  <span className="font-medium text-text">{fmtMoney(r.maxTotal36)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Max Total Debt @ 43% Benchmark</span>
                  <span className="font-medium text-text">{fmtMoney(r.maxTotal43)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-4">How Lenders Read Your DTI</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-background">
                      <th className="px-4 py-3 text-left text-text-muted border-b">Threshold</th>
                      <th className="px-4 py-3 text-left text-text-muted border-b">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-3 border-b text-text font-medium">Front-end ≤ 28%</td>
                      <td className="px-4 py-3 border-b text-text-muted">Conventional housing-payment comfort guideline.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 border-b text-text font-medium">Back-end ≤ 36%</td>
                      <td className="px-4 py-3 border-b text-text-muted">Conventional total-debt comfort guideline.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 border-b text-text font-medium">Back-end ≤ 43%</td>
                      <td className="px-4 py-3 border-b text-text-muted">CFPB Qualified Mortgage general limit (ability-to-repay).</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-text font-medium">FHA 31% / 43%</td>
                      <td className="px-4 py-3 text-text-muted">FHA front-end / back-end ceilings for most borrowers.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
