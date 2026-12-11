'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmt0(n: number): string {
  if (!isFinite(n)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export function RefinanceBreakEvenWidget() {
  const [balance, setBalance] = useState(240000);
  const [oldRate, setOldRate] = useState(7.5);
  const [newRate, setNewRate] = useState(6.5);

  const result = useMemo(() => {
    const years = 30;
    if (balance <= 0 || oldRate <= 0 || newRate <= 0) {
      return { savings: 0, breakEven: 'N/A' };
    }
    const oldMR = oldRate / 100 / 12;
    const newMR = newRate / 100 / 12;
    const n = years * 12;
    const oldPay =
      (balance * (oldMR * Math.pow(1 + oldMR, n))) /
      (Math.pow(1 + oldMR, n) - 1);
    const newPay =
      (balance * (newMR * Math.pow(1 + newMR, n))) /
      (Math.pow(1 + newMR, n) - 1);
    const savings = Math.max(0, oldPay - newPay);
    const closingCosts = balance * 0.02;
    const breakEvenMonths =
      savings > 0 ? Math.ceil(closingCosts / savings) : Infinity;
    return {
      savings,
      breakEven: breakEvenMonths === Infinity ? 'N/A' : `~${breakEvenMonths} months`,
    };
  }, [balance, oldRate, newRate]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-accent"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">Refinance Break-Even Calculator</h3>
          <p className="text-sm text-text-muted">Is refinancing worth it?</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Current Loan Balance
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
              placeholder="240,000"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Old Rate</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.01"
                value={oldRate}
                onChange={(e) => setOldRate(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
                placeholder="7.50"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">New Rate</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.01"
                value={newRate}
                onChange={(e) => setNewRate(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
                placeholder="6.50"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Monthly Savings</span>
          <span className="text-2xl font-bold text-accent">{fmt0(result.savings)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Break-Even Months</span>
          <span className="text-text">{result.breakEven}</span>
        </div>
      </div>

      <a
        href="/mortgage-refinance-break-even-calculator/"
        className="mt-4 block w-full py-3 bg-accent hover:bg-cyan-600 text-white font-medium rounded-lg transition-colors text-center"
      >
        View Break-Even Analysis
      </a>

      <Collapsible title="Learn More About Refinance Break-Even" accent="accent">
        <p>
          Is refinancing your mortgage worth it? Our refinance break-even calculator helps you determine how long it will take to recoup closing costs through monthly savings from a lower interest rate.
        </p>
        <p>
          The break-even point is crucial when considering refinance options. If you plan to stay in your home beyond the break-even period, refinancing can save you thousands of dollars over the life of the loan.
        </p>
        <p>
          Key factors include your current interest rate, new interest rate, loan balance, remaining term, and closing costs. Use this calculator to evaluate whether refinancing makes financial sense for you.
        </p>
      </Collapsible>
    </div>
  );
}
