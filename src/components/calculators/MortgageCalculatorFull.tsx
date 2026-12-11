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

interface Row {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  pmi: number;
  remaining: number;
}

export function MortgageCalculatorFull({
  defaultPropertyTax,
  stateLabel,
}: {
  defaultPropertyTax?: number;
  stateLabel?: string;
} = {}) {
  const [homePrice, setHomePrice] = useState(300000);
  const [downPayment, setDownPayment] = useState(60000);
  const [interestRate, setInterestRate] = useState(6.69);
  const [loanTerm, setLoanTerm] = useState(30);
  const [propertyTax, setPropertyTax] = useState(defaultPropertyTax ?? 3600);
  const [homeInsurance, setHomeInsurance] = useState(1500);
  const [hoaFee, setHoaFee] = useState(0);
  const [pmiRate, setPmiRate] = useState(0.5);
  const [extraPrincipal, setExtraPrincipal] = useState(0);
  const [discountPoints, setDiscountPoints] = useState(0);
  const [isPrecision, setIsPrecision] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const result = useMemo(() => {
    const principal = Math.max(0, homePrice - downPayment);
    const downPct = homePrice > 0 ? (downPayment / homePrice) * 100 : 0;

    if (principal <= 0 || interestRate < 0 || loanTerm <= 0) {
      return {
        monthly: 0,
        principal,
        totalInterest: 0,
        interestSaved: 0,
        monthsSaved: 0,
        pointsCost: 0,
        totalPayment: 0,
        monthlyTax: 0,
        monthlyInsurance: 0,
        monthlyHoa: 0,
        monthlyPMI: 0,
        totalMonthly: 0,
        schedule: [] as Row[],
        downPct,
      };
    }

    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTerm * 12;
    const monthlyPayment =
      monthlyRate === 0
        ? principal / totalPayments
        : (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
          (Math.pow(1 + monthlyRate, totalPayments) - 1);

    const monthlyPropertyTax = Math.max(0, propertyTax) / 12;
    const monthlyInsurance = Math.max(0, homeInsurance) / 12;
    const monthlyHoa = Math.max(0, hoaFee);
    const safeExtra = isPrecision ? Math.max(0, extraPrincipal) : 0;
    const safePoints = isPrecision ? Math.max(0, discountPoints) : 0;
    const pointsCost = (principal * safePoints) / 100;

    const originalHomeValue = homePrice > 0 ? homePrice : principal;
    const ltv = (principal / originalHomeValue) * 100;
    const pmiRequired = ltv > 80;
    const initialMonthlyPMI = pmiRequired ? (principal * Math.max(0, pmiRate)) / 100 / 12 : 0;
    let monthlyPMI = initialMonthlyPMI;

    let remaining = principal;
    let totalInterest = 0;
    const schedule: Row[] = [];
    const pmiAutoCancelThreshold = originalHomeValue * 0.78;
    let pmiStillRequired = pmiRequired;

    for (let i = 1; i <= totalPayments; i++) {
      if (remaining <= 0.005) break;
      const interestPayment = remaining * monthlyRate;
      const scheduledPrincipal = Math.min(remaining, monthlyPayment - interestPayment);
      const totalPrincipalStep = Math.min(remaining, scheduledPrincipal + safeExtra);
      remaining = Math.max(0, remaining - totalPrincipalStep);

      if (pmiStillRequired && remaining <= pmiAutoCancelThreshold) {
        pmiStillRequired = false;
        monthlyPMI = 0;
      }

      totalInterest += interestPayment;
      schedule.push({
        month: i,
        payment:
          interestPayment +
          totalPrincipalStep +
          monthlyPropertyTax +
          monthlyInsurance +
          monthlyHoa +
          monthlyPMI,
        principal: totalPrincipalStep,
        interest: interestPayment,
        pmi: monthlyPMI,
        remaining,
      });
    }

    const baselineTotalInterest = Math.max(0, monthlyPayment * totalPayments - principal);
    const interestSaved = Math.max(0, baselineTotalInterest - totalInterest);
    const monthsSaved = Math.max(0, totalPayments - schedule.length);

    const totalPMIPaid = schedule.reduce((sum, p) => sum + p.pmi, 0);
    const actualMonths = schedule.length || totalPayments;
    const totalPayment =
      principal +
      totalInterest +
      pointsCost +
      (monthlyPropertyTax + monthlyInsurance + monthlyHoa) * actualMonths +
      totalPMIPaid;

    return {
      monthly: monthlyPayment,
      principal,
      totalInterest,
      interestSaved,
      monthsSaved,
      pointsCost,
      totalPayment,
      monthlyTax: monthlyPropertyTax,
      monthlyInsurance,
      monthlyHoa,
      monthlyPMI: initialMonthlyPMI,
      totalMonthly:
        monthlyPayment +
        monthlyPropertyTax +
        monthlyInsurance +
        monthlyHoa +
        initialMonthlyPMI +
        safeExtra,
      schedule,
      downPct,
    };
  }, [homePrice, downPayment, interestRate, loanTerm, propertyTax, homeInsurance, hoaFee, pmiRate, extraPrincipal, discountPoints, isPrecision]);

  const displayCount = showAll ? result.schedule.length : 12;
  const displaySchedule = result.schedule.slice(0, displayCount);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all';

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
                  <label className="block text-sm font-medium text-text-muted mb-2">Home Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" min={0} value={homePrice} onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Down Payment</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" min={0} value={downPayment} onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                  </div>
                  <p className="text-sm text-text-muted mt-1">{result.downPct.toFixed(1)}% down payment</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate (2026 PMMS Avg: 6.69%)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input type="number" min={0} step="0.01" value={interestRate} onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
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
                <PrecisionModeToggle
                  isPrecision={isPrecision}
                  onToggle={() => setIsPrecision((v) => !v)}
                  summaryText={
                    isPrecision
                      ? 'Property tax, insurance, HOA, PMI, extra principal & points active'
                      : 'Add PMI, HOA, insurance, property tax, extra principal & points'
                  }
                />

                {isPrecision && (
                  <div className="space-y-5 border-t border-border pt-5">
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Property Tax (Annual)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input type="number" min={0} value={propertyTax} onChange={(e) => setPropertyTax(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                      {stateLabel && (
                        <p className="text-xs text-text-muted mt-1">Pre-filled with the {stateLabel} average effective rate.</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Homeowners Insurance (Annual)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input type="number" min={0} value={homeInsurance} onChange={(e) => setHomeInsurance(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">HOA Dues (Monthly)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input type="number" min={0} value={hoaFee} onChange={(e) => setHoaFee(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">PMI Rate</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                        <input type="number" min={0} step="0.01" value={pmiRate} onChange={(e) => setPmiRate(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Extra Monthly Principal</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                        <input type="number" min={0} value={extraPrincipal} onChange={(e) => setExtraPrincipal(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-muted mb-2">Discount Points (%)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                        <input type="number" min={0} step="0.125" value={discountPoints} onChange={(e) => setDiscountPoints(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Payment Summary</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-primary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Principal &amp; Interest</p>
                  <p className="text-xl font-bold text-primary">{fmt(result.monthly)}</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Loan Principal</p>
                  <p className="text-xl font-bold text-secondary">{fmt(result.principal, 0)}</p>
                </div>
                <div className="bg-accent/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Total Interest</p>
                  <p className="text-xl font-bold text-accent">{fmt(result.totalInterest, 0)}</p>
                </div>
                <div className="bg-warning/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Total Lifetime Cost</p>
                  <p className="text-xl font-bold text-warning">{fmt(result.totalPayment, 0)}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Principal &amp; Interest</span>
                  <span className="font-medium text-text">{fmt(result.monthly)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Property Tax (Monthly)</span>
                  <span className="font-medium text-text">{fmt(result.monthlyTax)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">Homeowners Insurance (Monthly)</span>
                  <span className="font-medium text-text">{fmt(result.monthlyInsurance)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">HOA Dues (Monthly)</span>
                  <span className="font-medium text-text">{fmt(result.monthlyHoa)}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-muted">PMI (Monthly)</span>
                  <span className="font-medium text-text">{fmt(result.monthlyPMI)}</span>
                </div>
                {isPrecision && extraPrincipal > 0 && (
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-text-muted">Extra Monthly Principal ({result.monthsSaved} mos saved, {fmt(result.interestSaved, 0)} interest saved)</span>
                    <span className="font-medium text-success">+{fmt(extraPrincipal)}</span>
                  </div>
                )}
                {isPrecision && result.pointsCost > 0 && (
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-text-muted">Upfront Discount Points ({discountPoints}%)</span>
                    <span className="font-medium text-text">{fmt(result.pointsCost, 0)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between py-3 bg-primary/5 rounded-lg px-4">
                  <span className="font-semibold text-text">Total Monthly Payment (PITI + HOA + PMI)</span>
                  <span className="text-xl font-bold text-primary">{fmt(result.totalMonthly)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Amortization Schedule</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-background">
                      <th className="px-4 py-3 text-left text-sm font-medium text-text-muted border-b">Month</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Payment</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Principal</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Interest</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">PMI</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-text-muted border-b">Remaining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displaySchedule.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-text-muted">Please enter valid loan details</td>
                      </tr>
                    ) : (
                      displaySchedule.map((row) => (
                        <tr key={row.month} className="hover:bg-background transition-colors">
                          <td className="px-4 py-3 text-sm text-text border-b">{row.month}</td>
                          <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(row.payment)}</td>
                          <td className="px-4 py-3 text-sm text-primary border-b text-right">{fmt(row.principal)}</td>
                          <td className="px-4 py-3 text-sm text-text-muted border-b text-right">{fmt(row.interest)}</td>
                          <td className="px-4 py-3 text-sm text-warning border-b text-right">{fmt(row.pmi)}</td>
                          <td className="px-4 py-3 text-sm text-text border-b text-right">{fmt(row.remaining)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {result.schedule.length > 12 && (
                <div className="mt-4 text-center">
                  <button
                    onClick={() => setShowAll((v) => !v)}
                    className="text-primary hover:text-primary-light text-sm font-medium"
                  >
                    {showAll ? 'Show First Year' : 'Show All Payments'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
