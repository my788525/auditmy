'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmt(n: number): string {
  if (!isFinite(n)) return '$0';
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function MortgageCalculatorWidget() {
  const [homePrice, setHomePrice] = useState(300000);
  const [downPayment, setDownPayment] = useState(60000);
  const [interestRate, setInterestRate] = useState(7.0);
  const [loanTerm, setLoanTerm] = useState(30);

  const result = useMemo(() => {
    const principal = homePrice - downPayment;
    if (principal <= 0 || interestRate <= 0 || loanTerm <= 0) {
      return { monthly: 0, total: 0 };
    }
    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTerm * 12;
    const monthly =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1);
    return { monthly, total: monthly * totalPayments };
  }, [homePrice, downPayment, interestRate, loanTerm]);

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
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">Mortgage Calculator</h3>
          <p className="text-sm text-text-muted">Calculate your monthly payment</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Home Price
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={homePrice}
              onChange={(e) => setHomePrice(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              placeholder="300,000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Down Payment
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                placeholder="60,000"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Interest Rate
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.01"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                placeholder="7.00"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Loan Term
          </label>
          <select
            value={loanTerm}
            onChange={(e) => setLoanTerm(Number(e.target.value))}
            className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all bg-white"
          >
            <option value="30">30 Years</option>
            <option value="15">15 Years</option>
            <option value="20">20 Years</option>
            <option value="25">25 Years</option>
          </select>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Monthly Payment</span>
          <span className="text-2xl font-bold text-primary">{fmt(result.monthly)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Total Payment</span>
          <span className="text-text">{fmt(result.total)}</span>
        </div>
      </div>

      <a
        href="/tools/mortgage-calculator/"
        className="mt-4 block w-full py-3 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-colors text-center"
      >
        View Details &amp; Amortization Schedule
      </a>

      <Collapsible title="Learn More About Mortgage Calculators">
        <p>
          Our mortgage calculator uses the standard amortization formula: M = P[r(1+r)^n]/[(1+r)^n-1], where M is the monthly payment, P is the principal loan amount, r is the monthly interest rate, and n is the total number of payments.
        </p>
        <p>
          Private Mortgage Insurance (PMI) is automatically included when your down payment is less than 20% of the home value. According to the Homeowners Protection Act, PMI must be automatically cancelled when your loan-to-value ratio reaches 78%.
        </p>
        <p>
          Use our mortgage calculator to estimate your monthly payments, compare different loan terms, and view a complete amortization schedule showing how much of each payment goes toward principal and interest over time.
        </p>
      </Collapsible>
    </div>
  );
}
