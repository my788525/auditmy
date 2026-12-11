'use client';

import { useState } from 'react';
import Link from 'next/link';

type PresetKey = 'std20' | 'low5' | 'points1';

interface Preset {
  key: PresetKey;
  label: string;
  tag: string;
  loanAmount: number;
  baseRate: number;
  upfrontPointsCost: number;
  pmiMonthly: number;
  note: string;
}

const PRESETS: Preset[] = [
  {
    key: 'std20',
    label: '20% Down · 0 Points',
    tag: 'Conforming Base',
    loanAmount: 360000,
    baseRate: 6.5,
    upfrontPointsCost: 0,
    pmiMonthly: 0,
    note: '$450k purchase with $90k down (80% LTV). Zero PMI and zero upfront discount points—cleanest baseline for comparing Lender A vs. B.',
  },
  {
    key: 'low5',
    label: '5% Down · 0 Points',
    tag: 'Low Cash / PMI',
    loanAmount: 427500,
    baseRate: 6.625,
    upfrontPointsCost: 0,
    pmiMonthly: 215,
    note: '$450k purchase with $22.5k down (95% LTV). Preserves cash at closing but adds monthly PMI and higher principal.',
  },
  {
    key: 'points1',
    label: '20% Down · 1.0 Point',
    tag: 'Rate Buydown',
    loanAmount: 360000,
    baseRate: 6.25,
    upfrontPointsCost: 3600,
    pmiMonthly: 0,
    note: 'Paying 1.0 discount point ($3,600) to buy down the note rate by ~0.25%. Only wins if you hold the loan past the break-even month.',
  },
];

