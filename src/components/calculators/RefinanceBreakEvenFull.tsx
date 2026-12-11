'use client';

import { useEffect, useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';
import { PrecisionModeToggle } from './PrecisionModeToggle';

function fmt(value: number, decimals = 0): string {
  if (!isFinite(value)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function RefinanceBreakEvenFull() {
  const [balance, setBalance] = useState(240000);
  const [oldRate, setOldRate] = useState(7.5);
  const [newRate, setNewRate] = useState(6.5);
  const [term, setTerm] = useState(30);
  const [closing, setClosing] = useState(4800);
  const [discountPoints, setDiscountPoints] = useState(0);
  const [rollClosing, setRollClosing] = useState(false);
  const [isPrecision, setIsPrecision] = useState(false);
  const [pmiGrid, setPmiGrid] = useState<Array<{
    ltv_pct: number;
    rate_drop_bps: number;
    hold_years: number;
    monthly_save_per_100k: number;
    breakeven_months: number;
    net_savings_per_100k: number;
  }>>([]);

  useEffect(() => {
    fetch('/data/sim_pmi_refi_grid.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.rows)) setPmiGrid(data.rows);
      })
      .catch(() => {});
  }, []);

  const r = useMemo(() => {
    const safeBal = Math.max(0, balance);
    const safeOldRate = Math.max(0, oldRate);
    const safeNewRate = Math.max(0, newRate);
    const safeClosing = Math.max(0, closing);
    const safePoints = isPrecision ? Math.max(0, discountPoints) : 0;
    const totalClosing = safeClosing + (safeBal * safePoints) / 100;
    const newPrincipal = isPrecision && rollClosing ? safeBal + totalClosing : safeBal;

    if (safeBal <= 0 || term <= 0) {
      return { oldPayment: 0, newPayment: 0, savings: 0, breakEven: 'N/A', totalSavings: 0 };
    }
    const oldMR = safeOldRate / 100 / 12;
    const newMR = safeNewRate / 100 / 12;
    const n = term * 12;
    const oldPay =
      oldMR === 0
        ? safeBal / n
        : (safeBal * (oldMR * Math.pow(1 + oldMR, n))) / (Math.pow(1 + oldMR, n) - 1);
    const newPay =
      newMR === 0
        ? newPrincipal / n
        : (newPrincipal * (newMR * Math.pow(1 + newMR, n))) / (Math.pow(1 + newMR, n) - 1);
    const savings = Math.max(0, oldPay - newPay);
    const oldInterest = oldPay * n - safeBal;
    const newInterest = newPay * n - newPrincipal;
    const totalInterestSavings = Math.max(0, oldInterest - newInterest);
    const netSavings = totalInterestSavings - totalClosing;
    const breakEvenMonths = savings > 0 ? Math.ceil(totalClosing / savings) : Infinity;
    return {
      oldPayment: oldPay,
      newPayment: newPay,
      savings,
      breakEven: breakEvenMonths === Infinity ? 'N/A' : `${breakEvenMonths} months`,
      totalSavings: netSavings,
    };
  }, [balance, oldRate, newRate, term, closing, discountPoints, rollClosing, isPrecision]);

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
              <h2 className="text-lg font-semibold text-text mb-6">Loan Details</h2>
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
                    <input type="number" step="0.01" value={oldRate} onChange={(e) => setOldRate(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">New Interest Rate</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input type="number" step="0.01" value={newRate} onChange={(e) => setNewRate(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Loan Term</label>
                  <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className={inputCls + ' bg-white'}>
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
                      : 'Adjust closing costs, discount points & roll-in option'
                  }
                />

                {isPrecision && (
                  <div className="space-y-5 border-t border-border pt-5">
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Closing Costs</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input type="number" min={0} value={closing} onChange={(e) => setClosing(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                      <p className="text-xs text-text-muted mt-1">Typically 2-5% of loan amount</p>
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

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Break-Even Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-primary/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">Current Monthly Payment</p>
                  <p className="text-2xl font-bold text-primary">{fmt(r.oldPayment)}</p>
                </div>
                <div className="bg-success/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">New Monthly Payment</p>
                  <p className="text-2xl font-bold text-success">{fmt(r.newPayment)}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-accent/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Monthly Savings</p>
                  <p className="text-xl font-bold text-accent">{fmt(r.savings)}</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Break-Even Period</p>
                  <p className="text-xl font-bold text-secondary">{r.breakEven}</p>
                </div>
                <div className="bg-warning/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Total Interest Savings</p>
                  <p className="text-xl font-bold text-warning">{fmt(r.totalSavings)}</p>
                </div>
              </div>
            </div>

            {pmiGrid.length > 0 && (() => {
              const targetBps = [50, 75, 100, 150].reduce((prev, curr) =>
                Math.abs(curr - Math.max(0, (oldRate - newRate) * 100)) <
                Math.abs(prev - Math.max(0, (oldRate - newRate) * 100))
                  ? curr
                  : prev
              );
              const rows = pmiGrid.filter((g) => g.rate_drop_bps === targetBps && g.hold_years === 5);
              return (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
                  <h3 className="text-base font-semibold text-text mb-1">
                    PMI + Refi Sensitivity Matrix ({targetBps} bps drop, 5-year hold, per $100k loan)
                  </h3>
                  <p className="text-xs text-text-muted mb-4">
                    Precomputed 360-month amortization + PMI elimination thresholds across LTV tiers.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-border text-text-muted">
                          <th className="py-2 pr-3">LTV Tier</th>
                          <th className="py-2 pr-3">Monthly Save / $100k</th>
                          <th className="py-2 pr-3">Break-Even</th>
                          <th className="py-2">5-Yr Net Gain / $100k</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.ltv_pct} className="border-b border-border/50">
                            <td className="py-2 pr-3 font-medium">{row.ltv_pct}% LTV</td>
                            <td className="py-2 pr-3">{fmt(row.monthly_save_per_100k, 2)}</td>
                            <td className="py-2 pr-3">{row.breakeven_months} mo</td>
                            <td className="py-2 font-semibold text-success">{fmt(row.net_savings_per_100k)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
