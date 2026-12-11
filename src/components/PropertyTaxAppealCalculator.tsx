'use client';

import { useState, useMemo, useEffect, useCallback, useTransition } from 'react';
import {
  STATE_APPEAL_RULES,
  TOP_METRO_COUNTIES,
  getAllAppealRules,
  StatePropertyTaxAppealRule,
  CountyAppraisalProfile,
} from '@/data/property-tax-appeal';

interface Props {
  defaultState?: string;
  hideStateSelector?: boolean;
}

export default function PropertyTaxAppealCalculator({
  defaultState = 'TX',
  hideStateSelector = false,
}: Props) {
  const [selectedState, setSelectedState] = useState(defaultState.toUpperCase());
  const [currentAssessedValue, setCurrentAssessedValue] = useState(420000);
  const [targetMarketValue, setTargetMarketValue] = useState(365000);
  const [customTaxRate, setCustomTaxRate] = useState<number | null>(null);
  const [hasHomestead, setHasHomestead] = useState(true);

  // Interactive Toast & Session Persistence
  const [isPending, startTransition] = useTransition();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Restore state from URL search params or localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const search = new URLSearchParams(window.location.search);
      const hasUrlParams = search.has('st') || search.has('assessed') || search.has('target');

      if (hasUrlParams) {
        const st = (search.get('st') || search.get('state'))?.toUpperCase();
        if (st && STATE_APPEAL_RULES[st]) setSelectedState(st);
        if (search.get('assessed')) setCurrentAssessedValue(Number(search.get('assessed')) || 0);
        if (search.get('target')) setTargetMarketValue(Number(search.get('target')) || 0);
        if (search.get('rate')) setCustomTaxRate(Number(search.get('rate')) || null);
        if (search.get('homestead')) setHasHomestead(search.get('homestead') === '1');
      } else {
        const saved = localStorage.getItem('ratefig_appeal_pref');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.currentAssessedValue) setCurrentAssessedValue(parsed.currentAssessedValue);
          if (parsed.targetMarketValue) setTargetMarketValue(parsed.targetMarketValue);
          if (parsed.hasHomestead !== undefined) setHasHomestead(parsed.hasHomestead);
        }
      }
    } catch {
      // Fallback
    } finally {
      setHasInitialized(true);
    }
  }, []);

  // Persist state to URL and localStorage
  useEffect(() => {
    if (!hasInitialized || typeof window === 'undefined') return;

    try {
      const params = new URLSearchParams();
      if (selectedState !== defaultState.toUpperCase()) params.set('st', selectedState.toLowerCase());
      params.set('assessed', String(currentAssessedValue));
      params.set('target', String(targetMarketValue));
      if (customTaxRate !== null) params.set('rate', String(customTaxRate));
      if (!hasHomestead) params.set('homestead', '0');

      const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
      window.history.replaceState(null, '', newUrl);

      localStorage.setItem(
        'ratefig_appeal_pref',
        JSON.stringify({ currentAssessedValue, targetMarketValue, hasHomestead })
      );
    } catch {
      // Storage unavailable
    }
  }, [hasInitialized, selectedState, defaultState, currentAssessedValue, targetMarketValue, customTaxRate, hasHomestead]);

  const allRules = useMemo(() => getAllAppealRules(), []);
  const rule: StatePropertyTaxAppealRule =
    STATE_APPEAL_RULES[selectedState] || STATE_APPEAL_RULES.TX;

  const metroCounties = useMemo(
    () => TOP_METRO_COUNTIES.filter((c) => c.state === selectedState),
    [selectedState]
  );

  const defaultCountyRate = metroCounties[0]?.effectiveTaxRate ?? 1.65;
  const effectiveTaxRate = customTaxRate ?? defaultCountyRate;

  // Calculation logic
  const valueReduction = Math.max(0, currentAssessedValue - targetMarketValue);
  const reductionPercentage =
    currentAssessedValue > 0
      ? ((valueReduction / currentAssessedValue) * 100).toFixed(1)
      : '0.0';

  const annualTaxSavings = Math.round((valueReduction * effectiveTaxRate) / 100);
  const monthlyEscrowSavings = Math.round(annualTaxSavings / 12);
  const fiveYearCumulativeSavings = annualTaxSavings * 5;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      `=== Property Tax Appeal & ARB Evidence Summary (${rule.stateFull} - 2026) ===`,
      `Jurisdiction: State of ${rule.stateFull} · ${rule.stateTaxAuthority}`,
      `Statutory Appeal Deadline: ${rule.statutoryDeadline}`,
      `Current County Assessed Value: ${formatCurrency(currentAssessedValue)}`,
      `Target Contested Market Value: ${formatCurrency(targetMarketValue)}`,
      `Proposed Assessment Reduction: ${formatCurrency(valueReduction)} (${reductionPercentage}%)`,
      `Effective County Tax Rate: ${effectiveTaxRate.toFixed(2)}%`,
      `Estimated Annual Tax Savings: ${formatCurrency(annualTaxSavings)} / year`,
      `Estimated Monthly Mortgage Escrow Savings: ${formatCurrency(monthlyEscrowSavings)} / month`,
      `5-Year Cumulative Tax Savings: ${formatCurrency(fiveYearCumulativeSavings)}`,
      `ARB Burden of Proof Standard: ${rule.burdenOfProof}`,
      `Interactive Appeal Calculator: ${typeof window !== 'undefined' ? window.location.href : `https://ratefig.com/property-tax-appeal/${rule.slug}/`}`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('✓ Appeal evidence summary copied to clipboard!');
    } catch {
      showToast('Failed to copy to clipboard');
    }
  };

  const handleCopyLink = async () => {
    try {
      if (typeof window !== 'undefined') {
        await navigator.clipboard.writeText(window.location.href);
        showToast('✓ Deep calculation link copied!');
      }
    } catch {
      showToast('Failed to copy link');
    }
  };

  return (
    <div
      className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden my-8 relative"
      data-geo-entity="property-tax-appeal"
      data-state-code={selectedState}
      data-state-name={rule.stateFull}
      data-assessed-value={currentAssessedValue}
      data-target-value={targetMarketValue}
      data-tax-rate={effectiveTaxRate}
      data-statute={rule.statute}
    >
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-semibold shadow-2xl border border-gray-700 flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white p-6 sm:p-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-200 text-xs font-semibold uppercase tracking-wider rounded-full mb-2">
              Property Assessment Reduction Estimator
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white m-0">
              {rule.stateFull} Property Tax Appeal &amp; Protest Calculator
            </h3>
            <p className="text-blue-100/90 text-sm sm:text-base mt-1 mb-0">
              Governing Law: <strong className="text-white">{rule.statute}</strong> · Annual Deadline:{' '}
              <strong className="text-white">{rule.statutoryDeadline}</strong>
            </p>
          </div>
          {!hideStateSelector && (
            <div className="w-full sm:w-auto">
              <label htmlFor="state-select" className="block text-xs font-medium text-blue-200 mb-1">
                Select Your State:
              </label>
              <select
                id="state-select"
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setCustomTaxRate(null);
                }}
                className="w-full sm:w-56 px-3 py-2 bg-white text-gray-900 rounded-lg text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {allRules.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.stateFull} ({s.state})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 sm:p-8 print:hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Valuation Inputs */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h4 className="text-base font-bold text-gray-900 mb-1">1. Property Assessment &amp; Target Valuation</h4>
              <p className="text-xs text-gray-500 mb-4">
                Enter the preliminary appraised value from your county assessment notice and the realistic fair market value supported by comparable sales.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-gray-700">
                      County Appraised / Assessed Value:
                    </label>
                    <span className="text-xs font-bold text-gray-900">{formatCurrency(currentAssessedValue)}</span>
                  </div>
                  <input
                    type="range"
                    min="100000"
                    max="1500000"
                    step="5000"
                    value={currentAssessedValue}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCurrentAssessedValue(val);
                      if (val <= targetMarketValue) setTargetMarketValue(Math.round(val * 0.88));
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    Found on your annual Notice of Appraised Value or county property tax bill.
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Target Just / Market Value (Supported by Comps):
                    </label>
                    <span className="text-xs font-bold text-blue-700">{formatCurrency(targetMarketValue)}</span>
                  </div>
                  <input
                    type="range"
                    min="80000"
                    max={currentAssessedValue}
                    step="5000"
                    value={targetMarketValue}
                    onChange={(e) => setTargetMarketValue(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[11px] text-gray-500 mt-0.5">
                    <span>Proposed reduction: <strong>{formatCurrency(valueReduction)}</strong></span>
                    <span>({reductionPercentage}% decrease)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-base font-bold text-gray-900 mb-1">2. Local Tax Rate &amp; Jurisdiction</h4>
              <p className="text-xs text-gray-500 mb-3">
                Property tax rates are set by combined county, city, ISD, and special hospital/MUD districts.
              </p>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-gray-700">Combined Effective Property Tax Rate:</span>
                    <span className="text-xs font-bold text-gray-900">{effectiveTaxRate.toFixed(2)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.4"
                    max="3.2"
                    step="0.05"
                    value={effectiveTaxRate}
                    onChange={(e) => setCustomTaxRate(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    Typical effective rate in {rule.stateFull}: ~{defaultCountyRate.toFixed(2)}% (varies by school district).
                  </div>
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-lg bg-blue-50/50 border border-blue-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasHomestead}
                    onChange={(e) => setHasHomestead(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-gray-900">
                      Homestead Exemption Active
                    </span>
                    <p className="text-gray-500 text-[11px] m-0">
                      Caps year-over-year assessment increases and shields a statutory portion of home equity from taxation.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Quick Metro Counties Shortcut */}
            {metroCounties.length > 0 && (
              <div className="pt-2">
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  Major {rule.stateFull} Metro Appraisal Districts:
                </span>
                <div className="flex flex-wrap gap-2">
                  {metroCounties.map((c) => (
                    <button
                      key={c.countyName}
                      type="button"
                      onClick={() => {
                        setCustomTaxRate(c.effectiveTaxRate);
                        setCurrentAssessedValue(c.medianHomeValue);
                        setTargetMarketValue(Math.round(c.medianHomeValue * 0.88));
                      }}
                      className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-blue-100 text-gray-800 hover:text-blue-900 rounded-md border border-gray-200 transition-colors"
                    >
                      {c.countyName} ({c.effectiveTaxRate}%)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Estimated Tax Savings & Roadmap */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              {/* Savings Highlight Box */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 text-gray-900">
                <span className="text-xs font-bold text-blue-800 uppercase tracking-wider block mb-1">
                  Estimated Protest Tax Savings
                </span>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl sm:text-5xl font-extrabold text-blue-900">
                    {formatCurrency(annualTaxSavings)}
                  </span>
                  <span className="text-sm font-semibold text-gray-600">/ Year</span>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-blue-200 text-xs">
                  <div>
                    <span className="text-gray-500 block">Monthly Escrow Relief:</span>
                    <strong className="text-base font-bold text-gray-900">
                      {formatCurrency(monthlyEscrowSavings)}/mo
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">5-Year Cumulative Savings:</span>
                    <strong className="text-base font-bold text-emerald-700">
                      {formatCurrency(fiveYearCumulativeSavings)}
                    </strong>
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed mt-3 mb-0">
                  Reducing your assessed valuation by <strong>{formatCurrency(valueReduction)}</strong> lowers your annual tax liability across all local taxing entities (school district, county, city, hospital).
                </p>

                {/* Multi-Action Toolbar: PDF Hearing Packet, Structured Summary, Deep Link */}
                <div className="mt-4 pt-3 border-t border-blue-200 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-blue-50 text-slate-800 rounded-xl text-xs font-semibold border border-blue-200 shadow-sm transition-colors cursor-pointer"
                    title="Copy structured protest evidence summary for appeal file"
                  >
                    <span>📋</span>
                    <span>Copy Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-blue-50 text-slate-800 rounded-xl text-xs font-semibold border border-blue-200 shadow-sm transition-colors cursor-pointer"
                    title="Copy link with current state and assessed values"
                  >
                    <span>🔗</span>
                    <span>Share Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="w-full sm:w-auto flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer"
                  >
                    <span>🖨️</span>
                    <span>Print Dossier (PDF)</span>
                  </button>
                </div>
              </div>

              {/* Benchmarks & Deadlines Grid */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
                  <span className="block text-[11px] text-gray-500 font-medium">Protest Deadline</span>
                  <span className="text-sm font-extrabold text-gray-900 mt-0.5 block">
                    {rule.statutoryDeadline}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">{rule.statute}</span>
                </div>

                <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
                  <span className="block text-[11px] text-gray-500 font-medium">Historical Win Rate</span>
                  <span className="text-sm font-extrabold text-emerald-700 mt-0.5 block">
                    {rule.typicalSuccessRate}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">With comp sales evidence</span>
                </div>
              </div>

              {/* Actionable 3-Step Appeal Roadmap */}
              <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <h6 className="font-bold text-slate-800 m-0 text-sm flex items-center gap-1.5">
                  <span>⚖️</span> Statutory Protest Stages in {rule.stateFull}:
                </h6>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-700 m-0 pl-1">
                  {rule.appealStages.map((stage, i) => (
                    <li key={i} className="leading-snug">
                      <strong className="text-slate-900">{stage}</strong>
                    </li>
                  ))}
                </ol>
                <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                  <strong>Official Form:</strong> {rule.officialFormName}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
              <span>Verified: {rule.lastVerified} · Authority: {rule.stateTaxAuthority}</span>
              <span className="font-semibold text-blue-800">No Upfront Filing Fee in Most Counties</span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* Client-Side Printable Official Dossier (@media print only)           */}
      {/* ==================================================================== */}
      <div id="print-area" className="print-section hidden print:block p-8 bg-white text-gray-900 font-serif leading-normal">
        {/* Official Letterhead Header */}
        <div className="border-b-2 border-gray-900 pb-4 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold uppercase tracking-wider text-gray-900 m-0">
                COUNTY PROPERTY TAX APPEAL EVIDENCE DOSSIER &amp; HEARING PACKET
              </h1>
              <p className="text-xs text-gray-700 mt-1 font-mono">
                JURISDICTION: STATE OF {rule.stateFull.toUpperCase()} · STATUTE: {rule.statute.toUpperCase()}
              </p>
              <p className="text-xs text-gray-600 m-0">
                Target Tax Year: 2026 · Official Protest Instrument: {rule.officialFormName}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 border border-gray-800 text-[10px] font-bold uppercase tracking-wide">
                ARB HEARING EVIDENCE
              </span>
              <p className="text-[10px] text-gray-600 mt-1">
                Filing Deadline: <strong>{rule.statutoryDeadline}</strong>
              </p>
              <p className="text-[10px] text-gray-500 m-0">
                Prepared: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Valuation Over-Assessment Summary */}
        <div className="p-4 border-2 border-blue-900 bg-blue-50/20 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-bold text-xs uppercase tracking-wide text-blue-900">
              EVIDENTIARY VALUATION SUMMARY:
            </span>
            <span className="px-2 py-0.5 bg-blue-900 text-white text-[10px] font-bold uppercase">
              PROPOSED REDUCTION: {formatCurrency(valueReduction)} ({reductionPercentage}%)
            </span>
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-gray-300">
                <td className="py-1.5 font-medium w-1/2">County Preliminary Appraised Value:</td>
                <td className="py-1.5 text-right font-mono font-bold text-rose-700">{formatCurrency(currentAssessedValue)}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="py-1.5 font-medium">Claimant Target Market Value (Supported by Comps):</td>
                <td className="py-1.5 text-right font-mono font-bold text-blue-900">{formatCurrency(targetMarketValue)}</td>
              </tr>
              <tr className="border-b border-gray-300">
                <td className="py-1.5 font-medium">Combined Effective Local Tax Rate:</td>
                <td className="py-1.5 text-right font-mono">{effectiveTaxRate.toFixed(2)}%</td>
              </tr>
              <tr className="font-bold bg-gray-100">
                <td className="py-1.5">Estimated Annual Tax Overcharge Savings:</td>
                <td className="py-1.5 text-right font-mono text-emerald-800 text-sm">{formatCurrency(annualTaxSavings)} / Year</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: Comparable Sales (Comps) Evidence Grid */}
        <div className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 border-b border-gray-400 pb-1 mb-2">
            1. Comparable Market Sales (Comps) Grid &mdash; Valuation Equity Evidence
          </h2>
          <table className="w-full text-xs text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 font-bold text-[10px] uppercase">
                <th className="p-2 border-r border-gray-300">Subject Property / Comps</th>
                <th className="p-2 border-r border-gray-300">Living Area (Sq Ft)</th>
                <th className="p-2 border-r border-gray-300">Sale Date</th>
                <th className="p-2 border-r border-gray-300">Sale / Assessed Price</th>
                <th className="p-2 text-right">Adjusted Price / Sq Ft</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 bg-blue-50/30 font-semibold">
                <td className="p-2 border-r border-gray-300">Subject Property (County Valuation)</td>
                <td className="p-2 border-r border-gray-300">&mdash;</td>
                <td className="p-2 border-r border-gray-300">Lien Date: Jan 1</td>
                <td className="p-2 border-r border-gray-300 text-rose-700">{formatCurrency(currentAssessedValue)}</td>
                <td className="p-2 text-right font-mono">&mdash;</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2 border-r border-gray-300">Comp 1: Same Subdivision / Block</td>
                <td className="p-2 border-r border-gray-300">Similar GLA</td>
                <td className="p-2 border-r border-gray-300">Past 12 Months</td>
                <td className="p-2 border-r border-gray-300">&mdash;</td>
                <td className="p-2 text-right font-mono">&mdash;</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2 border-r border-gray-300">Comp 2: Similar Model / Age</td>
                <td className="p-2 border-r border-gray-300">Similar GLA</td>
                <td className="p-2 border-r border-gray-300">Past 12 Months</td>
                <td className="p-2 border-r border-gray-300">&mdash;</td>
                <td className="p-2 text-right font-mono">&mdash;</td>
              </tr>
              <tr>
                <td className="p-2 border-r border-gray-300">Comp 3: Similar Bed/Bath Count</td>
                <td className="p-2 border-r border-gray-300">Similar GLA</td>
                <td className="p-2 border-r border-gray-300">Past 12 Months</td>
                <td className="p-2 border-r border-gray-300">&mdash;</td>
                <td className="p-2 text-right font-mono">&mdash;</td>
              </tr>
            </tbody>
          </table>
          <p className="text-[10px] text-gray-500 mt-1 italic">
            *Attach county deed records, MLS closing settlement statements, or appraisal district property cards for each comparable sale.
          </p>
        </div>

        {/* Section 3: Itemized Deferred Maintenance / Negative Condition Deductions */}
        <div className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 border-b border-gray-400 pb-1 mb-2">
            2. Itemized Deferred Maintenance &amp; Physical Condition Deductions
          </h2>
          <table className="w-full text-xs text-left border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 font-bold text-[10px] uppercase">
                <th className="p-2 border-r border-gray-300 w-1/3">Defect / Condition Issue</th>
                <th className="p-2 border-r border-gray-300 w-1/2">Evidence Attached</th>
                <th className="p-2 text-right">Estimated Repair Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="p-2 border-r border-gray-300 font-medium">Roof / Plumbing / Foundation</td>
                <td className="p-2 border-r border-gray-300 text-gray-600">Contractor written repair estimate + photos</td>
                <td className="p-2 text-right font-mono">$_______________</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2 border-r border-gray-300 font-medium">HVAC Mechanical End-of-Life</td>
                <td className="p-2 border-r border-gray-300 text-gray-600">HVAC diagnostic inspection report</td>
                <td className="p-2 text-right font-mono">$_______________</td>
              </tr>
              <tr>
                <td className="p-2 border-r border-gray-300 font-medium">Negative Externalities (Traffic / Drainage)</td>
                <td className="p-2 border-r border-gray-300 text-gray-600">Site photos, aerial GIS map, flood zone record</td>
                <td className="p-2 text-right font-mono">$_______________</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 4: 5-Step Hearing Strategy */}
        <div className="mb-6 border border-gray-300 p-3 bg-gray-50 text-xs">
          <h3 className="font-bold text-gray-900 uppercase text-[11px] mb-1">
            3. Appraisal Review Board (ARB) 5-Step Hearing Strategy:
          </h3>
          <ol className="list-decimal pl-4 space-y-1 text-gray-700 text-[11px] m-0">
            <li><strong>Collate 4 Copies:</strong> Hand 1 copy to each of the 3 panel members and 1 copy to the county appraiser.</li>
            <li><strong>Focus on Facts, Not Taxes:</strong> State tax boards have zero control over tax rates; frame arguments strictly on <em>Fair Market Value</em> and <em>Uniform Assessment Equity</em>.</li>
            <li><strong>Stick to the Lien Date:</strong> Only cite market transactions and physical condition occurring on or before the statutory valuation date.</li>
            <li><strong>Present Contractor Estimates:</strong> Unrepaired physical defects must be supported by third-party licensed bids.</li>
            <li><strong>Politely Rebut County Comps:</strong> Point out superior upgrades, square footage variances, or busy road differences in county comps.</li>
          </ol>
        </div>

        {/* Section 5: Appellant Sworn Affirmation & Signature */}
        <div className="pt-4 border-t-2 border-gray-300 grid grid-cols-2 gap-8 text-xs">
          <div>
            <p className="font-bold mb-8">Property Owner / Appellant Signature:</p>
            <div className="border-b border-gray-900 mb-1"></div>
            <p className="text-[10px] text-gray-600 m-0">
              Printed Name / Executed Under Penalty of False Swearing / Date
            </p>
          </div>
          <div>
            <p className="font-bold mb-8">County Property Identification / Account #:</p>
            <div className="border-b border-gray-900 mb-1"></div>
            <p className="text-[10px] text-gray-600 m-0">
              Geographic ID / Parcel Number / Subdivision Lot &amp; Block
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
