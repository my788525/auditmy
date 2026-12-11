'use client';

import { useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';
import { calculateAffordabilitySimple } from '@/lib/affordability';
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

export function AffordabilityCalculatorFull({
  defaultTaxRate,
  stateLabel,
}: {
  defaultTaxRate?: number;
  stateLabel?: string;
} = {}) {
  const [income, setIncome] = useState(100000);
  const [debt, setDebt] = useState(500);
  const [down, setDown] = useState(60000);
  const [rate, setRate] = useState(7.0);
  const [term, setTerm] = useState(30);
  const [taxRate, setTaxRate] = useState(defaultTaxRate ?? 1.2);
  const [insuranceRate, setInsuranceRate] = useState(0.5);
  const [pmiRate, setPmiRate] = useState(0.5);
  const [monthlyHoa, setMonthlyHoa] = useState(0);
  const [isPrecision, setIsPrecision] = useState(false);

  const r = useMemo(() => {
    const res = calculateAffordabilitySimple({
      income,
      monthlyDebt: debt,
      downPayment: down,
      annualRate: rate,
      years: term,
      taxRate,
      insuranceRate: isPrecision ? insuranceRate : 0.5,
      pmiRate: isPrecision ? pmiRate : 0.5,
      monthlyHoa: isPrecision ? monthlyHoa : 0,
    });
    const frontPct = Math.max(0, res.frontEndRatio * 100);
    const backPct = Math.max(0, res.backEndRatio * 100);
    const totalPayment = res.maxMonthlyPayment;
    return {
      ...res,
      frontPct,
      backPct,
      totalPayment,
    };
  }, [income, debt, down, rate, term, taxRate, insuranceRate, pmiRate, monthlyHoa, isPrecision]);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all';

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Financial Information</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Annual Gross Income</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      min={0}
                      value={income}
                      onChange={(e) => setIncome(Math.max(0, Number(e.target.value) || 0))}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Monthly Debt Payments</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      min={0}
                      value={debt}
                      onChange={(e) => setDebt(Math.max(0, Number(e.target.value) || 0))}
                      className={inputCls}
                    />
                  </div>
                  <p className="text-xs text-text-muted mt-1">Credit cards, car loans, student loans, etc.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Down Payment</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input
                      type="number"
                      min={0}
                      value={down}
                      onChange={(e) => setDown(Math.max(0, Number(e.target.value) || 0))}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={rate}
                      onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Loan Term</label>
                  <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className={inputCls + ' bg-white'}>
                    <option value={30}>30 Years</option>
                    <option value={15}>15 Years</option>
                    <option value={20}>20 Years</option>
                  </select>
                </div>
                <PrecisionModeToggle
                  isPrecision={isPrecision}
                  onToggle={() => setIsPrecision((v) => !v)}
                  summaryText={
                    isPrecision
                      ? 'Property tax %, insurance %, PMI % & HOA dues active'
                      : 'Add custom property tax %, insurance, PMI & HOA dues'
                  }
                />

                {isPrecision && (
                  <div className="space-y-5 border-t border-border pt-5">
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Property Tax Rate</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                        <input
                          type="number"
                          min={0}
                          step="0.1"
                          value={taxRate}
                          onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))}
                          className={inputCls}
                        />
                      </div>
                      <p className="text-xs text-text-muted mt-1">
                        {stateLabel
                          ? `Pre-filled with the ${stateLabel} average effective rate.`
                          : 'Typical US average is 1.0-1.5%'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Homeowners Insurance (% / yr)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                        <input
                          type="number"
                          min={0}
                          step="0.05"
                          value={insuranceRate}
                          onChange={(e) => setInsuranceRate(Math.max(0, Number(e.target.value) || 0))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">PMI Rate (% / yr if &lt;20% down)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                        <input
                          type="number"
                          min={0}
                          step="0.05"
                          value={pmiRate}
                          onChange={(e) => setPmiRate(Math.max(0, Number(e.target.value) || 0))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">HOA Dues (Monthly)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input
                          type="number"
                          min={0}
                          value={monthlyHoa}
                          onChange={(e) => setMonthlyHoa(Math.max(0, Number(e.target.value) || 0))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Affordability Results</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Max Home Price</p>
                  <p className="text-xl font-bold text-secondary">{fmt(r.maxHomePrice)}</p>
                </div>
                <div className="bg-primary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Max Monthly Payment</p>
                  <p className="text-xl font-bold text-primary">{fmt(r.maxMonthlyPayment)}</p>
                </div>
                <div className="bg-accent/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Max Loan Amount</p>
                  <p className="text-xl font-bold text-accent">{fmt(r.maxLoanAmount)}</p>
                </div>
                <div className="bg-warning/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Front-End Ratio</p>
                  <p className="text-xl font-bold text-warning">{r.frontPct.toFixed(1)}%</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-background rounded-lg p-4">
                  <h3 className="font-semibold text-text mb-3">Qualification Ratios</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-text-muted text-sm">Front-End Ratio (Housing)</span>
                        <span className="text-text font-medium">{r.frontPct.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-secondary h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(100, r.frontPct).toFixed(1)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-text-muted mt-1">Monthly housing costs / Gross monthly income (28% cap)</p>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-text-muted text-sm">Back-End Ratio (Total)</span>
                        <span className="text-text font-medium">{r.backPct.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all ${r.backPct > 36 ? 'bg-danger' : 'bg-primary'}`}
                          style={{ width: `${Math.min(100, r.backPct).toFixed(1)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-text-muted mt-1">Total monthly debt / Gross monthly income (36% cap)</p>
                    </div>
                  </div>
                </div>
                <div className="bg-background rounded-lg p-4">
                  <h3 className="font-semibold text-text mb-3">Payment Breakdown (PITI + PMI)</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Principal &amp; Interest</span>
                      <span className="font-medium text-text">{fmt(r.principalInterest)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Property Tax (Monthly)</span>
                      <span className="font-medium text-text">{fmt(r.monthlyTax)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border">
                      <span className="text-text-muted">Homeowners Insurance (Monthly)</span>
                      <span className="font-medium text-text">{fmt(r.monthlyInsurance)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border">
                      <span className="text-text-muted">
                        Private Mortgage Insurance (PMI)
                        {r.monthlyPMI === 0 && r.maxHomePrice > 0 ? ' (≥20% down — Waived)' : ''}
                      </span>
                      <span className="font-medium text-text">{fmt(r.monthlyPMI)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-semibold text-text">Total Monthly Housing Payment</span>
                      <span className="font-bold text-primary">{fmt(r.totalPayment)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