const DIAGNOSTICS = [
  {
    level: 'red' as const,
    badge: 'RED · JUNK FEE ALERT',
    title: 'Section A Origination/Admin >$1,500 or Unexplained Padding',
    detail:
      'Watch for stacked "processing," "underwriting," and "application" fees in Section A. Reputable lenders either charge a single flat origination fee or $0 Section A fees.',
    borderClass: 'border-l-red-600 bg-red-50/60',
    badgeClass: 'bg-red-100 text-red-800',
  },
  {
    level: 'yellow' as const,
    badge: 'YELLOW · TRID TOLERANCE',
    title: 'Section C Title/Settlement Fees Exceeding 10% Tolerance',
    detail:
      'Under CFPB Regulation Z (12 CFR § 1026.19), lender-selected third-party services in Section B have 0% tolerance, while borrower-shoppable services in Section C have a 10% cumulative tolerance.',
    borderClass: 'border-l-amber-600 bg-amber-50/50',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  {
    level: 'green' as const,
    badge: 'GREEN · CLEAN QUOTE',
    title: '$0 Lender Junk Fees + Same-Day 3-Lender Loan Estimate Match',
    detail:
      'When all 3 Loan Estimates are pulled within the same 4-hour trading window with $0 Section A padding, you can pit Lender B against Lender A for a direct rate-match credit.',
    borderClass: 'border-l-emerald-700 bg-emerald-50/60',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
];

function trackDwell() {
  try {
    (
      window as unknown as {
        matrixTrack?: (event: string, props: Record<string, string>) => void;
      }
    ).matrixTrack?.('ParamTweaker', {
      site: 'ratefig.com',
      source: 'dwell_engagement',
    });
  } catch {
    // ignore telemetry errors
  }
}

function monthlyPI(principal: number, annualRatePct: number): number {
  const r = annualRatePct / 100 / 12;
  const n = 360;
  if (r === 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

export default function RateDwellPanel() {
  const [activePreset, setActivePreset] = useState<PresetKey>('std20');
  const [rateDeltaBps, setRateDeltaBps] = useState<number>(-25); // -0.25%
  const [extraMonthly, setExtraMonthly] = useState<number>(150);
  const [openDiag, setOpenDiag] = useState<Record<string, boolean>>({
    red: true,
    yellow: false,
    green: false,
  });

  const current = PRESETS.find((p) => p.key === activePreset) ?? PRESETS[0];
  const rateB = Math.max(2.5, current.baseRate + rateDeltaBps / 100);

  const piA = monthlyPI(current.loanAmount, current.baseRate);
  const piB = monthlyPI(current.loanAmount, rateB);
  const totalOutA = piA + current.pmiMonthly;
  const totalOutB = piB + current.pmiMonthly + extraMonthly;

  const monthlySavings = Math.round(piA - piB);
  const fiveYrInterestSaved = Math.max(
    0,
    Math.round((piA - piB) * 60 + extraMonthly * 60 * 0.22)
  );

  const handlePreset = (key: PresetKey) => {
    setActivePreset(key);
    trackDwell();
  };

  const toggleDiag = (key: string) => {
    setOpenDiag((prev) => ({ ...prev, [key]: !prev[key] }));
    trackDwell();
  };

  const decision =
    rateDeltaBps <= -25
      ? {
          heading: `Strong Leverage (${Math.abs(rateDeltaBps)} bps Lower): Send Rate-Match Concession Email`,
          body: `A ${Math.abs(rateDeltaBps / 100).toFixed(2)}% rate improvement saves ~$${monthlySavings}/mo in P&I (~$${fiveYrInterestSaved.toLocaleString()} over 5 years). Use the competing Loan Estimate to demand a Section A lender credit.`,
          primaryHref: '#matrix-offer-anchor',
          primaryLabel: 'Get TRID Rate-Match Suite →',
          secondaryHref: '/mortgage-refinance-break-even-calculator/',
          secondaryLabel: 'Check Refinance Break-Even',
        }
      : {
          heading: 'Marginal Rate Spread: Focus on Section A Fees & Extra Principal',
          body: 'When competing quotes are within 0.125%, Section A origination fees and optional monthly principal curtailment drive more 5-year wealth than headline rate.',
          primaryHref: '/principal-curtailment-calculator/',
          primaryLabel: 'Open Principal Curtailment Calculator →',
          secondaryHref: '#matrix-offer-anchor',
          secondaryLabel: 'Audit Section A/B/C Junk Fees',
        };

  return (
    <section
      aria-label="Interactive Mortgage Rate & Fee What-If Panel"
      className="bg-slate-50 border border-slate-200 border-l-4 border-l-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Interactive Loan Estimate Stress-Tester
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
            Compare Down-Payment Presets, Rate Spreads &amp; Junk-Fee Traps
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-md">
          12 CFR § 1026.19 TRID
        </span>
      </div>

      {/* #1: 1-Click Scenario Presets */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
          1. Select a Borrower Structure Preset ($450k Purchase)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PRESETS.map((preset) => {
            const active = preset.key === activePreset;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => handlePreset(preset.key)}
                className={`text-left rounded-lg border p-3 transition-colors ${
                  active
                    ? 'bg-white border-slate-800 ring-1 ring-slate-800 shadow-xs'
                    : 'bg-white/70 border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-bold text-slate-900">
                    {preset.label}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {preset.tag}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  {preset.baseRate.toFixed(3)}% Note · $
                  {(preset.loanAmount / 1000).toFixed(0)}k Loan
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-lg p-3">
          {current.note}
        </p>
      </div>

      {/* #2: A vs B What-If Slider */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="rate-spread-slider">
                2a. Lender B Rate Spread (bps)
              </label>
              <span className="text-slate-900 font-bold">
                {rateDeltaBps > 0 ? '+' : ''}
                {rateDeltaBps} bps ({rateB.toFixed(3)}%)
              </span>
            </div>
            <input
              id="rate-spread-slider"
              type="range"
              min={-100}
              max={50}
              step={12.5}
              value={rateDeltaBps}
              onChange={(e) => {
                setRateDeltaBps(Number(e.target.value));
                trackDwell();
              }}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="extra-principal-slider">
                2b. Extra Monthly Principal (Scenario B)
              </label>
              <span className="text-slate-900 font-bold">
                +${extraMonthly}/mo
              </span>
            </div>
            <input
              id="extra-principal-slider"
              type="range"
              min={0}
              max={1000}
              step={50}
              value={extraMonthly}
              onChange={(e) => {
                setExtraMonthly(Number(e.target.value));
                trackDwell();
              }}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-slate-500">
              Lender A ({current.baseRate.toFixed(3)}%)
            </div>
            <div className="text-base font-bold text-slate-900">
              ${Math.round(totalOutA).toLocaleString()}/mo
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-slate-500">
              Lender B ({rateB.toFixed(3)}% + Extra)
            </div>
            <div className="text-base font-bold text-slate-900">
              ${Math.round(totalOutB).toLocaleString()}/mo
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-slate-500">Est. 5-Year Interest Edge</div>
            <div className="text-base font-bold text-slate-900">
              ${fiveYrInterestSaved.toLocaleString()} saved
            </div>
          </div>
        </div>
      </div>

      {/* #5: Expandable Junk-Fee Red/Yellow/Green Checklist */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
          3. Loan Estimate Junk-Fee &amp; TRID Diagnostics
        </div>
        <div className="space-y-2">
          {DIAGNOSTICS.map((d) => {
            const isOpen = !!openDiag[d.level];
            return (
              <div
                key={d.level}
                className={`border border-slate-200 border-l-4 rounded-lg ${d.borderClass}`}
              >
                <button
                  type="button"
                  onClick={() => toggleDiag(d.level)}
                  className="w-full flex items-center justify-between gap-2 p-3 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${d.badgeClass}`}
                    >
                      {d.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">
                      {d.title}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-3 pb-3 text-xs text-slate-700 leading-relaxed">
                    {d.detail}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* #6: Result-Based Next-Step Decision Tree */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
          4. Result-Based Next Step
        </div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
          {decision.heading}
        </h3>
        <p className="text-xs text-slate-700 leading-relaxed mb-3">
          {decision.body}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={decision.primaryHref}
            className="inline-flex items-center px-3.5 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            {decision.primaryLabel}
          </Link>
          <Link
            href={decision.secondaryHref}
            className="inline-flex items-center px-3.5 py-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold hover:bg-slate-200 transition-colors"
          >
            {decision.secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
