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

export function AffordabilityCalculatorWidget() {
  const [income, setIncome] = useState(100000);
  const [debt, setDebt] = useState(500);
  const [down, setDown] = useState(60000);

  const result = useMemo(() => {
    const annualRate = 7;
    const years = 30;
    const monthlyIncome = income / 12;
    const front = monthlyIncome * 0.28;
    const back = monthlyIncome * 0.36 - debt;
    const maxPayment = Math.max(0, Math.min(front, back));
    const monthlyRate = annualRate / 100 / 12;
    const totalPayments = years * 12;
    const pvFactor =
      (1 - Math.pow(1 + monthlyRate, -totalPayments)) / monthlyRate;
    const maxLoan = maxPayment * pvFactor;
    const maxPrice = maxLoan + down;
    return { maxPrice, maxPayment };
  }, [income, debt, down]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-secondary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">Affordability Calculator</h3>
          <p className="text-sm text-text-muted">Find your home budget</p>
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
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
              placeholder="100,000"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Monthly Debt Payments
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={debt}
              onChange={(e) => setDebt(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
              placeholder="500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Down Payment
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={down}
              onChange={(e) => setDown(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
              placeholder="60,000"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Max Home Price</span>
          <span className="text-2xl font-bold text-secondary">{fmt0(result.maxPrice)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Max Monthly Payment</span>
          <span className="text-text">{fmt0(result.maxPayment)}</span>
        </div>
      </div>

      <a
        href="/tools/affordability-calculator/"
        className="mt-4 block w-full py-3 bg-secondary hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-center"
      >
        View Full Analysis
      </a>

      <Collapsible title="Learn More About Home Affordability" accent="secondary">
        <p>
          The affordability calculator helps you determine how much house you can comfortably afford based on your income and expenses. It uses the standard 28/36 rule widely used by lenders in the United States.
        </p>
        <p>
          The 28% rule states that your total monthly housing payment (PITI: Principal, Interest, Taxes, Insurance) should not exceed 28% of your gross monthly income. The 36% rule extends this to include all monthly debt payments, which should not exceed 36% of your gross income.
        </p>
        <p>
          These guidelines help ensure you maintain a healthy debt-to-income ratio and avoid overextending your budget. Lenders typically use these ratios to qualify borrowers for mortgage loans.
        </p>
      </Collapsible>
    </div>
  );
}
