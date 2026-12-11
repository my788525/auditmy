'use client';

import React, { useMemo, useState } from 'react';
import { calculateMonthlyPayment, calculateTotalInterest, formatCurrency } from '@/lib/mortgage';
import { PrintButton } from '@/components/PrintButton';

const CONFORMING_LIMIT_2026 = 832750;

function solveMaxPrice(
  maxMonthlyHousing: number,
  downPayment: number,
  annualRate: number,
  annualTaxRate: number,
  annualInsurance: number,
  monthlyHoa: number
): { maxPrice: number; loanAmount: number; ltv: number; pmiRate: number; monthlyPmi: number; monthlyTax: number; monthlyIns: number; monthlyPi: number } {
  if (maxMonthlyHousing <= 0) {
    return { maxPrice: 0, loanAmount: 0, ltv: 0, pmiRate: 0, monthlyPmi: 0, monthlyTax: 0, monthlyIns: 0, monthlyPi: 0 };
  }

  const monthlyIns = annualInsurance / 12;
  const netAvailableForDebtTaxPmi = Math.max(0, maxMonthlyHousing - monthlyHoa - monthlyIns);

  let low = downPayment;
  let high = 5000000;
  let bestPrice = downPayment;

  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const loan = Math.max(0, mid - downPayment);
    const ltv = mid > 0 ? (loan / mid) * 100 : 0;

    let pmiRate = 0;
    if (ltv > 95) pmiRate = 0.0105;
    else if (ltv > 90) pmiRate = 0.0078;
    else if (ltv > 85) pmiRate = 0.0052;
    else if (ltv > 80) pmiRate = 0.0035;

    const monthlyPi = calculateMonthlyPayment(loan, annualRate, 30);
    const monthlyTax = (mid * (annualTaxRate / 100)) / 12;
    const monthlyPmi = (loan * pmiRate) / 12;

    const totalOutlay = monthlyPi + monthlyTax + monthlyPmi;

    if (totalOutlay <= netAvailableForDebtTaxPmi) {
      bestPrice = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  const loanAmount = Math.max(0, bestPrice - downPayment);
  const ltv = bestPrice > 0 ? (loanAmount / bestPrice) * 100 : 0;
  let pmiRate = 0;
  if (ltv > 95) pmiRate = 0.0105;
  else if (ltv > 90) pmiRate = 0.0078;
  else if (ltv > 85) pmiRate = 0.0052;
  else if (ltv > 80) pmiRate = 0.0035;

  const monthlyPi = calculateMonthlyPayment(loanAmount, annualRate, 30);
  const monthlyTax = (bestPrice * (annualTaxRate / 100)) / 12;
  const monthlyPmi = (loanAmount * pmiRate) / 12;

  return {
    maxPrice: Math.round(bestPrice),
    loanAmount: Math.round(loanAmount),
    ltv: Number(ltv.toFixed(1)),
    pmiRate: Number((pmiRate * 100).toFixed(2)),
    monthlyPmi: Math.round(monthlyPmi),
    monthlyTax: Math.round(monthlyTax),
    monthlyIns: Math.round(monthlyIns),
    monthlyPi: Math.round(monthlyPi),
  };
}

export function MortgageActionPlanTool() {
  // Primary Inputs
  const [income, setIncome] = useState<number>(120000);
  const [debts, setDebts] = useState<number>(500);
  const [down, setDown] = useState<number>(60000);
  const [rate, setRate] = useState<number>(6.625);
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('Q2 2026');

  // Precision Mode Inputs
  const [isPrecision, setIsPrecision] = useState<boolean>(false);
  const [taxRate, setTaxRate] = useState<number>(1.25);
  const [insurance, setInsurance] = useState<number>(1800);
  const [hoa, setHoa] = useState<number>(50);
  const [liquidReserves, setLiquidReserves] = useState<number>(35000);

  // Copy status
  const [copied, setCopied] = useState<boolean>(false);

  const plan = useMemo(() => {
    const grossMonthly = Math.max(1, income / 12);
    const frontEndMax = grossMonthly * 0.28;
    const backEndMax = Math.max(0, grossMonthly * 0.36 - debts);
    const expandedBackEndMax = Math.max(0, grossMonthly * 0.43 - debts);

    // Strict Fannie Mae 28/36 binding ceiling
    const bindingMonthlyHousing = Math.min(frontEndMax, backEndMax);

    // Solve backwards for purchase price
    const solved = solveMaxPrice(bindingMonthlyHousing, down, rate, taxRate, insurance, hoa);

    // Actual DTI ratios based on solved payment
    const totalHousingExpense = solved.monthlyPi + solved.monthlyTax + solved.monthlyIns + solved.monthlyPmi + hoa;
    const actualFrontEndDti = (totalHousingExpense / grossMonthly) * 100;
    const actualBackEndDti = ((totalHousingExpense + debts) / grossMonthly) * 100;

    // Conforming vs Jumbo status
    const isJumbo = solved.loanAmount > CONFORMING_LIMIT_2026;

    // Cash-to-Close calculation
    const closingCostEst = Math.round(solved.maxPrice * 0.0275); // 2.75% median US settlement closing cost
    const respaEscrowBuffer = Math.round((solved.monthlyTax + solved.monthlyIns) * 2); // 2-month RESPA reserve
    const totalCashNeeded = down + closingCostEst + respaEscrowBuffer;
    const remainingReserves = Math.max(0, liquidReserves - totalCashNeeded);
    const reserveMonths = totalHousingExpense > 0 ? (remainingReserves / totalHousingExpense).toFixed(1) : '0';

    // Term Comparison (30-Yr Fixed vs 20-Yr vs 15-Yr vs 7/1 ARM)
    const terms = [
      {
        name: '30-Year Fixed (Standard)',
        rate: rate,
        years: 30,
        monthlyPi: solved.monthlyPi,
        monthlyPiti: totalHousingExpense,
        lifetimeInterest: calculateTotalInterest(solved.loanAmount, rate, 30),
        savingsVs30: 0,
      },
      {
        name: '20-Year Fixed (Accelerated)',
        rate: Math.max(0.1, rate - 0.25),
        years: 20,
        monthlyPi: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.25), 20)),
        monthlyPiti: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.25), 20) + solved.monthlyTax + solved.monthlyIns + solved.monthlyPmi + hoa),
        lifetimeInterest: calculateTotalInterest(solved.loanAmount, Math.max(0.1, rate - 0.25), 20),
        savingsVs30: calculateTotalInterest(solved.loanAmount, rate, 30) - calculateTotalInterest(solved.loanAmount, Math.max(0.1, rate - 0.25), 20),
      },
      {
        name: '15-Year Fixed (Wealth Builder)',
        rate: Math.max(0.1, rate - 0.65),
        years: 15,
        monthlyPi: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.65), 15)),
        monthlyPiti: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.65), 15) + solved.monthlyTax + solved.monthlyIns + solved.monthlyPmi + hoa),
        lifetimeInterest: calculateTotalInterest(solved.loanAmount, Math.max(0.1, rate - 0.65), 15),
        savingsVs30: calculateTotalInterest(solved.loanAmount, rate, 30) - calculateTotalInterest(solved.loanAmount, Math.max(0.1, rate - 0.65), 15),
      },
      {
        name: '7/1 SOFR ARM (Initial Cap)',
        rate: Math.max(0.1, rate - 0.40),
        years: 30,
        monthlyPi: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.40), 30)),
        monthlyPiti: Math.round(calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.40), 30) + solved.monthlyTax + solved.monthlyIns + solved.monthlyPmi + hoa),
        lifetimeInterest: calculateTotalInterest(solved.loanAmount, Math.max(0.1, rate - 0.40), 30),
        savingsVs30: Math.round((solved.monthlyPi - calculateMonthlyPayment(solved.loanAmount, Math.max(0.1, rate - 0.40), 30)) * 84), // 7-year initial window savings
      },
    ];

    // Underwriting status assessment
    let statusTier: 'strong' | 'caution' | 'critical' = 'strong';
    let statusHeadline = 'STRONG CONFORMING APPROVAL PROFILE';
    let statusDesc = 'Your ratios satisfy Fannie Mae DU 28/36 benchmark guidelines. Automated underwriting approval is anticipated without manual overlays.';

    if (actualBackEndDti > 43.0) {
      statusTier = 'critical';
      statusHeadline = 'HIGH DEBT RATIO EXPOSURE (DTI > 43%)';
      statusDesc = 'Your total monthly debt commitments exceed qualified mortgage (QM) safe-harbor standards. Reduce recurring consumer debt or increase cash down payment.';
    } else if (actualBackEndDti > 36.0) {
      statusTier = 'caution';
      statusHeadline = 'DU COMPENSATING FACTORS REQUIRED (36%–43% DTI)';
      statusDesc = 'Your housing outlay fits within general underwriting limits, but back-end debt exceeds 36%. Approval requires solid compensating factors (FICO ≥ 720 and 3–6 months liquid PITIA reserves).';
    }

    return {
      grossMonthly,
      frontEndMax,
      backEndMax,
      expandedBackEndMax,
      bindingMonthlyHousing,
      solved,
      totalHousingExpense,
      actualFrontEndDti,
      actualBackEndDti,
      isJumbo,
      closingCostEst,
      respaEscrowBuffer,
      totalCashNeeded,
      remainingReserves,
      reserveMonths,
      terms,
      statusTier,
      statusHeadline,
      statusDesc,
    };
  }, [income, debts, down, rate, taxRate, insurance, hoa, liquidReserves]);

  const copyMemo = () => {
    const memo = `=== 2026 MORTGAGE ACTION PLAN EXECUTIVE MEMO ===
Borrower: ${borrowerName || 'Prospective Homebuyer'} | Target Date: ${targetDate}
Gross Household Income: ${formatCurrency(income, 0)}/yr (${formatCurrency(plan.grossMonthly, 0)}/mo)
Recurring Debt Minimums: ${formatCurrency(debts, 0)}/mo

--- UNDERWRITING BENCHMARKS (FANNIE MAE DU 28/36) ---
Front-End 28% Housing Ceiling: ${formatCurrency(plan.frontEndMax, 0)}/mo
Back-End 36% Binding Ceiling: ${formatCurrency(plan.backEndMax, 0)}/mo
Approved All-In Housing Payment (PITI+HOA): ${formatCurrency(plan.totalHousingExpense, 0)}/mo
Actual Front-End DTI: ${plan.actualFrontEndDti.toFixed(1)}% | Back-End DTI: ${plan.actualBackEndDti.toFixed(1)}%

--- MAXIMUM PURCHASE ALLOCATION ---
Maximum Qualifying Purchase Price: ${formatCurrency(plan.solved.maxPrice, 0)}
Cash Down Payment: ${formatCurrency(down, 0)} (${((down / (plan.solved.maxPrice || 1)) * 100).toFixed(1)}% Down)
Net Loan Balance: ${formatCurrency(plan.solved.loanAmount, 0)} (LTV: ${plan.solved.ltv}%)
Loan Classification: ${plan.isJumbo ? 'JUMBO (Exceeds $832,750 Limit)' : 'CONVENTIONAL CONFORMING (Under $832,750 Limit)'}

--- MONTHLY OUTLAY BREAKDOWN (PITI + HOA) ---
Principal & Interest (30-Yr Fixed @ ${rate}%): ${formatCurrency(plan.solved.monthlyPi, 0)}/mo
Property Tax Escrow (${taxRate}% Millage): ${formatCurrency(plan.solved.monthlyTax, 0)}/mo
Hazard Insurance Escrow: ${formatCurrency(plan.solved.monthlyIns, 0)}/mo
Private Mortgage Insurance (PMI ${plan.solved.pmiRate}%): ${formatCurrency(plan.solved.monthlyPmi, 0)}/mo
HOA / Common Charges: ${formatCurrency(hoa, 0)}/mo

--- CASH-TO-CLOSE LIQUIDITY REQUIREMENTS ---
Down Payment: ${formatCurrency(down, 0)}
Estimated Settlement Closing Costs (2.75%): ${formatCurrency(plan.closingCostEst, 0)}
RESPA 2-Month Escrow Buffer: ${formatCurrency(plan.respaEscrowBuffer, 0)}
Total Liquid Cash Required at Settlement: ${formatCurrency(plan.totalCashNeeded, 0)}
Reserve Cushion Remaining: ${formatCurrency(plan.remainingReserves, 0)} (${plan.reserveMonths} Months PITIA)`;

    navigator.clipboard.writeText(memo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8 print-section space-y-8">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full mb-1">
            2026 Executive Underwriting Worksheet
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Mortgage Action Plan &amp; Capital Allocation Blueprint
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Institutional backwards PITI solving adhering to Fannie Mae DU 28/36 qualifying ratios, 2026 FHFA conforming limits, and statutory escrow cushions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPrecision(!isPrecision)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
              isPrecision
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <span>{isPrecision ? '✓ Precision Mode Active' : '+ Enable Precision Mode'}</span>
          </button>
        </div>
      </div>

      {/* Input Form Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Gross Household Annual Income ($)
          </label>
          <input
            type="number"
            step="1000"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={income}
            onChange={(e) => setIncome(Math.max(0, +e.target.value))}
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Equals {formatCurrency(plan.grossMonthly, 0)}/mo verified income
          </span>
        </div>

        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Monthly Recurring Debt Obligations ($)
          </label>
          <input
            type="number"
            step="50"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={debts}
            onChange={(e) => setDebts(Math.max(0, +e.target.value))}
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Auto loans, student debt, credit card minimums
          </span>
        </div>

        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Cash Allocated for Down Payment ($)
          </label>
          <input
            type="number"
            step="5000"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={down}
            onChange={(e) => setDown(Math.max(0, +e.target.value))}
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Liquid cash dedicated strictly to equity
          </span>
        </div>

        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Benchmark 30-Year Fixed Note Rate (%)
          </label>
          <input
            type="number"
            step="0.125"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={rate}
            onChange={(e) => setRate(Math.max(0.1, +e.target.value))}
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Prevailing Freddie Mac PMMS rate (6.5%–7.0%)
          </span>
        </div>

        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Borrower Name (for Printable Action Plan)
          </label>
          <input
            type="text"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={borrowerName}
            onChange={(e) => setBorrowerName(e.target.value)}
            placeholder="e.g., Alex Morgan"
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Included in official PDF header
          </span>
        </div>

        <div>
          <label className="font-semibold text-slate-700 block mb-1">
            Target Purchase Horizon
          </label>
          <input
            type="text"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-primary focus:border-primary"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            placeholder="e.g., Q3 2026"
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Target pre-approval closing window
          </span>
        </div>

        {/* Precision Mode Extended Fields */}
        {isPrecision && (
          <>
            <div>
              <label className="font-semibold text-indigo-900 block mb-1">
                Effective Ad Valorem Property Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.05"
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 text-sm font-semibold text-indigo-950 focus:ring-2 focus:ring-indigo-500"
                value={taxRate}
                onChange={(e) => setTaxRate(Math.max(0, +e.target.value))}
              />
              <span className="text-[11px] text-indigo-700 mt-1 block">
                US National Avg 1.15% (TX 2.15%, CA 0.73%)
              </span>
            </div>

            <div>
              <label className="font-semibold text-indigo-900 block mb-1">
                Estimated Annual Hazard Insurance ($/yr)
              </label>
              <input
                type="number"
                step="100"
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 text-sm font-semibold text-indigo-950 focus:ring-2 focus:ring-indigo-500"
                value={insurance}
                onChange={(e) => setInsurance(Math.max(0, +e.target.value))}
              />
              <span className="text-[11px] text-indigo-700 mt-1 block">
                Equals {formatCurrency(plan.solved.monthlyIns, 0)}/mo escrow
              </span>
            </div>

            <div>
              <label className="font-semibold text-indigo-900 block mb-1">
                Monthly HOA / Condo Dues ($/mo)
              </label>
              <input
                type="number"
                step="25"
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 text-sm font-semibold text-indigo-950 focus:ring-2 focus:ring-indigo-500"
                value={hoa}
                onChange={(e) => setHoa(Math.max(0, +e.target.value))}
              />
              <span className="text-[11px] text-indigo-700 mt-1 block">
                Directly reduces loan borrowing power
              </span>
            </div>

            <div>
              <label className="font-semibold text-indigo-900 block mb-1">
                Total Liquid Cash Reserves ($)
              </label>
              <input
                type="number"
                step="5000"
                className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 text-sm font-semibold text-indigo-950 focus:ring-2 focus:ring-indigo-500"
                value={liquidReserves}
                onChange={(e) => setLiquidReserves(Math.max(0, +e.target.value))}
              />
              <span className="text-[11px] text-indigo-700 mt-1 block">
                Checking, savings &amp; non-retirement assets
              </span>
            </div>
          </>
        )}
      </div>

      {/* Print-Only Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-4">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              RateFig Institutional Mortgage Action Plan
            </h1>
            <p className="text-xs text-slate-600">
              Prepared for: <strong>{borrowerName || 'Prospective Homebuyer'}</strong> &middot; Target Horizon: <strong>{targetDate}</strong>
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            Generated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Underwriting Assessment Callout */}
      <div
        className={`p-5 rounded-2xl border ${
          plan.statusTier === 'strong'
            ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
            : plan.statusTier === 'caution'
            ? 'bg-amber-50/80 border-amber-300 text-amber-950'
            : 'bg-rose-50/80 border-rose-300 text-rose-950'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                plan.statusTier === 'strong'
                  ? 'bg-emerald-600 animate-pulse'
                  : plan.statusTier === 'caution'
                  ? 'bg-amber-600'
                  : 'bg-rose-600'
              }`}
            />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              {plan.statusHeadline}
            </h3>
          </div>
          <div className="text-xs font-mono font-bold">
            Front-End: {plan.actualFrontEndDti.toFixed(1)}% (Cap 28%) &middot; Back-End: {plan.actualBackEndDti.toFixed(1)}% (Cap 36%)
          </div>
        </div>
        <p className="text-xs leading-relaxed opacity-90">
          {plan.statusDesc}
        </p>
      </div>

      {/* Key Executive Findings Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Max Purchase Ceiling
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrency(plan.solved.maxPrice, 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Down: {formatCurrency(down, 0)} ({((down / (plan.solved.maxPrice || 1)) * 100).toFixed(0)}%)
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            All-In Monthly Housing (PITI)
          </div>
          <div className="text-2xl font-black text-primary mt-1">
            {formatCurrency(plan.totalHousingExpense, 0)}/mo
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            P&amp;I: {formatCurrency(plan.solved.monthlyPi, 0)} &middot; Escrow: {formatCurrency(plan.solved.monthlyTax + plan.solved.monthlyIns + plan.solved.monthlyPmi + hoa, 0)}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Net Loan Balance
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrency(plan.solved.loanAmount, 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            LTV: {plan.solved.ltv}% &middot; {plan.isJumbo ? '⚠️ Jumbo Note' : '✓ Conforming'}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Cash Needed at Settlement
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrency(plan.totalCashNeeded, 0)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Down + Closing ({formatCurrency(plan.closingCostEst, 0)}) + Escrow
          </div>
        </div>
      </div>

      {/* Monthly Outlay Breakdown Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-3 flex justify-between items-center text-xs font-bold uppercase tracking-wider">
          <span>Monthly PITI + HOA Cash Flow Breakdown</span>
          <span>Budget Total: {formatCurrency(plan.totalHousingExpense, 0)} / mo</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 p-4 bg-white text-xs text-center">
          <div className="p-2">
            <span className="text-slate-500 block">Principal &amp; Interest</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(plan.solved.monthlyPi, 0)}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">30-Yr Fixed @ {rate}%</span>
          </div>
          <div className="p-2">
            <span className="text-slate-500 block">Property Tax Escrow</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(plan.solved.monthlyTax, 0)}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{taxRate}% Millage</span>
          </div>
          <div className="p-2">
            <span className="text-slate-500 block">Hazard Insurance</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(plan.solved.monthlyIns, 0)}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">{formatCurrency(insurance, 0)} / yr</span>
          </div>
          <div className="p-2">
            <span className="text-slate-500 block">PMI Insurance</span>
            <span className={`text-base font-bold ${plan.solved.monthlyPmi > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
              {plan.solved.monthlyPmi > 0 ? formatCurrency(plan.solved.monthlyPmi, 0) : '$0'}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {plan.solved.monthlyPmi > 0 ? `${plan.solved.pmiRate}% Rate (LTV ${plan.solved.ltv}%)` : 'Eliminated (20%+ Down)'}
            </span>
          </div>
          <div className="p-2">
            <span className="text-slate-500 block">HOA / Condo Dues</span>
            <span className="text-base font-bold text-slate-900">{formatCurrency(hoa, 0)}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Assessment Cap</span>
          </div>
        </div>
      </div>

      {/* 4-Way Term & Rate Strategy Matrix */}
      <div className="space-y-3">
        <div className="flex justify-between items-baseline">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Loan Term &amp; Financing Structure Trade-Off Matrix
          </h3>
          <span className="text-xs text-slate-500">
            Loan Base: {formatCurrency(plan.solved.loanAmount, 0)}
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              <tr>
                <th className="p-3">Financing Option</th>
                <th className="p-3">Note Rate</th>
                <th className="p-3">Monthly P&amp;I</th>
                <th className="p-3">All-In Monthly Outlay</th>
                <th className="p-3">Lifetime Interest</th>
                <th className="p-3">Interest Savings Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              {plan.terms.map((t, idx) => (
                <tr key={t.name} className={idx === 0 ? 'bg-slate-50/50 font-bold' : ''}>
                  <td className="p-3 font-sans font-semibold text-slate-900">{t.name}</td>
                  <td className="p-3 text-slate-700">{t.rate.toFixed(3)}%</td>
                  <td className="p-3 text-slate-900">{formatCurrency(t.monthlyPi, 0)}</td>
                  <td className="p-3 text-primary font-bold">{formatCurrency(t.monthlyPiti, 0)}</td>
                  <td className="p-3 text-slate-600">{formatCurrency(t.lifetimeInterest, 0)}</td>
                  <td className="p-3">
                    {t.savingsVs30 > 0 ? (
                      <span className="text-emerald-700 font-bold">
                        +{formatCurrency(t.savingsVs30, 0)} saved
                      </span>
                    ) : (
                      <span className="text-slate-400">Baseline</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlement Cash-to-Close & Reserve Audit */}
      <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Capital Required at Settlement (Cash-to-Close Stress-Test)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <span className="text-slate-500 block font-sans">Down Payment Allocation</span>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(down, 0)}</span>
            <span className="text-[10px] text-slate-400 block font-sans mt-0.5">Credited to home equity</span>
          </div>

          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <span className="text-slate-500 block font-sans">Settlement Closing Costs (2.75%)</span>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(plan.closingCostEst, 0)}</span>
            <span className="text-[10px] text-slate-400 block font-sans mt-0.5">Title, origination, transfer taxes</span>
          </div>

          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <span className="text-slate-500 block font-sans">RESPA 2-Month Escrow Buffer</span>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(plan.respaEscrowBuffer, 0)}</span>
            <span className="text-[10px] text-slate-400 block font-sans mt-0.5">Prepaid tax &amp; insurance cushion</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs pt-2 border-t border-slate-200 text-slate-600">
          <div>
            <strong>Total Cash Outlay at Settlement:</strong>{' '}
            <span className="font-mono font-bold text-slate-900 text-sm">
              {formatCurrency(plan.totalCashNeeded, 0)}
            </span>
          </div>
          <div>
            <strong>Post-Closing Reserve Cushion:</strong>{' '}
            <span className="font-mono font-bold text-emerald-800 text-sm">
              {formatCurrency(plan.remainingReserves, 0)} ({plan.reserveMonths} Months PITIA)
            </span>
          </div>
        </div>
      </div>

      {/* The 5-Stage 60-Day Mortgage Execution Roadmap */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          60-Day Mortgage Pre-Approval to Clear-to-Close Execution Roadmap
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10px] font-bold text-primary uppercase mb-1">Stage 1 &middot; Days 1–7</div>
            <h4 className="font-bold text-slate-900 mb-1">Credit &amp; Inquiries</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Pull tri-merge report. Target 740+ FICO. Freeze hard inquiries and avoid new credit lines.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10px] font-bold text-primary uppercase mb-1">Stage 2 &middot; Days 8–15</div>
            <h4 className="font-bold text-slate-900 mb-1">3-Lender RFP</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Submit identical Loan Estimate requests on the same day. Audit Section A origination fees.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10px] font-bold text-primary uppercase mb-1">Stage 3 &middot; Days 16–30</div>
            <h4 className="font-bold text-slate-900 mb-1">Budget Lock</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Lock pre-approval with strict PITI cap. Request 30/45-day rate lock with float-down rider.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10px] font-bold text-slate-900 mb-1">Stage 4 &middot; Days 31–45</div>
            <h4 className="font-bold text-slate-900 mb-1">Appraisal &amp; Title</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Verify property appraisal value and survey. Shop Section C title insurance off lender list.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="text-[10px] font-bold text-primary uppercase mb-1">Stage 5 &middot; Days 46–60</div>
            <h4 className="font-bold text-slate-900 mb-1">TRID CD Audit</h4>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              3-day statutory Closing Disclosure audit. Verify 0% tolerance on Section A fees before signing.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons: Print PDF & Copy Executive Memo */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <PrintButton label="Print / Save Official PDF Plan" />
          <button
            type="button"
            onClick={copyMemo}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-semibold text-xs shadow-xs transition cursor-pointer"
          >
            {copied ? '✓ Executive Memo Copied' : '📋 Copy Executive Memo'}
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          🔒 100% Client-Side Calculation &middot; Zero Data Transmitted
        </div>
      </div>
    </div>
  );
}
