'use client';

import { useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';

type BuydownPlan = '2-1' | '3-2-1' | '1-0';
type FundingSource = 'seller' | 'buyer';

function calcMonthlyPI(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const n = years * 12;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

function calcRemainingBalance(
  principal: number,
  annualRatePct: number,
  years: number,
  monthsElapsed: number
): number {
  if (principal <= 0 || years <= 0) return 0;
  const n = years * 12;
  const m = Math.min(Math.max(0, monthsElapsed), n);
  if (m === n) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal * (1 - m / n);
  const pmt = calcMonthlyPI(principal, annualRatePct, years);
  return Math.max(
    0,
    principal * Math.pow(1 + r, m) - pmt * ((Math.pow(1 + r, m) - 1) / r)
  );
}

function fmt(n: number, decimals = 0): string {
  if (!isFinite(n)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function BuydownVsPointsCalculator() {
  const [homePrice, setHomePrice] = useState(450000);
  const [downPct, setDownPct] = useState(20);
  const [noteRate, setNoteRate] = useState(6.69);
  const [loanTerm, setLoanTerm] = useState(30);
  const [plan, setPlan] = useState<BuydownPlan>('2-1');
  const [funding, setFunding] = useState<FundingSource>('seller');
  const [rateDropPerPoint, setRateDropPerPoint] = useState(0.25);
  const [horizonYears, setHorizonYears] = useState(5);
  const [discountRate, setDiscountRate] = useState(4.5);

  const calc = useMemo(() => {
    const safePrice = Math.max(0, homePrice);
    const safeDownPct = Math.min(95, Math.max(0, downPct));
    const downPayment = safePrice * (safeDownPct / 100);
    const loan = Math.max(0, safePrice - downPayment);
    const safeNoteRate = Math.max(0, noteRate);
    const safeHorizon = Math.min(loanTerm, Math.max(1, horizonYears));
    const horizonMonths = safeHorizon * 12;
    const monthlyDisc = Math.max(0, discountRate) / 100 / 12;

    const discountFactor = (m: number) =>
      monthlyDisc === 0 ? 1 : 1 / Math.pow(1 + monthlyDisc, m);

    const basePI = calcMonthlyPI(loan, safeNoteRate, loanTerm);
    const baseEndBalance = calcRemainingBalance(loan, safeNoteRate, loanTerm, horizonMonths);

    // 1. Temporary Buydown steps
    const steps: number[] =
      plan === '3-2-1' ? [3, 2, 1] : plan === '2-1' ? [2, 1] : [1];

    const yearlySchedule = [1, 2, 3, 4].map((yr) => {
      const drop = steps[yr - 1] ?? 0;
      const effRate = Math.max(0, safeNoteRate - drop);
      const pmt = calcMonthlyPI(loan, effRate, loanTerm);
      return {
        yearLabel: yr <= steps.length ? `Year ${yr} (-${drop}%)` : `Years ${steps.length + 1}–${loanTerm} (Note)`,
        effRate,
        pmt,
        monthlySavings: Math.max(0, basePI - pmt),
      };
    });

    const buydownCost = steps.reduce((sum, drop) => {
      const effRate = Math.max(0, safeNoteRate - drop);
      const pmt = calcMonthlyPI(loan, effRate, loanTerm);
      return sum + Math.max(0, basePI - pmt) * 12;
    }, 0);

    // Equal-dollar budget across all 3 strategies
    const budget = buydownCost;

    // NPV of Temporary Buydown
    let bdPvSavings = 0;
    let bdSubsidyUsedAtHorizon = 0;
    for (let m = 1; m <= horizonMonths; m++) {
      const yrIdx = Math.floor((m - 1) / 12);
      const drop = steps[yrIdx] ?? 0;
      const effRate = Math.max(0, safeNoteRate - drop);
      const pmt = calcMonthlyPI(loan, effRate, loanTerm);
      const save = Math.max(0, basePI - pmt);
      bdSubsidyUsedAtHorizon += save;
      bdPvSavings += save * discountFactor(m);
    }
    const unusedBuydownRefund = Math.max(0, buydownCost - bdSubsidyUsedAtHorizon);
    const bdUpfrontCost = funding === 'buyer' ? budget : 0;
    const bdNpv =
      bdPvSavings +
      unusedBuydownRefund * discountFactor(horizonMonths) -
      bdUpfrontCost;

    // 2. Permanent Discount Points using exact same budget
    const pointsBought = loan > 0 ? budget / (loan * 0.01) : 0;
    const permRate = Math.max(0.25, safeNoteRate - pointsBought * Math.max(0, rateDropPerPoint));
    const permPI = calcMonthlyPI(loan, permRate, loanTerm);
    const permMonthlySavings = Math.max(0, basePI - permPI);
    const permEndBalance = calcRemainingBalance(loan, permRate, loanTerm, horizonMonths);
    const permBalanceAdvantage = Math.max(0, baseEndBalance - permEndBalance);

    let permPvSavings = 0;
    for (let m = 1; m <= horizonMonths; m++) {
      permPvSavings += permMonthlySavings * discountFactor(m);
    }
    const permUpfrontCost = funding === 'buyer' ? budget : 0;
    const permNpv =
      permPvSavings +
      permBalanceAdvantage * discountFactor(horizonMonths) -
      permUpfrontCost;

    // Break-even month for Permanent Points vs Baseline (cash-flow payback)
    const pointsBreakEvenMonths =
      permMonthlySavings > 0 ? Math.ceil(budget / permMonthlySavings) : Infinity;

    // 3. Price Cut (or extra principal reduction) by exact same budget
    const cutLoan = Math.max(0, loan - budget);
    const cutPI = calcMonthlyPI(cutLoan, safeNoteRate, loanTerm);
    const cutMonthlySavings = Math.max(0, basePI - cutPI);
    const cutEndBalance = calcRemainingBalance(cutLoan, safeNoteRate, loanTerm, horizonMonths);
    const cutBalanceAdvantage = Math.max(0, baseEndBalance - cutEndBalance);

    let cutPvSavings = 0;
    for (let m = 1; m <= horizonMonths; m++) {
      cutPvSavings += cutMonthlySavings * discountFactor(m);
    }
    const cutUpfrontCost = funding === 'buyer' ? budget : 0;
    const cutNpv =
      cutPvSavings +
      cutBalanceAdvantage * discountFactor(horizonMonths) -
      cutUpfrontCost;

    // Rank strategies by Net Present Value (NPV)
    const options = [
      {
        key: 'buydown',
        name: `${plan} Temporary Buydown`,
        npv: bdNpv,
        year1Pmt: yearlySchedule[0].pmt,
        steadyPmt: basePI,
        refundOrEquity: unusedBuydownRefund,
        subtitle:
          unusedBuydownRefund > 0
            ? `Includes ${fmt(unusedBuydownRefund)} unused escrow refund at Year ${safeHorizon}`
            : 'Full buydown subsidy utilized; reverts to note rate',
      },
      {
        key: 'points',
        name: `Permanent Points (${pointsBought.toFixed(2)} pts → ${permRate.toFixed(3)}%)`,
        npv: permNpv,
        year1Pmt: permPI,
        steadyPmt: permPI,
        refundOrEquity: permBalanceAdvantage,
        subtitle: `Saves ${fmt(permMonthlySavings)}/mo for life; ${
          isFinite(pointsBreakEvenMonths)
            ? `${pointsBreakEvenMonths}-mo cash payback`
            : 'no payback'
        }`,
      },
      {
        key: 'cut',
        name: `Price Cut / Principal Reduction (-${fmt(budget)})`,
        npv: cutNpv,
        year1Pmt: cutPI,
        steadyPmt: cutPI,
        refundOrEquity: cutBalanceAdvantage,
        subtitle: `Lowers starting loan to ${fmt(cutLoan)}; ${fmt(cutBalanceAdvantage)} lower payoff at Year ${safeHorizon}`,
      },
    ].sort((a, b) => b.npv - a.npv);

    return {
      loan,
      downPayment,
      basePI,
      budget,
      yearlySchedule,
      unusedBuydownRefund,
      pointsBought,
      permRate,
      permPI,
      permMonthlySavings,
      permBalanceAdvantage,
      pointsBreakEvenMonths,
      cutLoan,
      cutPI,
      cutMonthlySavings,
      cutBalanceAdvantage,
      bdNpv,
      permNpv,
      cutNpv,
      options,
      winner: options[0],
      safeHorizon,
    };
  }, [
    homePrice,
    downPct,
    noteRate,
    loanTerm,
    plan,
    funding,
    rateDropPerPoint,
    horizonYears,
    discountRate,
  ]);

  const inputCls =
    'w-full pl-9 pr-3 py-2.5 text-base border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['2-1', '3-2-1', '1-0'] as BuydownPlan[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlan(p)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                plan === p
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-text border-border hover:border-primary'
              }`}
            >
              {p} Buydown
            </button>
          ))}
        </div>
        <PrintButton label="Print NPV Comparison" />
      </div>

      <div className="print-section grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Inputs */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border space-y-4">
            <h2 className="text-lg font-semibold text-text">Loan &amp; Concession Inputs</h2>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Home Purchase Price</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={homePrice}
                  onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value) || 0))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Down Payment</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    step={1}
                    value={downPct}
                    onChange={(e) => setDownPct(Math.max(0, Number(e.target.value) || 0))}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Base Note Rate</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={noteRate}
                    onChange={(e) => setNoteRate(Math.max(0, Number(e.target.value) || 0))}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Loan Term</label>
                <select
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-base border border-border rounded-lg bg-white"
                >
                  <option value={30}>30 Years</option>
                  <option value={15}>15 Years</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Rate Drop / Point</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
                  <input
                    type="number"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={rateDropPerPoint}
                    onChange={(e) => setRateDropPerPoint(Math.max(0.05, Number(e.target.value) || 0.25))}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">
                Holding / Refinance Horizon: <strong>{calc.safeHorizon} Years</strong>
              </label>
              <input
                type="range"
                min={1}
                max={30}
                value={horizonYears}
                onChange={(e) => setHorizonYears(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-text-muted">
                <span>1 yr (quick refi)</span>
                <span>5–7 yrs</span>
                <span>30 yrs</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">NPV Discount Rate (Cash Yield)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">%</span>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.25}
                  value={discountRate}
                  onChange={(e) => setDiscountRate(Math.max(0, Number(e.target.value) || 0))}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-1.5">Who Funds the Cost?</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFunding('seller')}
                  className={`p-2.5 rounded-lg border font-semibold ${
                    funding === 'seller'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-background border-border text-text-muted'
                  }`}
                >
                  Seller Concession ($0 Cash)
                </button>
                <button
                  type="button"
                  onClick={() => setFunding('buyer')}
                  className={`p-2.5 rounded-lg border font-semibold ${
                    funding === 'buyer'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-background border-border text-text-muted'
                  }`}
                >
                  Buyer Paid Upfront
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Results */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-text">
                  Equal-Budget Comparison ({fmt(calc.budget)} Concession)
                </h2>
                <p className="text-xs text-text-muted">
                  Loan Amount: {fmt(calc.loan)} &middot; Baseline P&amp;I at {noteRate.toFixed(2)}%: {fmt(calc.basePI)}/mo
                </p>
              </div>
              <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
                {calc.safeHorizon}-Year NPV Winner: {calc.winner.name.split(' (')[0]}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {calc.options.map((opt, idx) => (
                <div
                  key={opt.key}
                  className={`rounded-xl p-4 border ${
                    idx === 0
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border bg-background/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      #{idx + 1} Rank
                    </span>
                    {idx === 0 && (
                      <span className="text-[11px] font-bold bg-primary text-white px-2 py-0.5 rounded-full">
                        Best NPV
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm text-text mb-2">{opt.name}</div>
                  <div className="text-2xl font-extrabold text-primary mb-1">
                    {fmt(opt.npv)}
                  </div>
                  <div className="text-xs text-text-muted mb-2">
                    {calc.safeHorizon}-Yr Net Present Value Advantage
                  </div>
                  <div className="border-t border-border pt-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-text-muted">Year 1 P&amp;I:</span>
                      <span className="font-semibold text-text">{fmt(opt.year1Pmt)}/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">Post-Buydown P&amp;I:</span>
                      <span className="font-semibold text-text">{fmt(opt.steadyPmt)}/mo</span>
                    </div>
                    <p className="text-[11px] text-text-muted pt-1">{opt.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Buydown Year-by-Year Schedule */}
            <h3 className="font-semibold text-text mb-3">
              {plan} Temporary Buydown Payment Schedule vs. Baseline ({fmt(calc.basePI)}/mo)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-background text-left">
                    <th className="px-4 py-2.5 border-b text-text-muted">Period</th>
                    <th className="px-4 py-2.5 border-b text-text-muted text-right">Effective Rate</th>
                    <th className="px-4 py-2.5 border-b text-text-muted text-right">Monthly P&amp;I</th>
                    <th className="px-4 py-2.5 border-b text-text-muted text-right">Monthly Relief</th>
                    <th className="px-4 py-2.5 border-b text-text-muted text-right">Annual Subsidy</th>
                  </tr>
                </thead>
                <tbody>
                  {calc.yearlySchedule.map((row) => (
                    <tr key={row.yearLabel} className="hover:bg-background/50">
                      <td className="px-4 py-2.5 border-b font-medium text-text">{row.yearLabel}</td>
                      <td className="px-4 py-2.5 border-b text-right">{row.effRate.toFixed(2)}%</td>
                      <td className="px-4 py-2.5 border-b text-right font-semibold text-primary">
                        {fmt(row.pmt)}
                      </td>
                      <td className="px-4 py-2.5 border-b text-right text-success font-medium">
                        {row.monthlySavings > 0 ? `-${fmt(row.monthlySavings)}/mo` : '$0'}
                      </td>
                      <td className="px-4 py-2.5 border-b text-right text-text-muted">
                        {fmt(row.monthlySavings * 12)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Early Refi Insight */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
            <h3 className="text-base font-semibold text-text mb-2">
              Strategic Refinance &amp; Equity Takeaways
            </h3>
            <ul className="text-sm text-text-muted space-y-2 list-disc pl-5">
              <li>
                <strong>Temporary Buydown Escrow Protection:</strong> If you refinance or sell before the buydown ends, the remaining escrow subsidy (<strong>{fmt(calc.unusedBuydownRefund)}</strong> at Year {calc.safeHorizon}) is credited toward your loan payoff—unlike discount points, which are 100% sunk at closing.
              </li>
              <li>
                <strong>Permanent Points Break-Even:</strong> Buying <strong>{calc.pointsBought.toFixed(2)} points</strong> lowers your permanent rate to <strong>{calc.permRate.toFixed(3)}%</strong> and saves <strong>{fmt(calc.permMonthlySavings)}/month</strong>, requiring{' '}
                <strong>{isFinite(calc.pointsBreakEvenMonths) ? `${calc.pointsBreakEvenMonths} months` : 'N/A'}</strong> just to recoup the {fmt(calc.budget)} cost in cash flow.
              </li>
              <li>
                <strong>Price Cut / Principal Curtailment Advantage:</strong> Reducing the loan amount by {fmt(calc.budget)} lowers your balance immediately and leaves <strong>{fmt(calc.cutBalanceAdvantage)}</strong> less debt at Year {calc.safeHorizon}—making a price cut tough to beat if rates drop and you refinance soon.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
