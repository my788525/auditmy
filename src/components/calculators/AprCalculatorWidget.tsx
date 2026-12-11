'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmtPct(value: number): string {
  if (!isFinite(value)) return '0.000%';
  return `${value.toFixed(3)}%`;
}

function monthlyPayment(principal: number, annualRate: number, years: number): number {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  if (annualRate <= 0) return principal / n;
  const r = annualRate / 100 / 12;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

function pvOfAnnuity(payment: number, monthlyRate: number, n: number): number {
  if (monthlyRate <= 0) return payment * n;
  return payment * ((1 - Math.pow(1 + monthlyRate, -n)) / monthlyRate);
}

function solveAprMonthly(payment: number, amountFinanced: number, n: number): number {
  if (amountFinanced <= 0) return 0;
  if (payment * n <= amountFinanced) return 0;
  let lo = 0;
  let hi = 1.0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (pvOfAnnuity(payment, mid, n) > amountFinanced) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function AprCalculatorWidget() {
  const [loanAmount, setLoanAmount] = useState(300000);
  const [interestRate, setInterestRate] = useState(7.0);
  const [loanTerm, setLoanTerm] = useState(30);
  const [fees, setFees] = useState(6000);

  const apr = useMemo(() => {
    const payment = monthlyPayment(loanAmount, interestRate, loanTerm);
    const amountFinanced = loanAmount - fees;
    return solveAprMonthly(payment, amountFinanced, loanTerm * 12) * 12 * 100;
  }, [loanAmount, interestRate, loanTerm, fees]);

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
              d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">APR Calculator</h3>
          <p className="text-sm text-text-muted">True rate including fees</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Loan Amount</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
              <input
                type="number"
                step="0.001"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Upfront Fees</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={fees}
                onChange={(e) => setFees(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">True APR</span>
          <span className="text-2xl font-bold text-primary">{fmtPct(apr)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Stated Rate</span>
          <span className="text-text font-medium">{fmtPct(interestRate)}</span>
        </div>
      </div>

      <a
        href="/tools/apr-calculator/"
        className="mt-4 block w-full py-3 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-colors text-center"
      >
        Full APR Breakdown &amp; Fees
      </a>

      <Collapsible title="Why APR Differs From the Interest Rate">
        <p>
          The APR (Annual Percentage Rate) folds your upfront fees — origination, discount points, and other prepaid
          finance charges — into the cost of the loan and spreads them over the term. A loan with a low note rate but
          high fees can have a higher APR than a loan with a slightly higher rate and low fees.
        </p>
        <p>
          Comparing APRs is the federal Truth-in-Lending (Regulation Z) method for judging the true cost of competing
          loans on equal footing.
        </p>
      </Collapsible>
    </div>
  );
}
