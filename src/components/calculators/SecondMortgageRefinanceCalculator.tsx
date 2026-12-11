'use client';

import React, { useState, useMemo } from 'react';
import { formatCurrency, formatPercent } from '@/lib/format';

function calculateMonthlyPI(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  if (annualRate <= 0) return principal / (years * 12);
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  return (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) / (Math.pow(1 + monthlyRate, numPayments) - 1);
}

export function SecondMortgageRefinanceCalculator() {
  // Existing First Mortgage
  const [firstBalance, setFirstBalance] = useState<number>(310000);
  const [firstRate, setFirstRate] = useState<number>(3.875);
  const [firstRemainingYears, setFirstRemainingYears] = useState<number>(24);

  // Existing Second Mortgage / HELOC
  const [secondBalance, setSecondBalance] = useState<number>(65000);
  const [secondRate, setSecondRate] = useState<number>(9.50);
  const [secondMonthlyPayment, setSecondMonthlyPayment] = useState<number>(620);

  // Home Value & New Refinance Terms
  const [homeValue, setHomeValue] = useState<number>(500000);
  const [newRefiRate, setNewRefiRate] = useState<number>(6.25);
  const [newTermYears, setNewTermYears] = useState<number>(30);
  const [closingCosts, setClosingCosts] = useState<number>(5500);
  const [rollCostsIntoLoan, setRollCostsIntoLoan] = useState<boolean>(true);

  const calc = useMemo(() => {
    // Current 1st monthly P&I
    const currentFirstPI = calculateMonthlyPI(firstBalance, firstRate, firstRemainingYears);
    const currentTotalMonthly = currentFirstPI + secondMonthlyPayment;
    const totalCurrentBalance = firstBalance + secondBalance;

    // Blended Effective Rate
    const blendedRate = totalCurrentBalance > 0
      ? ((firstBalance * firstRate) + (secondBalance * secondRate)) / totalCurrentBalance
      : 0;

    // Combined Loan-to-Value (CLTV)
    const cltv = homeValue > 0 ? (totalCurrentBalance / homeValue) * 100 : 0;

    // Option 1: Full Consolidation (Roll both 1st & 2nd into new 1st mortgage)
    const newLoanAmount = rollCostsIntoLoan
      ? totalCurrentBalance + closingCosts
      : totalCurrentBalance;
    const newConsolidatedPI = calculateMonthlyPI(newLoanAmount, newRefiRate, newTermYears);

    // Monthly difference (positive = savings, negative = higher payment)
    const monthlySavings = currentTotalMonthly - newConsolidatedPI;

    // Break-even in months
    const upfrontCost = rollCostsIntoLoan ? closingCosts : closingCosts;
    const breakEvenMonths = monthlySavings > 1
      ? Math.ceil(upfrontCost / monthlySavings)
      : null;

    // Total Lifetime Remaining Interest Under Current Structure
    const currentFirstLifetimeInterest = Math.max(0, (currentFirstPI * firstRemainingYears * 12) - firstBalance);
    // Exact remaining payoff months for 2nd mortgage (capped at 240 months if payment <= monthly interest)
    const secondMonthlyRate = Math.max(0, secondRate) / 100 / 12;
    const secondMonthlyInt = secondBalance * secondMonthlyRate;
    let secondEstimatedMonths = 120;
    if (secondBalance <= 0) {
      secondEstimatedMonths = 0;
    } else if (secondMonthlyPayment <= secondMonthlyInt) {
      secondEstimatedMonths = 240;
    } else if (secondMonthlyRate === 0) {
      secondEstimatedMonths = Math.min(240, Math.ceil(secondBalance / secondMonthlyPayment));
    } else {
      secondEstimatedMonths = Math.min(
        240,
        Math.ceil(-Math.log(1 - (secondMonthlyRate * secondBalance) / secondMonthlyPayment) / Math.log(1 + secondMonthlyRate))
      );
    }
    const currentSecondLifetimeInterest = Math.max(0, (secondMonthlyPayment * secondEstimatedMonths) - secondBalance);
    const totalCurrentLifetimeInterest = currentFirstLifetimeInterest + currentSecondLifetimeInterest;

    // Total Lifetime Interest Under New Consolidated Mortgage
    const newLifetimeInterest = Math.max(0, (newConsolidatedPI * newTermYears * 12) - newLoanAmount);

    // Strategy Verdict
    let recommendation: 'CONSOLIDATE_RECOMMENDED' | 'KEEP_FIRST_MORTGAGE' | 'NEUTRAL_TRADE_OFF';
    let verdictHeadline = '';
    let verdictDetail = '';

    if (newRefiRate < blendedRate && monthlySavings > 50) {
      recommendation = 'CONSOLIDATE_RECOMMENDED';
      verdictHeadline = 'Consolidation Recommended: Lowers Blended APR';
      verdictDetail = `Your current blended rate across both mortgages is ${blendedRate.toFixed(2)}%. Refinancing both loans into a single ${newRefiRate.toFixed(3)}% mortgage lowers your weighted borrowing cost and frees up ${formatCurrency(monthlySavings)} per month in cash flow.`;
    } else if (firstRate < 4.5 && newRefiRate > firstRate + 1.25) {
      recommendation = 'KEEP_FIRST_MORTGAGE';
      verdictHeadline = 'Caution: Do Not Refinance Your First Mortgage';
      verdictDetail = `Your first mortgage rate is locked at an ultra-low ${firstRate.toFixed(3)}%. Replacing that low-rate loan with a ${newRefiRate.toFixed(3)}% mortgage will cost tens of thousands in extra interest over time. Instead, keep your 1st mortgage untouched and focus on refinancing or accelerating payments ONLY on the 2nd mortgage/HELOC.`;
    } else {
      recommendation = 'NEUTRAL_TRADE_OFF';
      verdictHeadline = 'Mixed Trade-Off: Cash Flow vs. Long-Term Interest';
      verdictDetail = `Consolidation yields a ${monthlySavings >= 0 ? '+' : ''}${formatCurrency(monthlySavings)} monthly payment change. Compare the break-even period against how long you plan to keep the home.`;
    }

    return {
      currentFirstPI,
      currentTotalMonthly,
      totalCurrentBalance,
      blendedRate,
      cltv,
      newLoanAmount,
      newConsolidatedPI,
      monthlySavings,
      breakEvenMonths,
      totalCurrentLifetimeInterest,
      newLifetimeInterest,
      recommendation,
      verdictHeadline,
      verdictDetail,
    };
  }, [firstBalance, firstRate, firstRemainingYears, secondBalance, secondRate, secondMonthlyPayment, homeValue, newRefiRate, newTermYears, closingCosts, rollCostsIntoLoan]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="second-mortgage-calc-wrapper my-8">
      {/* Control Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full mb-1.5">
              Dual-Loan Audit Engine
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 m-0">
              Refinance with Second Mortgage / HELOC Blended Rate Calculator
            </h2>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <path d="M6 14h12v8H6z" />
            </svg>
            Print Refinance Audit Sheet
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          Evaluate whether consolidating your 1st mortgage and 2nd mortgage/HELOC into a single new loan makes financial sense, or whether you should keep your existing low-rate 1st mortgage and subordinate or pay off the 2nd loan separately.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Section A: Existing Mortgages */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center">
              <span className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs mr-2">1</span>
              Existing Mortgage Loans
            </h3>

            {/* 1st Mortgage Balance & Rate */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase">First Mortgage</span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Balance ($)</label>
                  <input
                    type="number"
                    step="5000"
                    min="0"
                    value={firstBalance}
                    onChange={(e) => setFirstBalance(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.125"
                    min="0"
                    value={firstRate}
                    onChange={(e) => setFirstRate(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Remaining Term (Years)</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={firstRemainingYears}
                  onChange={(e) => setFirstRemainingYears(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                />
              </div>
            </div>

            {/* 2nd Mortgage / HELOC */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-amber-700 uppercase">Second Mortgage / HELOC</span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Balance ($)</label>
                  <input
                    type="number"
                    step="2500"
                    min="0"
                    value={secondBalance}
                    onChange={(e) => setSecondBalance(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.125"
                    min="0"
                    value={secondRate}
                    onChange={(e) => setSecondRate(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Monthly Payment ($/mo)</label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={secondMonthlyPayment}
                  onChange={(e) => setSecondMonthlyPayment(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section B: New Refinance Terms */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center">
              <span className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs mr-2">2</span>
              Proposed Refinance Terms
            </h3>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">Home Market Value ($)</label>
                <input
                  type="number"
                  step="10000"
                  min="10000"
                  value={homeValue}
                  onChange={(e) => setHomeValue(Number(e.target.value) || 10000)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Current Combined LTV: <strong className={calc.cltv > 85 ? 'text-red-600' : 'text-emerald-700'}>{calc.cltv.toFixed(1)}%</strong> (80% cutoff for best rates)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">New Refi Rate (%)</label>
                  <input
                    type="number"
                    step="0.125"
                    min="1"
                    value={newRefiRate}
                    onChange={(e) => setNewRefiRate(Number(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">New Term (Years)</label>
                  <select
                    value={newTermYears}
                    onChange={(e) => setNewTermYears(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                  >
                    <option value={30}>30 Years (Fixed)</option>
                    <option value={20}>20 Years (Fixed)</option>
                    <option value={15}>15 Years (Fixed)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600">Closing Costs ($)</label>
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={closingCosts}
                  onChange={(e) => setClosingCosts(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium"
                />
              </div>

              <label className="flex items-center space-x-2 text-xs text-slate-700 font-medium pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rollCostsIntoLoan}
                  onChange={(e) => setRollCostsIntoLoan(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>Roll closing costs into new mortgage loan</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Result Audit Sheet */}
      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* Recommendation Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Financial Analysis &amp; Subordination Audit
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 m-0">
              {calc.verdictHeadline}
            </h3>
          </div>
          <div>
            <span
              className={`inline-block px-3.5 py-1.5 font-bold text-xs rounded-full ${
                calc.recommendation === 'CONSOLIDATE_RECOMMENDED'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : calc.recommendation === 'KEEP_FIRST_MORTGAGE'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-blue-100 text-blue-800 border border-blue-300'
              }`}
            >
              {calc.recommendation === 'CONSOLIDATE_RECOMMENDED'
                ? 'Consolidation Advantage'
                : calc.recommendation === 'KEEP_FIRST_MORTGAGE'
                ? 'Protect Low 1st Mortgage'
                : 'Balanced Comparison'}
            </span>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase">Current Blended Rate</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {calc.blendedRate.toFixed(3)}%
            </div>
            <span className="text-xs text-slate-500">Weighted APR across both loans</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase">Current Total Payment</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {formatCurrency(calc.currentTotalMonthly)}/mo
            </div>
            <span className="text-xs text-slate-500">
              {formatCurrency(calc.currentFirstPI)} (1st) + {formatCurrency(secondMonthlyPayment)} (2nd)
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase">New Consolidated Payment</span>
            <div className="text-2xl font-black text-emerald-700 mt-1">
              {formatCurrency(calc.newConsolidatedPI)}/mo
            </div>
            <span className="text-xs text-slate-500">
              Single loan of {formatCurrency(calc.newLoanAmount)} @ {newRefiRate.toFixed(3)}%
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase">Monthly Cash Flow Change</span>
            <div className={`text-2xl font-black mt-1 ${calc.monthlySavings >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {calc.monthlySavings >= 0 ? `+${formatCurrency(calc.monthlySavings)}` : formatCurrency(calc.monthlySavings)}/mo
            </div>
            <span className="text-xs text-slate-500">
              {calc.breakEvenMonths ? `Break-even: ${calc.breakEvenMonths} months` : 'No break-even point'}
            </span>
          </div>
        </div>

        {/* Strategic Guidance Box */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 text-sm text-slate-700 leading-relaxed mb-4">
          <h4 className="font-bold text-slate-900 text-base mb-2">Executive Advisory:</h4>
          <p className="mb-3">{calc.verdictDetail}</p>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
            <div>
              <strong>Subordination Option:</strong> If you only refinance the 1st mortgage, the 2nd lender must agree to a <em>Resubordination Agreement</em>. Because your current Combined LTV is <strong>{calc.cltv.toFixed(1)}%</strong>, {calc.cltv <= 80 ? 'most second lenders will readily approve subordination.' : 'subordination may require paying down the second mortgage balance to reach acceptable loan-to-value limits.'}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          <strong>Methodology Note:</strong> Calculations assume fixed-rate standard amortizations. Second mortgage calculations estimate principal payoff trajectory based on entered monthly payment. Review all Good Faith Estimates (GFE) and Loan Estimates (LE) with a licensed NMLS mortgage professional.
        </div>
      </div>
    </div>
  );
}
