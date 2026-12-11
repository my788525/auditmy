'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmtPct(value: number): string {
  if (!isFinite(value)) return '0.0%';
  return `${value.toFixed(1)}%`;
}

export function DtiCalculatorWidget() {
  const [annualIncome, setAnnualIncome] = useState(96000);
  const [housing, setHousing] = useState(1800);
  const [otherDebt, setOtherDebt] = useState(450);

  const r = useMemo(() => {
    const grossMonthly = annualIncome / 12;
    const totalDebt = housing + otherDebt;
    const front = grossMonthly > 0 ? (housing / grossMonthly) * 100 : 0;
    const back = grossMonthly > 0 ? (totalDebt / grossMonthly) * 100 : 0;
    return { grossMonthly, front, back };
  }, [annualIncome, housing, otherDebt]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">DTI Ratio Calculator</h3>
          <p className="text-sm text-text-muted">Check your debt-to-income ratio</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Annual Gross Income
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={annualIncome}
              onChange={(e) => setAnnualIncome(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Housing PITI
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={housing}
                onChange={(e) => setHousing(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Other Debt
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={otherDebt}
                onChange={(e) => setOtherDebt(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Front-End DTI</span>
          <span className="text-2xl font-bold text-primary">{fmtPct(r.front)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Back-End DTI</span>
          <span className="text-text font-medium">{fmtPct(r.back)}</span>
        </div>
      </div>

      <a
        href="/tools/dti-ratio-calculator/"
        className="mt-4 block w-full py-3 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-colors text-center"
      >
        Full DTI Breakdown &amp; Thresholds
      </a>

      <Collapsible title="What Is a Good DTI Ratio?">
        <p>
          Debt-to-income (DTI) ratio compares your monthly debt payments to your gross monthly income. Lenders use two figures: the front-end ratio (housing payment alone) and the back-end ratio (all debts combined).
        </p>
        <p>
          The common 28/36 rule says housing should stay under 28% of gross income and total debt under 36%. The CFPB&apos;s Qualified Mortgage standard caps most back-end DTI at 43%. FHA loans allow up to 31% front-end and 43% back-end.
        </p>
      </Collapsible>
    </div>
  );
}
