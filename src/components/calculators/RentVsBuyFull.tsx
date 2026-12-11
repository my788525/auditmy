'use client';

import { useMemo, useState } from 'react';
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

interface YearRow {
  year: number;
  cumulativeRent: number;
  cumulativeBuy: number;
  difference: number;
}

export function RentVsBuyFull() {
  const [rent, setRent] = useState(2000);
  const [rentIncrease, setRentIncrease] = useState(3.0);
  const [price, setPrice] = useState(400000);
  const [down, setDown] = useState(80000);
  const [rate, setRate] = useState(7.0);
  const [years, setYears] = useState(10);
  const [taxRate, setTaxRate] = useState(1.2);
  const [insurance, setInsurance] = useState(2000);
  const [appreciation, setAppreciation] = useState(3.0);
  const [isPrecision, setIsPrecision] = useState(false);

  const r = useMemo(() => {
    const safePrice = Math.max(0, price);
    const safeDown = Math.max(0, down);
    const loanAmount = Math.max(0, safePrice - safeDown);
    const safeRate = Math.max(0, rate);
    const monthlyRate = safeRate / 100 / 12;
    const totalPayments = 30 * 12;
    const monthlyPayment =
      loanAmount <= 0
        ? 0
        : monthlyRate === 0
          ? loanAmount / totalPayments
          : (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
            (Math.pow(1 + monthlyRate, totalPayments) - 1);

    let cumulativeRent = 0;
    let cumulativeBuy = 0;
    let currentRent = Math.max(0, rent);
    let currentHomeValue = safePrice;
    let remainingPrincipal = loanAmount;
    const comparisonData: YearRow[] = [];

    for (let year = 1; year <= years; year++) {
      for (let month = 1; month <= 12; month++) {
        cumulativeRent += currentRent;
        const interestPayment = remainingPrincipal * monthlyRate;
        const principalPayment = Math.min(remainingPrincipal, monthlyPayment - interestPayment);
        remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment);
        cumulativeBuy += monthlyPayment;
      }
      const annualTax = (currentHomeValue * Math.max(0, taxRate)) / 100;
      cumulativeBuy += annualTax + Math.max(0, insurance);
      currentRent *= 1 + Math.max(0, rentIncrease) / 100;
      currentHomeValue *= 1 + appreciation / 100;
      comparisonData.push({
        year,
        cumulativeRent,
        cumulativeBuy,
        difference: cumulativeBuy - cumulativeRent,
      });
    }

    const sellingCosts = currentHomeValue * 0.06;
    const finalEquity = currentHomeValue - remainingPrincipal - sellingCosts;
    const totalRentCost = cumulativeRent;
    const totalBuyCost = cumulativeBuy - finalEquity;
    const savings = totalRentCost - totalBuyCost;

    let breakEvenYears: number | string = 'N/A';
    for (const data of comparisonData) {
      if (data.difference <= 0) {
        breakEvenYears = data.year;
        break;
      }
    }
    if (breakEvenYears === 'N/A' && comparisonData.length > 1) {
      const lastDiff = comparisonData[comparisonData.length - 1].difference;
      const prevDiff = comparisonData[comparisonData.length - 2].difference;
      if (prevDiff > lastDiff && lastDiff - prevDiff < 0) {
        breakEvenYears = years + lastDiff / (lastDiff - prevDiff);
      }
    }

    return {
      totalRentCost,
      totalBuyCost,
      finalEquity,
      savings,
      breakEvenYears,
      comparisonData,
    };
  }, [rent, rentIncrease, price, down, rate, years, taxRate, insurance, appreciation]);

  const inputCls =
    'w-full pl-10 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all';

  const breakEvenDisplay =
    typeof r.breakEvenYears === 'number'
      ? r.breakEvenYears.toFixed(1) + ' Years'
      : `More than ${years} Years`;

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Rental Information</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Monthly Rent</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                    <input type="number" value={rent} onChange={(e) => setRent(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Annual Rent Increase</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                    <input type="number" step="0.1" value={rentIncrease} onChange={(e) => setRentIncrease(Number(e.target.value) || 0)} className={inputCls} />
                  </div>
                  <p className="text-xs text-text-muted mt-1">Average annual rent increase</p>
                </div>
              </div>

              <div className="border-t border-border mt-6 pt-6">
                <h2 className="text-lg font-semibold text-text mb-6">Home Purchase Information</h2>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Home Price</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                      <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Down Payment</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                      <input type="number" value={down} onChange={(e) => setDown(Number(e.target.value) || 0)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Interest Rate</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                      <input type="number" step="0.01" value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Holding Years</label>
                    <select value={years} onChange={(e) => setYears(Number(e.target.value))} className={inputCls + ' bg-white'}>
                      <option value={3}>3 Years</option>
                      <option value={5}>5 Years</option>
                      <option value={7}>7 Years</option>
                      <option value={10}>10 Years</option>
                      <option value={15}>15 Years</option>
                      <option value={30}>30 Years</option>
                    </select>
                  </div>
                  <PrecisionModeToggle
                    isPrecision={isPrecision}
                    onToggle={() => setIsPrecision((v) => !v)}
                    summaryText={
                      isPrecision
                        ? 'Property tax %, insurance, appreciation & rent growth active'
                        : 'Adjust property tax %, insurance, appreciation & rent growth'
                    }
                  />

                  {isPrecision && (
                    <div className="space-y-5 border-t border-border pt-5">
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Annual Rent Increase</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                          <input type="number" min={0} step="0.1" value={rentIncrease} onChange={(e) => setRentIncrease(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Property Tax Rate</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                          <input type="number" min={0} step="0.1" value={taxRate} onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Annual Insurance</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">$</span>
                          <input type="number" min={0} value={insurance} onChange={(e) => setInsurance(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text-muted mb-2">Annual Home Appreciation</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-lg">%</span>
                          <input type="number" step="0.1" value={appreciation} onChange={(e) => setAppreciation(Number(e.target.value) || 0)} className={inputCls} />
                        </div>
                        <p className="text-xs text-text-muted mt-1">Historical US average is ~3-5%</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Rent vs Buy Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-warning/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">Total Rent Costs</p>
                  <p className="text-2xl font-bold text-warning">{fmt(r.totalRentCost)}</p>
                  <p className="text-xs text-text-muted mt-2">Over the holding period</p>
                </div>
                <div className="bg-success/5 rounded-lg p-4">
                  <p className="text-sm text-text-muted mb-2">Total Ownership Costs</p>
                  <p className="text-2xl font-bold text-success">{fmt(r.totalBuyCost)}</p>
                  <p className="text-xs text-text-muted mt-2">Over the holding period</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-primary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Break-Even Timeline</p>
                  <p className="text-2xl font-bold text-primary">{breakEvenDisplay}</p>
                </div>
                <div className="bg-accent/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Net Equity After Sale</p>
                  <p className="text-2xl font-bold text-accent">{fmt(r.finalEquity)}</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-sm text-text-muted mb-1">Savings (Buy vs Rent)</p>
                  <p className="text-2xl font-bold text-secondary">
                    {r.savings >= 0 ? fmt(r.savings) : '-' + fmt(Math.abs(r.savings))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
              <h2 className="text-lg font-semibold text-text mb-6">Cumulative Cost Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-background">
                      <th className="px-4 py-3 text-left font-medium text-text-muted">Year</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted">Cumulative Rent</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted">Cumulative Ownership</th>
                      <th className="px-4 py-3 text-right font-medium text-text-muted">Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.comparisonData.map((row) => (
                      <tr key={row.year} className="border-b border-border">
                        <td className="px-4 py-3 text-text font-medium">Year {row.year}</td>
                        <td className="px-4 py-3 text-right text-text-muted">{fmt(row.cumulativeRent)}</td>
                        <td className="px-4 py-3 text-right text-text-muted">{fmt(row.cumulativeBuy)}</td>
                        <td className={`px-4 py-3 text-right ${row.difference <= 0 ? 'text-success' : 'text-warning'}`}>
                          {row.difference <= 0 ? '+' : '-'}{fmt(Math.abs(row.difference))}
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
