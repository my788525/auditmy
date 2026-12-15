'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Printer,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  SlidersHorizontal,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { DodoCheckoutButton } from '@/components/DodoCheckoutButton';
import SmartEngagementBar from '@/components/SmartEngagementBar';
import AirGappedPrivacyShield from '@/components/AirGappedPrivacyShield';

const OFFICIAL_2026_BASELINE: Record<1 | 2 | 3 | 4, number> = {
  1: 832750,
  2: 1066250,
  3: 1288800,
  4: 1601750,
};

const UNIT_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: '1-Unit (Single-Family)',
  2: '2-Unit (Duplex)',
  3: '3-Unit (Triplex)',
  4: '4-Unit (Fourplex)',
};

function calcMonthlyPI(principal: number, annualRatePct: number, years = 30): number {
  if (principal <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r <= 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

export function ConformingLoanLimitCalculator() {
  const [homePrice, setHomePrice] = useState<number>(1000000);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(15);
  const [units, setUnits] = useState<1 | 2 | 3 | 4>(1);
  const [isHighCost, setIsHighCost] = useState<boolean>(false);
  const [target2027OneUnit, setTarget2027OneUnit] = useState<number>(850000);
  const [conformingRate, setConformingRate] = useState<number>(6.35);
  const [jumboRate, setJumboRate] = useState<number>(6.85);
  const [secondLienRate, setSecondLienRate] = useState<number>(8.25);

  // Email capture state for 2027 Conforming Limit & Strategy Summary
  const [summaryEmail, setSummaryEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [emailErr, setEmailErr] = useState('');
  const [botHoneypot, setBotHoneypot] = useState('');
  const [renderTs] = useState(() => Date.now());

  const handleSummaryEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (botHoneypot.trim()) return;

    const clean = summaryEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setEmailStatus('error');
      setEmailErr('Please enter a valid email address.');
      return;
    }

    setEmailStatus('loading');
    setEmailErr('');

    try {
      const resp = await fetch('https://send.lianu.com/api/report/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: clean,
          site: 'ratefig.com',
          calculator_name: '2027 Conforming Loan Limit & Underwriting Strategy Summary',
          render_ts: renderTs,
          submit_ts: Date.now(),
          company_fax_id: botHoneypot,
          user_inputs: {
            Home_Price: formatCurrency(results.safePrice),
            Down_Payment: `${results.safeDpPct}% (${formatCurrency(results.downPaymentDollars)})`,
            Loan_Amount: formatCurrency(results.loanAmount),
            Property_Units: UNIT_LABELS[units],
            Area_Type: isHighCost ? 'High-Cost Designated (150%)' : 'Standard Baseline',
            Target_2027_Limit: formatCurrency(target2027OneUnit),
          },
          calculated_results: {
            Official_2026_Limit: formatCurrency(results.limit2026),
            Projected_2027_Limit: formatCurrency(results.limit2027),
            Classification_2026: results.isJumbo2026 ? 'JUMBO' : 'CONFORMING',
            Classification_2027: results.isJumbo2027 ? 'JUMBO' : 'CONFORMING',
            Monthly_Rate_Spread_Savings: `${formatCurrency(results.monthlySpreadSavings)}/mo`,
            Five_Year_Spread_Savings: formatCurrency(results.fiveYearSpreadSavings),
            Piggyback_Blended_Rate: `${results.blendedRate.toFixed(2)}%`,
          },
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data.error || 'Unable to deliver your loan limit summary right now.');
      }

      setEmailStatus('success');
      setSummaryEmail('');
    } catch (err: unknown) {
      setEmailStatus('error');
      setEmailErr(err instanceof Error ? err.message : 'Delivery error. Please try again.');
    }
  };

  const results = useMemo(() => {
    const safePrice = Math.max(100000, homePrice || 0);
    const safeDpPct = Math.min(80, Math.max(3, downPaymentPct || 0));
    const downPaymentDollars = Math.round(safePrice * (safeDpPct / 100));
    const loanAmount = Math.max(0, safePrice - downPaymentDollars);

    // 2026 Official Limit for selected units & area
    const base2026 = OFFICIAL_2026_BASELINE[units];
    const limit2026 = isHighCost ? Math.round(base2026 * 1.5) : base2026;

    // 2027 Projected Limit scaled proportionally from 1-unit slider
    const unitRatio = base2026 / OFFICIAL_2026_BASELINE[1];
    const base2027 = Math.round((target2027OneUnit * unitRatio) / 50) * 50;
    const limit2027 = isHighCost ? Math.round(base2027 * 1.5) : base2027;

    const isJumbo2026 = loanAmount > limit2026;
    const isJumbo2027 = loanAmount > limit2027;
    const inTransitionWindow = isJumbo2026 && !isJumbo2027;

    // Monthly P&I comparison (Conforming vs Jumbo on full loanAmount)
    const conformingMonthlyPI = calcMonthlyPI(loanAmount, conformingRate, 30);
    const jumboMonthlyPI = calcMonthlyPI(loanAmount, jumboRate, 30);
    const monthlySpreadSavings = Math.max(0, jumboMonthlyPI - conformingMonthlyPI);
    const fiveYearSpreadSavings = monthlySpreadSavings * 60;
    const thirtyYearSpreadSavings = monthlySpreadSavings * 360;

    // 80-10-10 Piggyback Bridge Sizing
    // Option A: Classic 80-10-10 (80% 1st, 10% 2nd, 10% Down)
    // Option B: Conforming-Capped Piggyback (1st capped at target 2027 limit or 2026 limit, 2nd covers excess)
    const activeLimitForBridge = limit2027;
    const firstLienCapped = Math.min(loanAmount, activeLimitForBridge);
    const secondLienNeeded = Math.max(0, loanAmount - firstLienCapped);
    const firstLien80Pct = Math.round(safePrice * 0.8);
    const classicSecond10Pct = Math.round(safePrice * 0.1);
    const classicDown10Pct = Math.round(safePrice * 0.1);
    const classic80FitsConforming = firstLien80Pct <= activeLimitForBridge;

    // Blended rate & monthly payment for Conforming-Capped Piggyback (1st @ conformingRate 30yr, 2nd @ secondLienRate 15yr amortized)
    const piggybackFirstPI = calcMonthlyPI(firstLienCapped, conformingRate, 30);
    const piggybackSecondPI = calcMonthlyPI(secondLienNeeded, secondLienRate, 15);
    const piggybackTotalPI = piggybackFirstPI + piggybackSecondPI;
    const blendedRate =
      loanAmount > 0
        ? (firstLienCapped * conformingRate + secondLienNeeded * secondLienRate) / loanAmount
        : conformingRate;

    // Extra down payment needed to avoid Jumbo under 2026 vs 2027
    const extraDownFor2026 = Math.max(0, loanAmount - limit2026);
    const extraDownFor2027 = Math.max(0, loanAmount - limit2027);

    return {
      safePrice,
      safeDpPct,
      downPaymentDollars,
      loanAmount,
      limit2026,
      limit2027,
      isJumbo2026,
      isJumbo2027,
      inTransitionWindow,
      conformingMonthlyPI,
      jumboMonthlyPI,
      monthlySpreadSavings,
      fiveYearSpreadSavings,
      thirtyYearSpreadSavings,
      firstLienCapped,
      secondLienNeeded,
      firstLien80Pct,
      classicSecond10Pct,
      classicDown10Pct,
      classic80FitsConforming,
      piggybackFirstPI,
      piggybackSecondPI,
      piggybackTotalPI,
      blendedRate,
      extraDownFor2026,
      extraDownFor2027,
    };
  }, [
    homePrice,
    downPaymentPct,
    units,
    isHighCost,
    target2027OneUnit,
    conformingRate,
    jumboRate,
    secondLienRate,
  ]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <AirGappedPrivacyShield discreetBillingName="DODO*MORTGAGE DOCS" />
      {/* Interactive Calculator Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden print:hidden">
        <div className="bg-primary text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-accent" />
              2027 Conforming vs. Jumbo &amp; 80-10-10 Piggyback Calculator
            </h2>
            <p className="text-xs text-blue-100 mt-0.5">
              Test late-2026 anticipatory limits ($845k–$875k+) against official 2026 FHFA thresholds
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-primary text-xs font-bold hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print 1-Page Strategy Sheet
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label
                htmlFor="home-price-input"
                className="block text-sm font-semibold text-text mb-1"
              >
                Home Purchase Price
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-semibold">
                  $
                </span>
                <input
                  id="home-price-input"
                  type="number"
                  min={100000}
                  max={5000000}
                  step={5000}
                  value={homePrice}
                  onChange={(e) => setHomePrice(Number(e.target.value))}
                  className="w-full pl-7 pr-4 py-2.5 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold text-text"
                />
              </div>
              <input
                type="range"
                aria-label="Home Purchase Price Slider"
                min={300000}
                max={2500000}
                step={10000}
                value={Math.min(2500000, Math.max(300000, homePrice))}
                onChange={(e) => setHomePrice(Number(e.target.value))}
                className="w-full mt-2 accent-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="down-payment-pct"
                  className="block text-sm font-semibold text-text mb-1"
                >
                  Down Payment (%)
                </label>
                <div className="relative">
                  <input
                    id="down-payment-pct"
                    type="number"
                    min={3}
                    max={80}
                    step={1}
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="w-full pl-3 pr-8 py-2.5 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold text-text"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted font-semibold">
                    %
                  </span>
                </div>
              </div>
              <div>
                <span className="block text-sm font-semibold text-text mb-1">
                  Down Payment ($)
                </span>
                <div className="px-3 py-2.5 rounded-lg border border-border bg-background font-semibold text-text">
                  {formatCurrency(results.downPaymentDollars)}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-text mb-1.5">
                Property Units (1–4)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([1, 2, 3, 4] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnits(u)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      units === u
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-text border-border hover:border-primary/50'
                    }`}
                  >
                    {u}-Unit
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-background">
              <div>
                <span className="block text-sm font-semibold text-text">
                  High-Cost Area (150% Ceiling)
                </span>
                <span className="block text-xs text-text-muted">
                  Applies 150% statutory cap (e.g., CA, NY, DC, WA, HI, AK)
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isHighCost}
                onClick={() => setIsHighCost((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  isHighCost ? 'bg-primary' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    isHighCost ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-xl border-2 border-primary/25 bg-blue-50/40">
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="target-2027-limit"
                  className="text-sm font-bold text-primary"
                >
                  Target 2027 1-Unit Limit
                </label>
                <span className="text-base font-extrabold text-primary">
                  {formatCurrency(target2027OneUnit)}
                </span>
              </div>
              <input
                id="target-2027-limit"
                type="range"
                min={832750}
                max={880000}
                step={250}
                value={target2027OneUnit}
                onChange={(e) => setTarget2027OneUnit(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-[11px] text-text-muted mt-1">
                <span>$832,750 (2026)</span>
                <span>$850k (Early Lender)</span>
                <span>$880,000</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {[845000, 850000, 865000, 875000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTarget2027OneUnit(preset)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                      target2027OneUnit === preset
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-text-muted border-border hover:border-primary'
                    }`}
                  >
                    ${(preset / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="conforming-rate"
                  className="block text-xs font-semibold text-text mb-1"
                >
                  Conforming Rate
                </label>
                <input
                  id="conforming-rate"
                  type="number"
                  step={0.05}
                  min={2}
                  max={12}
                  value={conformingRate}
                  onChange={(e) => setConformingRate(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-border text-sm font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="jumbo-rate"
                  className="block text-xs font-semibold text-text mb-1"
                >
                  Jumbo Rate
                </label>
                <input
                  id="jumbo-rate"
                  type="number"
                  step={0.05}
                  min={2}
                  max={12}
                  value={jumboRate}
                  onChange={(e) => setJumboRate(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-border text-sm font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="second-lien-rate"
                  className="block text-xs font-semibold text-text mb-1"
                >
                  2nd Lien (HELOC)
                </label>
                <input
                  id="second-lien-rate"
                  type="number"
                  step={0.05}
                  min={3}
                  max={15}
                  value={secondLienRate}
                  onChange={(e) => setSecondLienRate(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-lg border border-border text-sm font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 space-y-5">
            {/* Top Classification Banner */}
            <div
              className={`rounded-xl p-5 border-2 ${
                results.inTransitionWindow
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : !results.isJumbo2027
                    ? 'border-blue-500 bg-blue-50/60'
                    : 'border-amber-500 bg-amber-50/60'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Requested Loan Amount ({UNIT_LABELS[units]} ·{' '}
                    {isHighCost ? 'High-Cost 150%' : 'Baseline'})
                  </span>
                  <div className="text-3xl font-extrabold text-text mt-0.5">
                    {formatCurrency(results.loanAmount)}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      results.isJumbo2026
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {results.isJumbo2026 ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    2026 Status: {results.isJumbo2026 ? 'Jumbo Loan' : 'Conforming'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      results.isJumbo2027
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {results.isJumbo2027 ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    2027 Status: {results.isJumbo2027 ? 'Still Jumbo' : 'Conforming'}
                  </span>
                </div>
              </div>

              <p className="text-sm text-text mt-3 leading-relaxed">
                {results.inTransitionWindow ? (
                  <>
                    <strong>2027 Transition Sweet Spot:</strong> Your{' '}
                    <strong>{formatCurrency(results.loanAmount)}</strong> loan exceeds the official 2026 limit (
                    {formatCurrency(results.limit2026)}) by{' '}
                    <strong>{formatCurrency(results.extraDownFor2026)}</strong>, putting it in Jumbo territory today—but it{' '}
                    <strong>qualifies as Conforming</strong> under your{' '}
                    {formatCurrency(results.limit2027)} 2027 target. Ask lenders about early anticipatory 2027 conforming locks or close on/after Jan 1, 2027.
                  </>
                ) : !results.isJumbo2027 ? (
                  <>
                    <strong>Conforming Eligible Today &amp; 2027:</strong> Your{' '}
                    <strong>{formatCurrency(results.loanAmount)}</strong> loan is already within the 2026 limit of{' '}
                    {formatCurrency(results.limit2026)} and well under the projected 2027 limit of{' '}
                    {formatCurrency(results.limit2027)}.
                  </>
                ) : (
                  <>
                    <strong>Jumbo Territory ({formatCurrency(results.extraDownFor2027)} above 2027 target):</strong>{' '}
                    Even under the {formatCurrency(results.limit2027)} 2027 limit, your loan exceeds conforming caps. Use the{' '}
                    <strong>80-10-10 Piggyback Bridge</strong> below or add{' '}
                    {formatCurrency(results.extraDownFor2027)} to your down payment to avoid Jumbo underwriting.
                  </>
                )}
              </p>
            </div>

            {/* Limit & Rate Spread Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-border bg-background">
                <span className="text-xs font-semibold text-text-muted block">
                  2026 Official Limit
                </span>
                <span className="text-xl font-bold text-text mt-1 block">
                  {formatCurrency(results.limit2026)}
                </span>
                <span className="text-[11px] text-text-muted">
                  Effective through Dec 31, 2026
                </span>
              </div>
              <div className="p-4 rounded-xl border border-primary/30 bg-primary/5">
                <span className="text-xs font-semibold text-primary block">
                  2027 Target Limit
                </span>
                <span className="text-xl font-bold text-primary mt-1 block">
                  {formatCurrency(results.limit2027)}
                </span>
                <span className="text-[11px] text-text-muted">
                  +{formatCurrency(results.limit2027 - results.limit2026)} capacity gain
                </span>
              </div>
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
                <span className="text-xs font-semibold text-emerald-800 block">
                  Conforming Rate Edge
                </span>
                <span className="text-xl font-bold text-emerald-700 mt-1 block">
                  {formatCurrency(results.monthlySpreadSavings)}/mo
                </span>
                <span className="text-[11px] text-emerald-800">
                  {formatCurrency(results.fiveYearSpreadSavings)} saved over 5 yrs
                </span>
              </div>
            </div>

            {/* Conforming vs Jumbo Rate Spread Detail */}
            <div className="rounded-xl border border-border p-4 bg-white">
              <h3 className="text-sm font-bold text-text mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Conforming ({conformingRate.toFixed(2)}%) vs. Jumbo ({jumboRate.toFixed(2)}%) Payment Spread
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <span className="text-xs text-text-muted block">Conforming P&amp;I</span>
                  <span className="font-bold text-primary">
                    {formatCurrency(results.conformingMonthlyPI)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Jumbo P&amp;I</span>
                  <span className="font-bold text-text">
                    {formatCurrency(results.jumboMonthlyPI)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">5-Yr Interest Edge</span>
                  <span className="font-bold text-emerald-700">
                    {formatCurrency(results.fiveYearSpreadSavings)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">30-Yr Total Edge</span>
                  <span className="font-bold text-emerald-700">
                    {formatCurrency(results.thirtyYearSpreadSavings)}
                  </span>
                </div>
              </div>
            </div>

            {/* 80-10-10 Piggyback Bridge Sizing */}
            <div className="rounded-xl border border-border p-4 bg-slate-50">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-text flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  80-10-10 Piggyback Bridge Sizing (Avoid Jumbo + PMI)
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                  Blended Rate: {results.blendedRate.toFixed(2)}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                <div className="bg-white p-3 rounded-lg border border-border">
                  <span className="text-[11px] text-text-muted block">
                    1st Mortgage (Conforming Cap)
                  </span>
                  <span className="text-base font-bold text-primary">
                    {formatCurrency(results.firstLienCapped)}
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    @ {conformingRate.toFixed(2)}% (30-yr fixed)
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-border">
                  <span className="text-[11px] text-text-muted block">
                    2nd Lien Bridge (HELOC/HELOAN)
                  </span>
                  <span className="text-base font-bold text-text">
                    {formatCurrency(results.secondLienNeeded)}
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    {results.secondLienNeeded > 0
                      ? `@ ${secondLienRate.toFixed(2)}% (15-yr est.)`
                      : 'Not needed — fits 1st lien'}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-border">
                  <span className="text-[11px] text-text-muted block">
                    Combined Piggyback P&amp;I
                  </span>
                  <span className="text-base font-bold text-text">
                    {formatCurrency(results.piggybackTotalPI)}/mo
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    vs. {formatCurrency(results.jumboMonthlyPI)}/mo Jumbo
                  </span>
                </div>
              </div>

              <p className="text-xs text-text-muted leading-relaxed">
                <strong>Classic 80-10-10 Benchmark on {formatCurrency(results.safePrice)}:</strong>{' '}
                80% 1st Mortgage ({formatCurrency(results.firstLien80Pct)}) + 10% 2nd Lien (
                {formatCurrency(results.classicSecond10Pct)}) + 10% Down (
                {formatCurrency(results.classicDown10Pct)}).{' '}
                {results.classic80FitsConforming
                  ? `Because 80% (${formatCurrency(results.firstLien80Pct)}) fits inside the ${formatCurrency(results.limit2027)} limit, a standard 80-10-10 eliminates both Jumbo underwriting and monthly PMI.`
                  : `At this price, 80% (${formatCurrency(results.firstLien80Pct)}) still exceeds ${formatCurrency(results.limit2027)}, so cap the 1st mortgage at ${formatCurrency(results.limit2027)} and size the 2nd lien at ${formatCurrency(results.secondLienNeeded)}.`}
              </p>
            </div>

            {/* Dynamic VIP Product Conversion Suite */}
            <div className="rounded-xl border-2 border-primary/40 bg-gradient-to-br from-primary/5 via-white to-emerald-50/40 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                  TRID &amp; Rate-Lock Protection
                </span>
                <span className="text-xs font-extrabold text-emerald-700">
                  Spread Savings: {formatCurrency(results.monthlySpreadSavings)}/mo ({formatCurrency(results.fiveYearSpreadSavings)} / 5 yrs)
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-text mb-1">
                  TRID Closing Disclosure Audit &amp; Loan Estimate Defense Kit
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  Lenders frequently pad Section A origination points and misclassify 0% tolerance fees when borrowers transition between Conforming, Jumbo, and Piggyback structures. Lock in statutory TRID protections and verify every dollar on your closing disclosure.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 text-xs text-text">
                <div className="p-2.5 rounded-lg bg-white border border-border">
                  <div className="font-bold text-text mb-0.5">TRID Tolerance Auditor</div>
                  <div className="text-[11px] text-text-muted">Automated .XLSX tracking 0% Section A/B fee spikes and 10% cumulative limits.</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-border">
                  <div className="font-bold text-text mb-0.5">Lender Dispute Notice</div>
                  <div className="text-[11px] text-text-muted">Editable .DOCX formal tolerance cure demand citing 12 CFR § 1026.19(e).</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white border border-border">
                  <div className="font-bold text-text mb-0.5">Piggyback vs Jumbo Guide</div>
                  <div className="text-[11px] text-text-muted">Checklist comparing PMI termination, 2nd lien early payoff, and reserve requirements.</div>
                </div>
              </div>

              <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-lg font-extrabold text-text">$19.00</span>
                  <span className="text-[11px] text-text-muted ml-2">One-time purchase · Instant .ZIP download</span>
                  <p className="text-xs text-text-muted mt-1">
                    Includes 12 CFR § 1026.19(e) Tolerance Cure Demand Letter, Closing Disclosure Fee Spike Audit Ledger (.XLSX) &amp; Discrete Billing Guarantee (Statement descriptor: <strong>DODO*MORTGAGE DOCS</strong>). 100% air-gapped; never transmitted to lenders or remote servers.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <DodoCheckoutButton
                    productId="prod_1cs9UoTkLspTOZPXweMKUX"
                    zipFile="RateFig-TRID-Closing-Disclosure-Audit-Defense-Kit.zip"
                    source="conforming_2027_calc_suite"
                    label="Get TRID Defense Suite ($19) →"
                  />
                  <DodoCheckoutButton
                    productId="prod_2ItCgsXe7hMx7iWnjpoqEn"
                    zipFile="RateFig-Lender-Fee-Tolerance-Violation-Demand-Pack.zip"
                    source="conforming_2027_calc_quick"
                    label="Tolerance Cure Pack ($4.99)"
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-white px-3 py-2 text-xs font-bold text-text hover:bg-slate-50 transition cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-text-muted border-t border-border/50">
                <span>Need free browser audit first?</span>
                <Link
                  href="/templates/trid-closing-disclosure-audit-worksheet/"
                  className="font-medium text-primary hover:underline flex items-center gap-1"
                >
                  Open Free TRID Closing Disclosure Worksheet →
                </Link>
              </div>
            </div>

            {/* Free 1-Page Strategy Sheet Email Capture */}
            <div className="rounded-xl p-4 bg-slate-900 text-white border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="max-w-md">
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 block mb-0.5">
                  Free 1-Page Deliverable
                </span>
                <h4 className="text-sm font-bold text-white mb-0.5">
                  Email My Conforming &amp; Piggyback Strategy Sheet
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed m-0">
                  Receive a formatted 1-page PDF summarizing your {formatCurrency(results.loanAmount)} loan structure,
                  conforming rate savings ({formatCurrency(results.monthlySpreadSavings)}/mo), and lender rate-lock deadlines.
                </p>
              </div>

              <div className="w-full lg:w-80 shrink-0">
                {emailStatus === 'success' ? (
                  <div className="rounded-lg bg-emerald-950/70 border border-emerald-500/40 px-3 py-2 text-xs font-medium text-emerald-200">
                    Your strategy sheet has been sent. Check your inbox in 1-2 minutes.
                  </div>
                ) : (
                  <form onSubmit={handleSummaryEmailSubmit} className="flex gap-2">
                    <input
                      type="text"
                      name="company_fax_id"
                      value={botHoneypot}
                      onChange={(e) => setBotHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      required
                      value={summaryEmail}
                      onChange={(e) => setSummaryEmail(e.target.value)}
                      placeholder="you@example.com"
                      aria-label="Email address for loan limit strategy sheet"
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                    <button
                      type="submit"
                      disabled={emailStatus === 'loading'}
                      className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs font-bold transition whitespace-nowrap cursor-pointer"
                    >
                      {emailStatus === 'loading' ? 'Sending...' : 'Send Free Sheet'}
                    </button>
                  </form>
                )}
                {emailStatus === 'error' && (
                  <p className="text-[11px] text-rose-400 mt-1 mb-0">{emailErr}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1-Page Printable Conforming Limit Strategy Sheet (@media print only) */}
      <div
        id="print-area"
        className="print-section hidden print:block bg-white text-slate-900 p-6 max-w-4xl mx-auto"
      >
        <style>{`
          @media print {
            @page { size: letter portrait; margin: 12mm; }
            #print-area table { display: table !important; width: 100% !important; border-collapse: collapse !important; }
            #print-area thead { display: table-header-group !important; }
            #print-area tbody { display: table-row-group !important; }
            #print-area tr { display: table-row !important; }
            #print-area th, #print-area td { display: table-cell !important; }
            #print-area .print-grid-2 { display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
          }
        `}</style>
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-end">
          <div>
            <h1 className="text-lg font-bold uppercase tracking-wide text-slate-900 m-0">
              2027 Conforming Loan Limit &amp; Piggyback Strategy Sheet
            </h1>
            <p className="text-xs text-slate-600 m-0">
              RateFig Statutory &amp; Underwriting Reference · {UNIT_LABELS[units]} ·{' '}
              {isHighCost ? 'High-Cost Area (150%)' : 'Standard Baseline'}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>Prepared: {new Date().toLocaleDateString('en-US')}</div>
            <div>ratefig.com/tools/2027-conforming-loan-limit-calculator/</div>
          </div>
        </div>

        <div className="print-grid-2 mb-4">
          <div className="border border-slate-300 p-3 rounded">
            <div className="text-xs font-bold uppercase text-slate-700 mb-1">
              Scenario Inputs
            </div>
            <div className="text-xs space-y-1">
              <div>Home Price: <strong>{formatCurrency(results.safePrice)}</strong></div>
              <div>
                Down Payment: <strong>{results.safeDpPct}% ({formatCurrency(results.downPaymentDollars)})</strong>
              </div>
              <div>Requested Loan: <strong>{formatCurrency(results.loanAmount)}</strong></div>
              <div>Target 2027 1-Unit Limit: <strong>{formatCurrency(target2027OneUnit)}</strong></div>
            </div>
          </div>
          <div className="border border-slate-300 p-3 rounded">
            <div className="text-xs font-bold uppercase text-slate-700 mb-1">
              Statutory Classification
            </div>
            <div className="text-xs space-y-1">
              <div>
                2026 Official Limit: <strong>{formatCurrency(results.limit2026)}</strong> (
                {results.isJumbo2026 ? 'JUMBO' : 'CONFORMING'})
              </div>
              <div>
                2027 Projected Limit: <strong>{formatCurrency(results.limit2027)}</strong> (
                {results.isJumbo2027 ? 'JUMBO' : 'CONFORMING'})
              </div>
              <div>
                Conforming vs. Jumbo Spread:{' '}
                <strong>
                  {formatCurrency(results.monthlySpreadSavings)}/mo (
                  {formatCurrency(results.fiveYearSpreadSavings)} / 5 yrs)
                </strong>
              </div>
            </div>
          </div>
        </div>

        <table className="w-full text-xs border border-slate-300 mb-4">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="p-2 text-left font-bold">Financing Structure</th>
              <th className="p-2 text-right font-bold">1st Mortgage</th>
              <th className="p-2 text-right font-bold">2nd Lien (HELOC)</th>
              <th className="p-2 text-right font-bold">Rate / Blended</th>
              <th className="p-2 text-right font-bold">Monthly P&amp;I</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="p-2 font-semibold">Single Conforming Loan (2027 Limit)</td>
              <td className="p-2 text-right">{formatCurrency(results.loanAmount)}</td>
              <td className="p-2 text-right">$0</td>
              <td className="p-2 text-right">{conformingRate.toFixed(2)}%</td>
              <td className="p-2 text-right font-bold">
                {formatCurrency(results.conformingMonthlyPI)}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="p-2 font-semibold">Single Jumbo Loan</td>
              <td className="p-2 text-right">{formatCurrency(results.loanAmount)}</td>
              <td className="p-2 text-right">$0</td>
              <td className="p-2 text-right">{jumboRate.toFixed(2)}%</td>
              <td className="p-2 text-right font-bold">{formatCurrency(results.jumboMonthlyPI)}</td>
            </tr>
            <tr>
              <td className="p-2 font-semibold">Conforming-Capped Piggyback Bridge</td>
              <td className="p-2 text-right">{formatCurrency(results.firstLienCapped)}</td>
              <td className="p-2 text-right">{formatCurrency(results.secondLienNeeded)}</td>
              <td className="p-2 text-right">{results.blendedRate.toFixed(2)}%</td>
              <td className="p-2 text-right font-bold">
                {formatCurrency(results.piggybackTotalPI)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="border border-slate-300 p-3 rounded text-xs space-y-1.5">
          <div className="font-bold uppercase text-slate-800">
            Late-2026 / 2027 Rate-Lock &amp; Underwriting Checklist
          </div>
          <div>
            1. Confirm whether your lender honors anticipatory 2027 conforming limits ($845k–$850k) for late-2026 closings or requires a Jan 1, 2027+ funding date.
          </div>
          <div>
            2. Compare Jumbo reserve requirements (often 6–12 months PITI) against Conforming reserves (0–2 months) or an 80-10-10 piggyback bridge.
          </div>
          <div>
            3. Audit Section A lender fees and 0%/10% TRID tolerances on your Loan Estimate at ratefig.com/templates/trid-closing-disclosure-audit-worksheet/.
          </div>
        </div>
      </div>

      {/* Floating Smart Engagement Bar */}
      <SmartEngagementBar
        productId="prod_2ItCgsXe7hMx7iWnjpoqEn"
        source="conforming_smart_bar"
        label="Export Loan Sheet ($4.99)"
        calcName="Conforming Limit Analysis"
      />
    </div>
  );
}
