'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

function fmt(n: number): string {
  if (!isFinite(n)) return '$0';
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function HeroMortgageCalculator() {
  const [price, setPrice] = useState(300000);
  const [down, setDown] = useState(60000);
  const [rate, setRate] = useState(7.0);
  const [term, setTerm] = useState(30);

  const calc = useMemo(() => {
    const principal = price - down;
    const monthlyRate = rate / 100 / 12;
    const totalPayments = term * 12;
    let monthly = 0;
    let total = 0;
    let interest = 0;
    if (principal > 0 && monthlyRate > 0 && totalPayments > 0) {
      monthly =
        (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1);
      total = monthly * totalPayments;
      interest = total - principal;
    } else if (principal > 0 && monthlyRate === 0 && totalPayments > 0) {
      monthly = principal / totalPayments;
      total = principal;
      interest = 0;
    }
    return { monthly, interest, total };
  }, [price, down, rate, term]);

  const animated = useRef({ monthly: 0, interest: 0, total: 0 });
  const [display, setDisplay] = useState({ monthly: 0, interest: 0, total: 0 });
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);

  useEffect(() => {
    const from = { ...animated.current };
    const to = { ...calc };
    startRef.current = performance.now();
    const duration = 500;
    const tick = (now: number) => {
      const progress = Math.min((now - startRef.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = {
        monthly: from.monthly + (to.monthly - from.monthly) * eased,
        interest: from.interest + (to.interest - from.interest) * eased,
        total: from.total + (to.total - from.total) * eased,
      };
      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        animated.current = to;
        setDisplay(to);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [calc]);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-border p-6 md:p-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-primary flex items-center gap-2">
          <svg
            className="w-6 h-6 text-secondary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
          Mortgage Calculator
        </h2>
        <span className="text-xs px-2 py-1 bg-secondary/10 text-secondary rounded font-medium">
          Live
        </span>
      </div>

      <div className="space-y-4 mb-5">
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1.5">
            Home Price ($)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
            <input
              type="number"
              min={0}
              step={1}
              value={price}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
              className="w-full pl-7 pr-3 py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">
              Down Payment ($)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
              <input
                type="number"
                min={0}
                step={1}
                value={down}
                onChange={(e) => setDown(Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-7 pr-3 py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">
              Interest Rate (%)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-sm">%</span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={rate}
                onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-7 pr-3 py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
              />
            </div>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1.5">
            Loan Term
          </label>
          <select
            value={term}
            onChange={(e) => setTerm(Number(e.target.value))}
            className="w-full px-3 py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors bg-white"
          >
            <option value={30}>30 Years</option>
            <option value={20}>20 Years</option>
            <option value={15}>15 Years</option>
            <option value={25}>25 Years</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="rounded-lg p-3 text-center" style={{ backgroundColor: 'rgba(30,58,95,0.05)' }}>
          <p className="text-xs text-text-muted mb-1">Monthly Payment</p>
          <p className="text-base md:text-lg font-bold text-primary">{fmt(display.monthly)}</p>
        </div>
        <div className="rounded-lg p-3 text-center" style={{ backgroundColor: 'rgba(0,123,255,0.05)' }}>
          <p className="text-xs text-text-muted mb-1">Total Interest</p>
          <p className="text-base md:text-lg font-bold text-secondary">{fmt(display.interest)}</p>
        </div>
        <div className="rounded-lg p-3 text-center" style={{ backgroundColor: 'rgba(40,167,69,0.05)' }}>
          <p className="text-xs text-text-muted mb-1">Total Cost</p>
          <p className="text-base md:text-lg font-bold text-success">{fmt(display.total)}</p>
        </div>
      </div>

      <p className="text-xs text-text-muted leading-relaxed mb-4">
        For detailed amortization schedules, full settings, and printable reports, use our full-version calculator page.
      </p>

      <a
        href="/tools/mortgage-calculator/"
        className="block w-full text-center py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-light transition-colors shadow-sm"
      >
        Open Full Calculator →
      </a>
    </div>
  );
}
