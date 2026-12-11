'use client';

import { useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';
import { PrecisionModeToggle } from './PrecisionModeToggle';

function fmt(value: number, decimals = 2): string {
  if (!isFinite(value)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function calcPayment(principal: number, rate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const totalPayments = years * 12;
  if (rate <= 0) return principal / totalPayments;
  const monthlyRate = rate / 100 / 12;
  return (
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
    (Math.pow(1 + monthlyRate, totalPayments) - 1)
  );
}

// Remaining principal after `monthsElapsed` payments on an amortizing loan.
function remainingBalance(
  principal: number,
  rate: number,
  years: number,
  monthsElapsed: number
): number {
  const totalMonths = years * 12;
  if (monthsElapsed >= totalMonths) return 0;
  const monthlyRate = rate / 100 / 12;
  if (monthlyRate === 0) {
    return Math.max(0, principal - calcPayment(principal, rate, years) * monthsElapsed);
  }
  const pow = Math.pow(1 + monthlyRate, monthsElapsed);
  const balance =
    principal * pow - calcPayment(principal, rate, years) * ((pow - 1) / monthlyRate);
  return Math.max(0, balance);
}

export function RefinanceCalculatorFull({
  defaultClosing,
  stateLabel,
}: {
  defaultClosing?: number;
  stateLabel?: string;
} = {}) {
  const [balance, setBalance] = useState(240000);
  const [currentRate, setCurrentRate] = useState(7.5);
  const [currentTerm, setCurrentTerm] = useState(30);
  const [newRate, setNewRate] = useState(6.5);
  const [newTerm, setNewTerm] = useState(30);
  const [closing, setClosing] = useState(defaultClosing ?? 4800);
  const [discountPoints, setDiscountPoints] = useState(0);
  const [rollClosing, setRollClosing] = useState(false);
  const [isPrecision, setIsPrecision] = useState(false);

  const r = useMemo(() => {
    const safeBalance = Math.max(0, balance);
    const safeCurRate = Math.max(0, currentRate);
    const safeNewRate = Math.max(0, newRate);
    const safeClosing = Math.max(0, closing);
    const safePoints = isPrecision ? Math.max(0, discountPoints) : 0;
    const totalClosingCost = safeClosing + (safeBalance * safePoints) / 100;
    const newPrincipal = isPrecision && rollClosing ? safeBalance + totalClosingCost : safeBalance;

    if (safeBalance <= 0) {
      return {
        currentPayment: 0,
        newPayment: 0,
        monthlySavings: 0,
        breakEven: 'N/A',
        netSavings: 0,
        currentInterest: 0,
        newInterest: 0,
        currentTotal: 0,
        newTotal: 0,
      };
    }
    const currentPayment = calcPayment(safeBalance, safeCurRate, currentTerm);
    const newPayment = calcPayment(newPrincipal, safeNewRate, newTerm);
    const monthlySavings = Math.max(0, currentPayment - newPayment);
    const currentInterest = currentPayment * currentTerm * 12 - safeBalance;
    const newInterest = newPayment * newTerm * 12 - newPrincipal;
    const totalInterestSavings = Math.max(0, currentInterest - newInterest);
    const netSavings = totalInterestSavings - totalClosingCost;
    const breakEvenMonths = monthlySavings > 0 ? Math.ceil(totalClosingCost / monthlySavings) : Infinity;
    return {
      currentPayment,
      newPayment,
      monthlySavings,
      breakEven: breakEvenMonths === Infinity ? 'N/A' : `${breakEvenMonths} months`,
      netSavings,
      currentInterest,
      newInterest,
      currentTotal: currentPayment * currentTerm * 12,
      newTotal: newPayment * newTerm * 12,
    };
  }, [balance, currentRate, currentTerm, newRate, newTerm, closing, discountPoints, rollClosing, isPrecision]);

  const amortization = useMemo(() => {
    if (balance <= 0 || currentRate <= 0 || newRate <= 0) return [];
    const years = Math.max(currentTerm, newTerm);
    const rows: { year: number; curBal: number; newBal: number }[] = [];
    for (let y = 1; y <= years; y += 1) {
      const m = y * 12;
      rows.push({
        year: y,
        curBal: remainingBalance(balance, currentRate, currentTerm, m),
        newBal: remainingBalance(balance, newRate, newTerm, m),
      });
    }
    return rows;
  }, [balance, currentRate, currentTerm, newRate, newTerm]);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all';

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Current Mortgage</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Current Loan Balance</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" value={balance} onChange={(e) => setBalance(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Current Interest Rate</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input type="number" step="0.01" value={currentRate} onChange={(e) => setCurrentRate(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Remaining Loan Term</label>
                  <select value={currentTerm} onChange={(e) => setCurrentTerm(Number(e.target.value))} className={inputCls + ' bg-white'}>
                    <option value={30}>30 Years</option>
                    <option value={25}>25 Years</option>
                    <option value={20}>20 Years</option>
                    <option value={15}>15 Years</option>
                  </select>
                </div>
              </div>
              <div className="border-t border-border mt-6 pt-6">
                <h2 className="text-lg font-semibold text-text mb-5">New Mortgage</h2>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">New Interest Rate</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                      <input type="number" step="0.01" value={newRate} onChange={(e) => setNewRate(Number(e.target.value) || 0)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">New Loan Term</label>
                    <select value={newTerm} onChange={(e) => setNewTerm(Number(e.target.value))} className={inputCls + ' bg-white'}>
                      <option value={30}>30 Years</option>
                      <option value={15}>15 Years</option>
                      <option value={20}>20 Years</option>
                      <option value={25}>25 Years</option>
                    </select>
                  </div>
                  <PrecisionModeToggle
                    isPrecision={isPrecision}
                    onToggle={() => setIsPrecision((v) => !v)}
                    summaryText={
                      isPrecision
                        ? 'Closing costs, discount points & roll-in option active'
                        : 'Add discount points & roll closing costs into loan'
                    }
                  />

                  {isPrecision && (
                    <div className="space-y-5 border-t border-border pt-5">
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Closing Costs ($)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                          <input type="number" min={0} value={closing} onChange={(e) => setClosing(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </div>
                        <p className="text-xs text-text-muted mt-1">
                          {stateLabel
                            ? `Pre-filled with the ${stateLabel} typical 2%-5% range.`
                            : 'Typically 2-5% of loan amount'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Discount Points (%)</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                          <input type="number" min={0} step="0.125" value={discountPoints} onChange={(e) => setDiscountPoints(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </div>
                      </div>
                      <label className="flex items-center gap-2.5 text-sm text-text-muted cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rollClosing}
                          onChange={(e) => setRollClosing(e.target.checked)}
                          className="h-4 w-4 rounded border-border text-accent focus:ring-accent"
                        />
                        <span>Roll closing costs &amp; points into new loan</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Refinance Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-primary/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">Current Monthly Payment</p>
                  <p className="text-2xl font-bold text-primary">{fmt(r.currentPayment)}</p>
                  <p className="text-xs text-text-muted mt-2">Based on current rate and term</p>
                </div>
                <div className="bg-success/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">New Monthly Payment</p>
                  <p className="text-2xl font-bold text-success">{fmt(r.newPayment)}</p>
                  <p className="text-xs text-text-muted mt-2">Based on new rate and term</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-accent/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Monthly Savings</p>
                  <p className="text-xl font-bold text-accent">{fmt(r.monthlySavings)}</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Break-Even Period</p>
                  <p className="text-xl font-bold text-secondary">{r.breakEven}</p>
                </div>
                <div className="bg-warning/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Total Interest Savings</p>
                  <p className="text-xl font-bold text-warning">{fmt(r.netSavings, 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Comparison Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-background">
                      <th className="px-4 py-3 text-left text-sm font-medium text-text-muted border-b">Metric</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Current Mortgage</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">New Mortgage</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-3 text-sm text-text border-b">Monthly Payment</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right font-medium">{fmt(r.currentPayment)}</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right font-medium">{fmt(r.newPayment)}</td>
                      <td className="px-4 py-3 text-sm text-success border-b text-right font-medium">{fmt(r.newPayment - r.currentPayment)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-text border-b">Total Interest</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(r.currentInterest, 0)}</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(r.newInterest, 0)}</td>
                      <td className="px-4 py-3 text-sm text-success border-b text-right">{fmt(r.newInterest - r.currentInterest, 0)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-text border-b">Total Payments</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(r.currentTotal, 0)}</td>
                      <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(r.newTotal, 0)}</td>
                      <td className="px-4 py-3 text-sm text-success border-b text-right">{fmt(r.newTotal - r.currentTotal, 0)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-text">Closing Costs</td>
                      <td className="px-4 py-3 text-sm text-text text-right">-</td>
                      <td className="px-4 py-3 text-sm text-danger text-right font-medium">{fmt(closing)}</td>
                      <td className="px-4 py-3 text-sm text-danger text-right font-medium">+{fmt(closing)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-2">Amortization Comparison</h2>
              <p className="text-sm text-text-muted mb-4">
                Remaining loan balance, year by year — current loan vs new loan. A faster-dropping
                new balance is where the long-term interest savings come from.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-background">
                      <th className="px-4 py-3 text-left font-medium text-text-muted border-b">Year</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted border-b">Current Balance</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted border-b">New Balance</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted border-b">Balance Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {amortization.map((row) => (
                      <tr key={row.year}>
                        <td className="px-4 py-2 border-b text-text">{row.year}</td>
                        <td className="px-4 py-2 border-b text-text text-right">{fmt(row.curBal, 0)}</td>
                        <td className="px-4 py-2 border-b text-text text-right">{fmt(row.newBal, 0)}</td>
                        <td className="px-4 py-2 border-b text-success text-right font-medium">
                          {fmt(row.newBal - row.curBal, 0)}
                        </td>
                      </tr>
                    ))}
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
