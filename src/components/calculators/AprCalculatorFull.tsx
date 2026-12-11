'use client';

import { useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';

function fmtMoney(value: number, decimals = 2): string {
  if (!isFinite(value)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function fmtPct(value: number): string {
  if (!isFinite(value)) return '0.000%';
  return `${value.toFixed(3)}%`;
}

/**
 * True APR (Annual Percentage Rate) including upfront fees.
 *
 * APR is the actuarial (Regulation Z / Truth in Lending) rate that equates the
 * present value of the loan payments to the net amount financed:
 *
 *   amountFinanced = loanAmount − upfrontFees
 *   PV(monthlyPayment @ aprMonthly, n) = amountFinanced
 *
 * We solve for aprMonthly with bisection (PV is monotone decreasing in rate).
 * The nominal monthly payment is computed on the full loan amount at the
 * stated interest rate, then re-discounted at the APR so the fees are spread
 * across the life of the loan — this is exactly how disclosed APR works.
 */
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

/** Solve for the monthly APR rate where PV(payments) = amountFinanced. */
function solveAprMonthly(
  payment: number,
  amountFinanced: number,
  n: number,
): number {
  if (amountFinanced <= 0) return 0;
  // If even at 0% the PV is below amount financed, APR is effectively 0.
  if (payment * n <= amountFinanced) return 0;
  let lo = 0;
  let hi = 1.0; // 100% monthly -> 1200% APR upper bracket; plenty for mortgages.
  // If PV at hi is still above amountFinanced, APR exceeds bracket; clamp hi.
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const pv = pvOfAnnuity(payment, mid, n);
    if (pv > amountFinanced) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function AprCalculatorFull() {
  const [loanAmount, setLoanAmount] = useState(300000);
  const [interestRate, setInterestRate] = useState(7.0);
  const [loanTerm, setLoanTerm] = useState(30);
  const [fees, setFees] = useState(6000);

  const r = useMemo(() => {
    const n = loanTerm * 12;
    const payment = monthlyPayment(loanAmount, interestRate, loanTerm);
    const amountFinanced = loanAmount - fees;
    const aprMonthly = solveAprMonthly(payment, amountFinanced, n);
    const apr = aprMonthly * 12 * 100;

    const totalPaid = payment * n;
    const totalInterest = totalPaid - loanAmount;
    const financeCharge = totalPaid - amountFinanced;
    const aprSpread = apr - interestRate;

    return {
      payment,
      amountFinanced,
      apr,
      totalPaid,
      totalInterest,
      financeCharge,
      aprSpread,
      valid: loanAmount > 0 && interestRate > 0 && n > 0 && amountFinanced > 0,
    };
  }, [loanAmount, interestRate, loanTerm, fees]);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all';

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton label="Print / Save as PDF" />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Loan Details</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Loan Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate (Nominal)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input type="number" step="0.001" value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Loan Term</label>
                  <select value={loanTerm} onChange={(e) => setLoanTerm(Number(e.target.value))} className={inputCls + ' bg-white'}>
                    <option value={30}>30 Years</option>
                    <option value={15}>15 Years</option>
                    <option value={20}>20 Years</option>
                    <option value={25}>25 Years</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Upfront Fees &amp; Costs</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" value={fees} onChange={(e) => setFees(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                  <p className="text-sm text-text-muted mt-1">
                    Origination, discount points, and prepaid finance charges.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Your True APR</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-primary/5 rounded-lg p-5 text-center">
                  <p className="text-sm text-text-muted mb-1">True APR (with fees)</p>
                  <p className="text-3xl font-bold text-primary">{fmtPct(r.apr)}</p>
                  <p className="text-xs text-text-muted mt-2">
                    {r.valid ? `+${(r.aprSpread).toFixed(3)} pts above the nominal rate` : 'Enter valid loan details'}
                  </p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-5 text-center">
                  <p className="text-sm text-text-muted mb-1">Stated Interest Rate</p>
                  <p className="text-3xl font-bold text-secondary">{fmtPct(interestRate)}</p>
                  <p className="text-xs text-text-muted mt-2">Nominal note rate</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Net Amount Financed</span>
                  <span className="font-medium text-text">{fmtMoney(r.amountFinanced, 0)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Monthly Payment</span>
                  <span className="font-medium text-text">{fmtMoney(r.payment)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Total of Payments</span>
                  <span className="font-medium text-text">{fmtMoney(r.totalPaid, 0)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Total Interest</span>
                  <span className="font-medium text-text">{fmtMoney(r.totalInterest, 0)}</span>
                </div>
                <div className="flex items-center justify-between py-3 bg-primary/5 rounded-lg px-4">
                  <span className="font-semibold text-text">Total Finance Charge (incl. fees)</span>
                  <span className="text-xl font-bold text-primary">{fmtMoney(r.financeCharge, 0)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-4">What APR Really Measures</h2>
              <p className="text-sm text-text-muted leading-relaxed">
                The APR spreads your upfront fees across the life of the loan so you can compare loans on equal
                footing. A loan with a lower note rate but high fees can carry a higher APR than a loan with a
                slightly higher rate and low fees. The wider the gap between APR and the stated interest rate, the
                larger the upfront cost you are paying to get that rate.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
