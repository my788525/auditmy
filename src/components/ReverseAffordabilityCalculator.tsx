'use client';

import React, { useState, useMemo, useEffect, useCallback, useTransition } from 'react';
import {
  STATE_COST_PROFILES,
  ReverseAffordabilityInputs,
  calculateReverseAffordability,
} from '@/data/reverse-affordability';

interface Props {
  defaultState?: string;
}

export default function ReverseAffordabilityCalculator({ defaultState = 'TX' }: Props) {
  // Inputs
  const [targetMonthlyPayment, setTargetMonthlyPayment] = useState<number>(3000);
  const [isDownPaymentPercent, setIsDownPaymentPercent] = useState<boolean>(false);
  const [downPaymentAmount, setDownPaymentAmount] = useState<number>(50000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(10);
  const [stateCode, setStateCode] = useState<string>(defaultState.toUpperCase());
  const [customTaxRate, setCustomTaxRate] = useState<number | null>(null);
  const [customInsurance, setCustomInsurance] = useState<number | null>(null);
  const [interestRate, setInterestRate] = useState<number>(6.75);
  const [loanTermYears, setLoanTermYears] = useState<number>(30);
  const [monthlyHoa, setMonthlyHoa] = useState<number>(50);
  const [annualGrossIncome, setAnnualGrossIncome] = useState<number>(115000);

  // Rate Cut sensitivity interactive slider
  const [simulatedRateDrop, setSimulatedRateDrop] = useState<number>(0.75);

  // Interactive Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Restore state from URL search params or localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const search = new URLSearchParams(window.location.search);
      const hasUrlParams = search.has('pmt') || search.has('st') || search.has('rate');

      if (hasUrlParams) {
        if (search.get('pmt')) setTargetMonthlyPayment(Number(search.get('pmt')) || 3000);
        if (search.get('st') && STATE_COST_PROFILES[search.get('st')!.toUpperCase()]) {
          setStateCode(search.get('st')!.toUpperCase());
        }
        if (search.get('down')) setDownPaymentAmount(Number(search.get('down')) || 50000);
        if (search.get('rate')) setInterestRate(Number(search.get('rate')) || 6.75);
        if (search.get('term')) setLoanTermYears(Number(search.get('term')) || 30);
        if (search.get('hoa')) setMonthlyHoa(Number(search.get('hoa')) || 0);
        if (search.get('inc')) setAnnualGrossIncome(Number(search.get('inc')) || 115000);
      } else {
        const saved = localStorage.getItem('ratefig_reverse_affordability');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.targetMonthlyPayment) setTargetMonthlyPayment(parsed.targetMonthlyPayment);
          if (parsed.stateCode && STATE_COST_PROFILES[parsed.stateCode]) setStateCode(parsed.stateCode);
          if (parsed.downPaymentAmount) setDownPaymentAmount(parsed.downPaymentAmount);
          if (parsed.interestRate) setInterestRate(parsed.interestRate);
          if (parsed.loanTermYears) setLoanTermYears(parsed.loanTermYears);
          if (parsed.monthlyHoa !== undefined) setMonthlyHoa(parsed.monthlyHoa);
          if (parsed.annualGrossIncome) setAnnualGrossIncome(parsed.annualGrossIncome);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // State profile defaults
  const stateProfile = STATE_COST_PROFILES[stateCode] || STATE_COST_PROFILES.TX;
  const activeTaxRate = customTaxRate !== null ? customTaxRate : stateProfile.propertyTaxRate;
  const activeInsurance = customInsurance !== null ? customInsurance : stateProfile.annualInsuranceMedian;

  // Primary calculation
  const result = useMemo(() => {
    const inputs: ReverseAffordabilityInputs = {
      targetMonthlyPayment,
      downPaymentAmount,
      downPaymentPercent,
      isDownPaymentPercent,
      interestRate,
      loanTermYears,
      stateCode,
      propertyTaxRate: activeTaxRate,
      annualInsurance: activeInsurance,
      monthlyHoa,
      annualGrossIncome,
    };
    return calculateReverseAffordability(inputs);
  }, [
    targetMonthlyPayment,
    downPaymentAmount,
    downPaymentPercent,
    isDownPaymentPercent,
    interestRate,
    loanTermYears,
    stateCode,
    activeTaxRate,
    activeInsurance,
    monthlyHoa,
    annualGrossIncome,
  ]);

  // Synchronize state to URL without full page reload
  const syncToUrl = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('pmt', String(targetMonthlyPayment));
      url.searchParams.set('st', stateCode);
      url.searchParams.set('down', String(isDownPaymentPercent ? downPaymentPercent : downPaymentAmount));
      url.searchParams.set('rate', String(interestRate));
      url.searchParams.set('term', String(loanTermYears));
      url.searchParams.set('hoa', String(monthlyHoa));
      if (annualGrossIncome) url.searchParams.set('inc', String(annualGrossIncome));
      window.history.replaceState({}, '', url.toString());

      localStorage.setItem(
        'ratefig_reverse_affordability',
        JSON.stringify({
          targetMonthlyPayment,
          stateCode,
          downPaymentAmount,
          interestRate,
          loanTermYears,
          monthlyHoa,
          annualGrossIncome,
        })
      );
    } catch {
      // Ignore URL history errors
    }
  }, [
    targetMonthlyPayment,
    stateCode,
    isDownPaymentPercent,
    downPaymentPercent,
    downPaymentAmount,
    interestRate,
    loanTermYears,
    monthlyHoa,
    annualGrossIncome,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(() => {
        syncToUrl();
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [syncToUrl]);

  // Formatters
  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const copySummaryToClipboard = () => {
    const text = `--- RATEFIG REVERSE AFFORDABILITY AUDIT ---
Target Monthly Budget: ${fmtCurrency(targetMonthlyPayment)}/mo
State: ${stateProfile.name} (${stateCode})
Est. Max Home Price Ceiling: ${fmtCurrency(result.maxPurchasePrice)}
Required Down Payment: ${fmtCurrency(result.actualDownPayment)} (${result.downPaymentPercent}%)
Calculated Loan Amount: ${fmtCurrency(result.loanAmount)} @ ${interestRate}% (${loanTermYears}Y Fixed)

MONTHLY PITI BREAKDOWN:
- Principal & Interest: ${fmtCurrency(result.monthlyPrincipalAndInterest)}/mo
- Property Taxes (${activeTaxRate}%): ${fmtCurrency(result.monthlyPropertyTax)}/mo
- Homeowners Insurance: ${fmtCurrency(result.monthlyInsurance)}/mo
- PMI (${result.effectiveLtv > 80 ? 'Active' : 'Waived'}): ${fmtCurrency(result.monthlyPmi)}/mo
- Monthly HOA: ${fmtCurrency(result.monthlyHoa)}/mo
Total Monthly Outlay: ${fmtCurrency(result.actualTotalMonthlyPayment)}/mo

RATE CUT SENSITIVITY:
If rates drop by 1.00% to ${(interestRate - 1.0).toFixed(2)}%, home purchasing power expands by +${fmtCurrency(
      result.rateSensitivity.find((r) => r.rateChange === 1.0)?.priceGain || 0
    )}.

Calculated at RateFig: https://ratefig.com/target-payment-home-price/`;

    navigator.clipboard.writeText(text).then(() => {
      showToast('Calculated summary copied to clipboard!');
    });
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      showToast('Shareable link copied to clipboard!');
    });
  };

  // Simulated drop dynamic calculation
  const simulatedGain = useMemo(() => {
    const match = result.rateSensitivity.find((r) => Math.abs(r.rateChange - simulatedRateDrop) < 0.05);
    if (match) return match.priceGain;
    // Linear approximation if slider is in between
    const unitGain = (result.rateSensitivity.find((r) => r.rateChange === 1.0)?.priceGain || 40000);
    return Math.round(unitGain * simulatedRateDrop);
  }, [result.rateSensitivity, simulatedRateDrop]);

  return (
    <div className="w-full space-y-8">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-medium animate-bounce border border-slate-700">
          ✓ {toastMessage}
        </div>
      )}

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">Your Budget Constraints</h2>
            <p className="text-xs text-slate-500 mt-1">
              Start with the exact monthly payment you can afford. We solve backwards for the maximum home price ceiling.
            </p>
          </div>

          {/* Target Monthly Payment Slider + Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label htmlFor="target-payment-slider" className="text-sm font-semibold text-slate-800">
                Target Monthly Payment (All-In)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-slate-400 font-medium text-sm">$</span>
                <input
                  id="target-payment-input"
                  type="number"
                  step="50"
                  min="500"
                  max="20000"
                  value={targetMonthlyPayment}
                  onChange={(e) => setTargetMonthlyPayment(Math.max(0, Number(e.target.value)))}
                  className="w-28 pl-6 pr-2 py-1 text-right text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>
            <input
              id="target-payment-slider"
              type="range"
              min="1200"
              max="8000"
              step="50"
              value={targetMonthlyPayment}
              onChange={(e) => setTargetMonthlyPayment(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>$1,200/mo</span>
              <span>$3,500/mo</span>
              <span>$8,000/mo</span>
            </div>
          </div>

          {/* State Selector */}
          <div className="space-y-1.5">
            <label htmlFor="state-select" className="text-sm font-semibold text-slate-800">
              Target State (Tax &amp; Insurance Benchmark)
            </label>
            <select
              id="state-select"
              value={stateCode}
              onChange={(e) => {
                const code = e.target.value;
                setStateCode(code);
                setCustomTaxRate(null);
                setCustomInsurance(null);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary focus:outline-none font-medium text-slate-900"
            >
              {Object.values(STATE_COST_PROFILES).map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} ({s.code}) — {s.propertyTaxRate}% tax rate
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              Pre-filled with 2026 state median tax ({stateProfile.propertyTaxRate}%) &amp; insurance ($
              {stateProfile.annualInsuranceMedian}/yr).
            </p>
          </div>

          {/* Down Payment ($ or %) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label htmlFor="down-payment-input" className="text-sm font-semibold text-slate-800">
                Down Payment Savings
              </label>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsDownPaymentPercent(false)}
                  className={`px-2.5 py-1 rounded-md transition ${
                    !isDownPaymentPercent ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  $ Cash
                </button>
                <button
                  type="button"
                  onClick={() => setIsDownPaymentPercent(true)}
                  className={`px-2.5 py-1 rounded-md transition ${
                    isDownPaymentPercent ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  % Price
                </button>
              </div>
            </div>

            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-medium text-sm">
                {!isDownPaymentPercent ? '$' : '%'}
              </span>
              <input
                id="down-payment-input"
                type="number"
                min="0"
                step={isDownPaymentPercent ? '1' : '5000'}
                value={isDownPaymentPercent ? downPaymentPercent : downPaymentAmount}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value));
                  if (isDownPaymentPercent) setDownPaymentPercent(Math.min(100, val));
                  else setDownPaymentAmount(val);
                }}
                className="w-full pl-8 pr-3 py-2 text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {!isDownPaymentPercent
                ? 'Put down less than 20% to see automatic Private Mortgage Insurance (PMI) applied.'
                : 'Lenders require private mortgage insurance (PMI) if down payment is under 20%.'}
            </p>
          </div>

          {/* Loan Interest Rate & Term */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="interest-rate-input" className="text-xs font-semibold text-slate-700">
                Mortgage Rate (%)
              </label>
              <input
                id="interest-rate-input"
                type="number"
                step="0.05"
                min="1.0"
                max="15.0"
                value={interestRate}
                onChange={(e) => setInterestRate(Math.max(0.5, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="loan-term-select" className="text-xs font-semibold text-slate-700">
                Loan Term
              </label>
              <select
                id="loan-term-select"
                value={loanTermYears}
                onChange={(e) => setLoanTermYears(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value={30}>30-Year Fixed</option>
                <option value={15}>15-Year Fixed</option>
              </select>
            </div>
          </div>

          {/* Additional Cost Fine-Tuning (Accordion-like or direct fields) */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Fine-Tune Recurring Costs
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomTaxRate(null);
                  setCustomInsurance(null);
                  setMonthlyHoa(0);
                }}
                className="text-[11px] text-primary hover:underline"
              >
                Reset to state medians
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="custom-tax-input" className="text-[11px] font-medium text-slate-600 block mb-1">
                  Tax Rate (%)
                </label>
                <input
                  id="custom-tax-input"
                  type="number"
                  step="0.05"
                  value={activeTaxRate}
                  onChange={(e) => setCustomTaxRate(Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="custom-insurance-input" className="text-[11px] font-medium text-slate-600 block mb-1">
                  Ins. ($/yr)
                </label>
                <input
                  id="custom-insurance-input"
                  type="number"
                  step="100"
                  value={activeInsurance}
                  onChange={(e) => setCustomInsurance(Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="custom-hoa-input" className="text-[11px] font-medium text-slate-600 block mb-1">
                  HOA ($/mo)
                </label>
                <input
                  id="custom-hoa-input"
                  type="number"
                  step="25"
                  value={monthlyHoa}
                  onChange={(e) => setMonthlyHoa(Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs font-semibold border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Gross Income for DTI Safe Zone */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label htmlFor="gross-income-input" className="text-xs font-semibold text-slate-700 block">
              Annual Household Gross Income (Optional)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-medium text-sm">$</span>
              <input
                id="gross-income-input"
                type="number"
                step="5000"
                value={annualGrossIncome}
                onChange={(e) => setAnnualGrossIncome(Math.max(0, Number(e.target.value)))}
                placeholder="115,000"
                className="w-full pl-8 pr-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Used solely to evaluate your front-end DTI safe-zone against the lender-standard 28/36 rule.
            </p>
          </div>
        </div>

        {/* Right Column: Dynamic Results & Deep Blue-Ocean Simulator */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hero Result Banner */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-primary-dark to-slate-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium backdrop-blur-sm">
                <span>📍 {stateProfile.name} Purchase Ceiling</span>
                <span className="opacity-60">·</span>
                <span>{loanTermYears}Y Fixed @ {interestRate}%</span>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
                  Maximum Home Purchase Price Ceiling
                </p>
                <div className="text-4xl sm:text-5xl font-black tracking-tight text-white mt-1">
                  {fmtCurrency(result.maxPurchasePrice)}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/15 text-xs">
                <div>
                  <span className="text-slate-300 block">Required Loan</span>
                  <span className="text-base font-bold text-white">{fmtCurrency(result.loanAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-300 block">Down Payment</span>
                  <span className="text-base font-bold text-white">
                    {fmtCurrency(result.actualDownPayment)} ({result.downPaymentPercent}%)
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-slate-300 block">Loan-to-Value (LTV)</span>
                  <span className="text-base font-bold text-white">{result.effectiveLtv}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Payment Composition Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900">
                Monthly PITI + HOA Breakdown ({fmtCurrency(result.actualTotalMonthlyPayment)}/mo)
              </h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                Within Budget
              </span>
            </div>

            {/* Visual Stacked Progress Bar */}
            <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                style={{
                  width: `${(result.monthlyPrincipalAndInterest / result.actualTotalMonthlyPayment) * 100}%`,
                }}
                className="bg-blue-600 transition-all duration-300"
                title={`Principal & Interest: ${fmtCurrency(result.monthlyPrincipalAndInterest)}`}
              />
              <div
                style={{
                  width: `${(result.monthlyPropertyTax / result.actualTotalMonthlyPayment) * 100}%`,
                }}
                className="bg-amber-500 transition-all duration-300"
                title={`Property Tax: ${fmtCurrency(result.monthlyPropertyTax)}`}
              />
              <div
                style={{
                  width: `${(result.monthlyInsurance / result.actualTotalMonthlyPayment) * 100}%`,
                }}
                className="bg-emerald-500 transition-all duration-300"
                title={`Insurance: ${fmtCurrency(result.monthlyInsurance)}`}
              />
              {result.monthlyPmi > 0 && (
                <div
                  style={{
                    width: `${(result.monthlyPmi / result.actualTotalMonthlyPayment) * 100}%`,
                  }}
                  className="bg-purple-600 transition-all duration-300"
                  title={`PMI: ${fmtCurrency(result.monthlyPmi)}`}
                />
              )}
              {result.monthlyHoa > 0 && (
                <div
                  style={{
                    width: `${(result.monthlyHoa / result.actualTotalMonthlyPayment) * 100}%`,
                  }}
                  className="bg-slate-400 transition-all duration-300"
                  title={`HOA: ${fmtCurrency(result.monthlyHoa)}`}
                />
              )}
            </div>

            {/* Legend & Exact Dollars */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/60 border border-blue-100">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                <div>
                  <span className="text-slate-600 block">Principal &amp; Interest</span>
                  <span className="font-bold text-slate-900">{fmtCurrency(result.monthlyPrincipalAndInterest)}/mo</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 flex-shrink-0" />
                <div>
                  <span className="text-slate-600 block">Property Tax ({activeTaxRate}%)</span>
                  <span className="font-bold text-slate-900">{fmtCurrency(result.monthlyPropertyTax)}/mo</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50/60 border border-emerald-100">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" />
                <div>
                  <span className="text-slate-600 block">Hazard Insurance</span>
                  <span className="font-bold text-slate-900">{fmtCurrency(result.monthlyInsurance)}/mo</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-50/60 border border-purple-100">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600 flex-shrink-0" />
                <div>
                  <span className="text-slate-600 block">Private Mortgage Ins.</span>
                  <span className="font-bold text-slate-900">
                    {result.monthlyPmi > 0 ? `${fmtCurrency(result.monthlyPmi)}/mo` : '$0 (LTV ≤ 80%)'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400 flex-shrink-0" />
                <div>
                  <span className="text-slate-600 block">Monthly HOA Dues</span>
                  <span className="font-bold text-slate-900">{fmtCurrency(result.monthlyHoa)}/mo</span>
                </div>
              </div>

              {result.frontEndDti && (
                <div
                  className={`flex items-center gap-2 p-2 rounded-lg border ${
                    result.dtiStatus === 'conservative' || result.dtiStatus === 'healthy'
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : result.dtiStatus === 'stretched'
                      ? 'bg-amber-50/60 border-amber-200'
                      : 'bg-rose-50/60 border-rose-200'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      result.dtiStatus === 'conservative' || result.dtiStatus === 'healthy'
                        ? 'bg-emerald-600'
                        : result.dtiStatus === 'stretched'
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                    }`}
                  />
                  <div>
                    <span className="text-slate-600 block">Front-End DTI</span>
                    <span className="font-bold text-slate-900">
                      {result.frontEndDti}% ({result.dtiStatus})
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BLUE OCEAN HOOK 1: Rate Drop Purchasing Power Simulator */}
          <div className="bg-white rounded-2xl border-2 border-primary/20 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                  ★ Macro Sensitivity Simulator
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  How Much Extra House Can You Buy If Rates Drop?
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              When the Federal Reserve cuts rates or mortgage spreads compress, your fixed monthly budget doesn&apos;t change
              — but your borrowing power explodes. Use this slider to see your instant purchasing power gain:
            </p>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-slate-800">
                <span>Hypothetical Rate Drop:</span>
                <span className="text-primary font-bold text-base">-{simulatedRateDrop.toFixed(2)}% ({(interestRate - simulatedRateDrop).toFixed(2)}%)</span>
              </div>
              <input
                id="rate-drop-slider"
                aria-label="Hypothetical mortgage rate drop in percent"
                type="range"
                min="0.25"
                max="1.50"
                step="0.25"
                value={simulatedRateDrop}
                onChange={(e) => setSimulatedRateDrop(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>-0.25%</span>
                <span>-0.50%</span>
                <span>-0.75%</span>
                <span>-1.00%</span>
                <span>-1.50%</span>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 block">Expanded Purchase Ceiling:</span>
                  <span className="text-xl font-black text-slate-900">
                    {fmtCurrency(result.maxPurchasePrice + simulatedGain)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Instant Buying Power Bonus:</span>
                  <span className="text-lg font-black text-emerald-600">+{fmtCurrency(simulatedGain)}</span>
                </div>
              </div>
            </div>

            {/* Quick Multi-tier Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">Mortgage Rate</th>
                    <th className="py-2 px-3">Drop</th>
                    <th className="py-2 px-3">New Max Price</th>
                    <th className="py-2 px-3 text-right">Purchasing Power Expansion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.rateSensitivity.map((row) => (
                    <tr key={row.rateChange} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">{row.newRate}%</td>
                      <td className="py-2 px-3 text-slate-500">-{row.rateChange.toFixed(2)}%</td>
                      <td className="py-2 px-3 font-bold text-slate-900">{fmtCurrency(row.newPriceCeiling)}</td>
                      <td className="py-2 px-3 text-right font-bold text-emerald-600">
                        +{fmtCurrency(row.priceGain)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* BLUE OCEAN HOOK 2: 50-State Tax Drag Reality Check */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                State Property Tax Drag: Same {fmtCurrency(targetMonthlyPayment)}/mo Payment
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Because property taxes and insurance are built directly into your monthly escrow payment, high-tax
                states drastically reduce how much house your dollar buys compared to low-tax states:
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">Comparison State</th>
                    <th className="py-2 px-3">Avg Tax Rate</th>
                    <th className="py-2 px-3">Max Purchase Ceiling</th>
                    <th className="py-2 px-3 text-right">Difference vs {stateCode}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-primary/5 font-semibold">
                    <td className="py-2.5 px-3 text-primary">★ {stateProfile.name} (Your Selected)</td>
                    <td className="py-2.5 px-3">{activeTaxRate}%</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{fmtCurrency(result.maxPurchasePrice)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-500">Benchmark</td>
                  </tr>
                  {result.stateComparisons.map((row) => (
                    <tr key={row.stateCode} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-medium text-slate-800">
                        {row.stateName} ({row.stateCode})
                      </td>
                      <td className="py-2 px-3 text-slate-500">{row.taxRate}%</td>
                      <td className="py-2 px-3 font-bold text-slate-900">{fmtCurrency(row.maxPrice)}</td>
                      <td
                        className={`py-2 px-3 text-right font-bold ${
                          row.priceDifference > 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {row.priceDifference > 0 ? `+${fmtCurrency(row.priceDifference)}` : fmtCurrency(row.priceDifference)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons: Copy Summary & Share */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={copySummaryToClipboard}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-light text-white font-semibold text-xs shadow-sm transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                />
              </svg>
              Copy Calculation Summary
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-semibold text-xs transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
              Share Calculation Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
