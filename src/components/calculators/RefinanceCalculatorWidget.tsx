'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmt2(n: number): string {
  if (!isFinite(n)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function RefinanceCalculatorWidget() {
  const [balance, setBalance] = useState(240000);
  const [currentRate, setCurrentRate] = useState(7.5);
  const [newRate, setNewRate] = useState(6.5);
  const [term, setTerm] = useState(30);

  const result = useMemo(() => {
    if (balance <= 0 || currentRate <= 0 || newRate <= 0 || term <= 0) {
      return { savings: 0, breakEven: 'N/A' };
    }
    const curMR = currentRate / 100 / 12;
    const newMR = newRate / 100 / 12;
    const n = term * 12;
    const curPay =
      (balance * (curMR * Math.pow(1 + curMR, n))) /
      (Math.pow(1 + curMR, n) - 1);
    const newPay =
      (balance * (newMR * Math.pow(1 + newMR, n))) /
      (Math.pow(1 + newMR, n) - 1);
    const savings = Math.max(0, curPay - newPay);
    const closingCosts = balance * 0.02;
    const breakEvenMonths =
      savings > 0 ? Math.ceil(closingCosts / savings) : Infinity;
    return {
      savings,
      breakEven: breakEvenMonths === Infinity ? 'N/A' : `~${breakEvenMonths} months`,
    };
  }, [balance, currentRate, newRate, term]);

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
          <h3 className="font-semibold text-text">Refinance Calculator</h3>
          <p className="text-sm text-text-muted">Calculate refinance savings</p>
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
            <label className="block text-sm font-medium text-text-muted mb-2">Current Rate</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.01"
                value={currentRate}
                onChange={(e) => setCurrentRate(Number(e.target.value) || 0)}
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
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Remaining Term</label>
          <select
            value={term}
            onChange={(e) => setTerm(Number(e.target.value))}
            className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all bg-white"
          >
            <option value="30">30 Years</option>
            <option value="15">15 Years</option>
            <option value="20">20 Years</option>
          </select>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Monthly Savings</span>
          <span className="text-2xl font-bold text-accent">{fmt2(result.savings)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Break-Even Period</span>
          <span className="text-text">{result.breakEven}</span>
        </div>
      </div>

      <a
        href="/tools/refinance-calculator/"
        className="mt-4 block w-full py-3 bg-accent hover:bg-cyan-600 text-white font-medium rounded-lg transition-colors text-center"
      >
        View Refinance Analysis
      </a>

      <Collapsible title="Learn More About Mortgage Refinancing" accent="accent">
        <p>
          Refinancing involves replacing your existing mortgage with a new loan, typically to secure a lower interest rate, shorten the loan term, or access equity. Our refinance calculator helps you determine if refinancing makes sense for your situation.
        </p>
        <p>
          Key factors to consider when refinancing include the new interest rate, closing costs, loan term, and how long you plan to stay in your home. The break-even point is when the monthly savings offset the upfront costs.
        </p>
        <p>
          Refinancing can lower your monthly payment, reduce total interest paid over the life of the loan, or allow you to switch from an adjustable-rate mortgage (ARM) to a fixed-rate mortgage for more stability.
        </p>
      </Collapsible>
    </div>
  );
}
