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

export function MortgageAffordabilityWidget() {
  const [income, setIncome] = useState(100000);
  const [debt, setDebt] = useState(500);
  const [rate, setRate] = useState(7.0);

  const result = useMemo(() => {
    const years = 30;
    const monthlyIncome = income / 12;
    const front = monthlyIncome * 0.28;
    const back = monthlyIncome * 0.36 - debt;
    const maxPayment = Math.max(0, Math.min(front, back));
    const monthlyRate = rate / 100 / 12;
    const totalPayments = years * 12;
    const pvFactor =
      (1 - Math.pow(1 + monthlyRate, -totalPayments)) / monthlyRate;
    const maxLoan = maxPayment * pvFactor;
    return { maxLoan, maxPayment };
  }, [income, debt, rate]);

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
          <h3 className="font-semibold text-text">Affordability Calculator</h3>
          <p className="text-sm text-text-muted">How much house can I afford?</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Annual Income
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              placeholder="100,000"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Monthly Debt</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={debt}
                onChange={(e) => setDebt(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                placeholder="500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.01"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                placeholder="7.00"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Affordable Home Price</span>
          <span className="text-2xl font-bold text-primary">{fmt0(result.maxLoan)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Estimated Monthly Payment</span>
          <span className="text-text">{fmt0(result.maxPayment)}</span>
        </div>
      </div>

      <a
        href="/mortgage-affordability-calculator/"
        className="mt-4 block w-full py-3 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-colors text-center"
      >
        View Full Calculator
      </a>

      <Collapsible title="Learn More About Home Affordability">
        <p>
          Use our mortgage affordability calculator to estimate how much house you can afford. This tool helps you determine your budget based on your annual income, monthly debt payments, and down payment using standard lending guidelines.
        </p>
        <p>
          Understanding mortgage affordability is crucial when house hunting. Our calculator uses the 28/36 rule to help you find the right home price that fits within your financial means without overextending your budget.
        </p>
        <p>
          Key factors affecting affordability include credit score, debt-to-income ratio, interest rates, and loan term. Use this calculator as a starting point to understand your home buying options.
        </p>
      </Collapsible>
    </div>
  );
}
