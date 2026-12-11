'use client';

import { useMemo, useState, useEffect, useRef } from 'react';
import { PrintButton } from '../PrintButton';

function fmt(value: number, decimals = 0): string {
  if (!isFinite(value) || isNaN(value)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function PrincipalCurtailmentFull() {
  const [balance, setBalance] = useState(380000);
  const [originalValue, setOriginalValue] = useState(475000);
  const [rate, setRate] = useState(6.75);
  const [remainingYears, setRemainingYears] = useState(27);
  const [monthlyExtra, setMonthlyExtra] = useState(250);
  const [annualExtra, setAnnualExtra] = useState(0);
  const [lumpSum, setLumpSum] = useState(5000);
  const [servicerName, setServicerName] = useState('Pennymac / Mr. Cooper / Servicer');
  const [loanNumber, setLoanNumber] = useState('XXXXXXXXXX');
  const [borrowerName, setBorrowerName] = useState('Homeowner Name');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Restore from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ratefig_curtailment_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.balance) setBalance(parsed.balance);
        if (parsed.originalValue) setOriginalValue(parsed.originalValue);
        if (parsed.rate) setRate(parsed.rate);
        if (parsed.remainingYears) setRemainingYears(parsed.remainingYears);
        if (parsed.monthlyExtra !== undefined) setMonthlyExtra(parsed.monthlyExtra);
        if (parsed.annualExtra !== undefined) setAnnualExtra(parsed.annualExtra);
        if (parsed.lumpSum !== undefined) setLumpSum(parsed.lumpSum);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        'ratefig_curtailment_state',
        JSON.stringify({
          balance,
          originalValue,
          rate,
          remainingYears,
          monthlyExtra,
          annualExtra,
          lumpSum,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [balance, originalValue, rate, remainingYears, monthlyExtra, annualExtra, lumpSum]);

  const calc = useMemo(() => {
    const totalMonths = Math.max(1, remainingYears * 12);
    const r = Math.max(0, rate) / 100 / 12;

    if (balance <= 0) {
      return {
        standardPayment: 0,
        totalBaselineInterest: 0,
        totalCurtailmentInterest: 0,
        interestSaved: 0,
        monthsSaved: 0,
        yearsSaved: 0,
        baselineMonthsTo80Ltv: 0,
        curtailmentMonthsTo80Ltv: 0,
        ltv80MonthsGained: 0,
        baselineCurve: [] as number[],
        curtailmentCurve: [] as number[],
        target80Balance: originalValue * 0.8,
      };
    }

    // Standard monthly payment (P&I)
    const pmt =
      r === 0
        ? balance / totalMonths
        : (balance * (r * Math.pow(1 + r, totalMonths))) / (Math.pow(1 + r, totalMonths) - 1);

    // 1. Baseline amortization schedule
    let curBalBase = balance;
    let baseInterest = 0;
    const baselineCurve: number[] = [curBalBase];
    let base80Month = -1;
    const target80 = originalValue * 0.8;

    for (let m = 1; m <= totalMonths; m++) {
      const interestM = curBalBase * r;
      const principalM = Math.min(curBalBase, pmt - interestM);
      baseInterest += interestM;
      curBalBase -= principalM;
      if (curBalBase <= target80 && base80Month === -1) {
        base80Month = m;
      }
      baselineCurve.push(Math.max(0, curBalBase));
      if (curBalBase <= 0.01) break;
    }

    // 2. Accelerated Curtailment schedule
    let curBalCurt = Math.max(0, balance - lumpSum);
    let curtInterest = 0;
    const curtailmentCurve: number[] = [curBalCurt];
    let curt80Month = curBalCurt <= target80 ? 0 : -1;
    let payoffMonthCurt = totalMonths;

    for (let m = 1; m <= totalMonths; m++) {
      if (curBalCurt <= 0.01) {
        curtailmentCurve.push(0);
        continue;
      }
      const interestM = curBalCurt * r;
      let principalM = Math.min(curBalCurt, pmt - interestM);
      
      // Add monthly extra curtailment
      principalM += monthlyExtra;

      // Add annual extra lump sum (at every 12th month)
      if (m % 12 === 0) {
        principalM += annualExtra;
      }

      curtInterest += interestM;
      curBalCurt = Math.max(0, curBalCurt - principalM);

      if (curBalCurt <= target80 && curt80Month === -1) {
        curt80Month = m;
      }

      curtailmentCurve.push(curBalCurt);

      if (curBalCurt <= 0.01 && payoffMonthCurt === totalMonths) {
        payoffMonthCurt = m;
      }
    }

    const monthsSaved = Math.max(0, totalMonths - payoffMonthCurt);
    const yearsSaved = Number((monthsSaved / 12).toFixed(1));
    const interestSaved = Math.max(0, baseInterest - curtInterest);
    const ltv80Gained =
      base80Month > 0 && curt80Month >= 0 ? Math.max(0, base80Month - curt80Month) : 0;

    return {
      standardPayment: pmt,
      totalBaselineInterest: baseInterest,
      totalCurtailmentInterest: curtInterest,
      interestSaved,
      monthsSaved,
      yearsSaved,
      baselineMonthsTo80Ltv: base80Month > 0 ? base80Month : 0,
      curtailmentMonthsTo80Ltv: curt80Month >= 0 ? curt80Month : 0,
      ltv80MonthsGained: ltv80Gained,
      baselineCurve,
      curtailmentCurve,
      target80Balance: target80,
    };
  }, [balance, originalValue, rate, remainingYears, monthlyExtra, annualExtra, lumpSum]);

  // Render client-side Canvas chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Padding
    const pTop = 20;
    const pBottom = 30;
    const pLeft = 60;
    const pRight = 20;
    const plotW = width - pLeft - pRight;
    const plotH = height - pTop - pBottom;

    const maxBal = Math.max(balance, 1000);
    const maxMonths = Math.max(calc.baselineCurve.length, calc.curtailmentCurve.length, 12);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pTop + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pLeft, y);
      ctx.lineTo(width - pRight, y);
      ctx.stroke();

      const val = maxBal * (1 - i / 4);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`$${Math.round(val / 1000)}k`, pLeft - 8, y + 3);
    }

    // 80% LTV Line (Dotted Gold)
    if (calc.target80Balance > 0 && calc.target80Balance < maxBal) {
      const y80 = pTop + plotH * (1 - calc.target80Balance / maxBal);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pLeft, y80);
      ctx.lineTo(width - pRight, y80);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b45309';
      ctx.textAlign = 'right';
      ctx.fillText('80% LTV Threshold', width - pRight - 4, y80 - 4);
    }

    // Baseline Curve (Gray/Slate)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    calc.baselineCurve.forEach((val, idx) => {
      const x = pLeft + (idx / (maxMonths - 1)) * plotW;
      const y = pTop + plotH * (1 - Math.min(val, maxBal) / maxBal);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Accelerated Curtailment Curve (Emerald Green)
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3;
    ctx.beginPath();
    calc.curtailmentCurve.forEach((val, idx) => {
      const x = pLeft + (idx / (maxMonths - 1)) * plotW;
      const y = pTop + plotH * (1 - Math.min(val, maxBal) / maxBal);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Legend
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pLeft + 10, pTop + 10, 14, 4);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Baseline Amortization', pLeft + 30, pTop + 15);

    ctx.fillStyle = '#059669';
    ctx.fillRect(pLeft + 160, pTop + 10, 14, 4);
    ctx.fillStyle = '#065f46';
    ctx.fillText('With Curtailment (Accelerated)', pLeft + 180, pTop + 15);
  }, [calc, balance]);

  const inputCls =
    'w-full pl-8 pr-3 py-2.5 text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-600 transition-all font-medium text-slate-800 bg-white';

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Draft Auto-Saved to Browser LocalStorage</span>
        </div>
        <PrintButton />
      </div>

      <div className="print-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Current Loan Parameters
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Unpaid Principal Balance
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      value={balance}
                      onChange={(e) => setBalance(Number(e.target.value))}
                      className={inputCls}
                      step={5000}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                    Original Property Appraisal Value
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      value={originalValue}
                      onChange={(e) => setOriginalValue(Number(e.target.value))}
                      className={inputCls}
                      step={5000}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Required for Homeowners Protection Act statutory 80% / 78% LTV PMI removal.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                      Interest Rate (%)
                    </label>
                    <input
                      type="number"
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-600 transition-all font-medium text-slate-800"
                      step={0.125}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                      Remaining Years
                    </label>
                    <input
                      type="number"
                      value={remainingYears}
                      onChange={(e) => setRemainingYears(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-600 transition-all font-medium text-slate-800"
                      step={1}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Curtailment Strategies */}
            <div className="bg-emerald-50/50 rounded-xl shadow-sm p-6 border border-emerald-200">
              <h2 className="text-lg font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-200 flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Principal Curtailment Strategy
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-900 mb-1">
                    Monthly Extra Principal Curtailment
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-emerald-600 font-bold">$</span>
                    <input
                      type="number"
                      value={monthlyExtra}
                      onChange={(e) => setMonthlyExtra(Number(e.target.value))}
                      className="w-full pl-8 pr-3 py-2.5 text-base border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-600 transition-all font-medium text-slate-800 bg-white"
                      step={50}
                    />
                  </div>
                  <span className="text-[11px] text-emerald-700 mt-1 block">
                    Added to each regular monthly P&I statement.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-900 mb-1">
                    One-Time Lump Sum Curtailment (Immediate)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-emerald-600 font-bold">$</span>
                    <input
                      type="number"
                      value={lumpSum}
                      onChange={(e) => setLumpSum(Number(e.target.value))}
                      className="w-full pl-8 pr-3 py-2.5 text-base border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-600 transition-all font-medium text-slate-800 bg-white"
                      step={1000}
                    />
                  </div>
                  <span className="text-[11px] text-emerald-700 mt-1 block">
                    Bonus, inheritance, or tax refund applied right away.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-900 mb-1">
                    Annual Extra Curtailment (Every 12 Months)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-emerald-600 font-bold">$</span>
                    <input
                      type="number"
                      value={annualExtra}
                      onChange={(e) => setAnnualExtra(Number(e.target.value))}
                      className="w-full pl-8 pr-3 py-2.5 text-base border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-600 transition-all font-medium text-slate-800 bg-white"
                      step={500}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results & Visualizer Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* KPI Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-xl p-5 text-white shadow-md">
                <span className="text-xs uppercase tracking-wider text-emerald-100 font-semibold block">
                  Total Interest Saved
                </span>
                <span className="text-3xl font-extrabold mt-1 block">
                  {fmt(calc.interestSaved)}
                </span>
                <span className="text-xs text-emerald-100 mt-1 block">
                  Pure interest prevented over loan life
                </span>
              </div>

              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 text-white shadow-md">
                <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold block">
                  Term Shortened By
                </span>
                <span className="text-3xl font-extrabold mt-1 block">
                  {calc.yearsSaved} <span className="text-lg font-normal text-slate-300">Yrs</span>
                </span>
                <span className="text-xs text-slate-400 mt-1 block">
                  ({calc.monthsSaved} fewer mortgage payments)
                </span>
              </div>

              <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl p-5 text-white shadow-md">
                <span className="text-xs uppercase tracking-wider text-amber-100 font-semibold block">
                  80% LTV PMI Removal
                </span>
                <span className="text-3xl font-extrabold mt-1 block">
                  {calc.ltv80MonthsGained > 0 ? `${calc.ltv80MonthsGained} Mo` : 'Already <80%'}
                </span>
                <span className="text-xs text-amber-100 mt-1 block">
                  Accelerated PMI cancellation window
                </span>
              </div>
            </div>

            {/* Interactive Canvas Amortization Chart */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Principal Balance Curtailment Trajectory
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  Interactive Client-Side Engine
                </span>
              </div>
              <div className="w-full overflow-hidden flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={240}
                  className="w-full max-w-full h-auto bg-slate-50/60 rounded-lg border border-slate-100"
                />
              </div>
              <div className="mt-3 text-xs text-slate-500 flex justify-between">
                <span>Month 0</span>
                <span>Year {Math.round(remainingYears / 2)}</span>
                <span>Year {remainingYears} (Original Payoff)</span>
              </div>
            </div>

            {/* Amortization Milestone Comparison Table */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Statutory Milestone & Savings Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-slate-100 text-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">Metric</th>
                      <th className="py-2.5 px-3">Baseline Mortgage</th>
                      <th className="py-2.5 px-3 text-emerald-700">Accelerated Curtailment</th>
                      <th className="py-2.5 px-3">Homeowner Gain</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">Monthly P&I Payment</td>
                      <td className="py-2.5 px-3 text-slate-600">{fmt(calc.standardPayment)}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">{fmt(calc.standardPayment + monthlyExtra)}</td>
                      <td className="py-2.5 px-3 text-slate-500">+{fmt(monthlyExtra)} to principal</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">Total Lifetime Interest</td>
                      <td className="py-2.5 px-3 text-slate-600">{fmt(calc.totalBaselineInterest)}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">{fmt(calc.totalCurtailmentInterest)}</td>
                      <td className="py-2.5 px-3 text-emerald-600 font-bold">-{fmt(calc.interestSaved)}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">Remaining Loan Term</td>
                      <td className="py-2.5 px-3 text-slate-600">{remainingYears} Years (324 Mo)</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">
                        {Math.max(1, remainingYears - calc.yearsSaved).toFixed(1)} Years
                      </td>
                      <td className="py-2.5 px-3 text-emerald-600 font-bold">{calc.yearsSaved} Years Sooner</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">80% LTV PMI Removal Date</td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {calc.baselineMonthsTo80Ltv > 0 ? `Month ${calc.baselineMonthsTo80Ltv}` : 'Achieved'}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">
                        {calc.curtailmentMonthsTo80Ltv > 0 ? `Month ${calc.curtailmentMonthsTo80Ltv}` : 'Achieved'}
                      </td>
                      <td className="py-2.5 px-3 text-amber-700 font-bold">
                        {calc.ltv80MonthsGained > 0 ? `${calc.ltv80MonthsGained} Months Faster` : 'N/A'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Printable Servicer Directive Form */}
        <div className="mt-8 bg-slate-50 rounded-xl p-6 border-2 border-dashed border-slate-300 print:border-none print:p-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Printable Servicer Principal Curtailment Notice (RESPA / CFPB Compliant)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Servicers frequently misallocate extra payments to future installment prepayments or unapplied escrow funds. Include this formal directive letter with your payment.
              </p>
            </div>
            <PrintButton />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Servicer Name</label>
              <input
                type="text"
                value={servicerName}
                onChange={(e) => setServicerName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Mortgage Loan #</label>
              <input
                type="text"
                value={loanNumber}
                onChange={(e) => setLoanNumber(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Borrower Full Name</label>
              <input
                type="text"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
              />
            </div>
          </div>

          {/* Letter Template */}
          <div className="bg-white p-6 rounded-lg border border-slate-300 text-xs text-slate-800 leading-relaxed font-mono">
            <p className="font-bold text-slate-900 mb-2">DATE: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="mb-2"><strong>TO:</strong> {servicerName} &mdash; Loan Servicing Department</p>
            <p className="mb-4"><strong>RE:</strong> LOAN ACCOUNT #{loanNumber} &mdash; {borrowerName}</p>

            <p className="font-bold mb-3 text-slate-900 uppercase">
              SUBJECT: MANDATORY PRINCIPAL CURTAILMENT DIRECTIVE &mdash; DO NOT ADVANCE PAYMENT DUE DATE
            </p>

            <p className="mb-3">Dear Loan Servicing Officer,</p>

            <p className="mb-3">
              Enclosed / remitted herewith is an additional payment in the amount of <strong>{fmt(monthlyExtra > 0 ? monthlyExtra : lumpSum)}</strong>.
            </p>

            <p className="mb-3">
              In accordance with the terms of my Promissory Note and CFPB Mortgage Servicing Rules (12 C.F.R. § 1024.36), I hereby instruct you to credit this entire additional amount <strong>IMMEDIATELY AND EXCLUSIVELY TO THE UNPAID PRINCIPAL BALANCE</strong> of my loan account.
            </p>

            <p className="mb-3 font-semibold text-slate-900">
              SPECIFIC APPLICATION INSTRUCTIONS:
            </p>
            <ol className="list-decimal pl-5 space-y-1 mb-3">
              <li>Do NOT treat this payment as an advance payment for future monthly installments.</li>
              <li>Do NOT place these funds into an unapplied funds, suspense, or escrow reserve balance.</li>
              <li>Ensure the scheduled monthly due date remains unchanged.</li>
              <li>Reflect the revised principal balance on my next periodic monthly billing statement.</li>
            </ol>

            <p className="mb-4">
              Thank you for your prompt execution of this principal curtailment directive.
            </p>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-between">
              <div>
                <p>Sincerely,</p>
                <p className="mt-4 font-bold">{borrowerName}</p>
                <p className="text-[10px] text-slate-500">Authorized Borrower Signature</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400">Generated via RateFig Mortgage Intelligence Suite</p>
                <p className="text-[10px] text-slate-400">ratefig.com/principal-curtailment-calculator/</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
