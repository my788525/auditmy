'use client';

import { useMemo, useState } from 'react';

// Standard US mortgage amortization: M = P × [r(1+r)^n] / [(1+r)^n − 1]
function monthlyPayment(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const monthlyRate = annualRatePct / 100 / 12;
  const n = years * 12;
  if (monthlyRate === 0) return principal / n;
  const factor = Math.pow(1 + monthlyRate, n);
  return (principal * monthlyRate * factor) / (factor - 1);
}

interface Offer {
  lender: string;
  rate: string;
  apr: string;
  points: string;
  fees: string;
  term: string;
  date: string;
}

const BLANK: Offer = { lender: '', rate: '', apr: '', points: '', fees: '', term: '30', date: '' };

export function MortgageComparisonWorksheet() {
  const [principal, setPrincipal] = useState('400000');
  const [offers, setOffers] = useState<Offer[]>([{ ...BLANK }, { ...BLANK }, { ...BLANK }]);

  const setOffer = (idx: number, field: keyof Offer, value: string) => {
    const next = [...offers];
    next[idx] = { ...next[idx], [field]: value };
    setOffers(next);
  };

  const computed = useMemo(() => {
    const p = parseFloat(principal) || 0;
    return offers.map((o) => {
      const rate = parseFloat(o.rate);
      const term = parseInt(o.term, 10) || 30;
      const fees = parseFloat(o.fees) || 0;
      const pointsPct = parseFloat(o.points) || 0;
      const pointsCost = p * (pointsPct / 100);
      if (!rate || p <= 0) {
        return { monthly: 0, totalInterest: 0, totalCost: 0, pointsCost: 0 };
      }
      const m = monthlyPayment(p, rate, term);
      const totalPayments = m * term * 12;
      return {
        monthly: m,
        totalInterest: totalPayments - p,
        totalCost: totalPayments + fees + pointsCost,
        pointsCost,
      };
    });
  }, [principal, offers]);

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  interface ComputedOffer {
    monthly: number;
    totalInterest: number;
    totalCost: number;
    pointsCost: number;
  }
  type RowFn = (o: Offer, c: ComputedOffer) => string;

  const hasAnyInput = offers.some((o) => o.rate || o.lender);

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to compare mortgage offers with the RateFig worksheet',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Enter the loan amount', text: 'Enter the mortgage principal you plan to borrow.' },
      { '@type': 'HowToStep', position: 2, name: 'Enter each lender offer', text: 'For each of up to 3 lenders, enter the quoted rate, APR, points and fees from the Loan Estimate.' },
      { '@type': 'HowToStep', position: 3, name: 'Compare and print', text: 'Review the auto-calculated monthly payments and total interest, then print the letter-size comparison sheet for your closing.' },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <div className="space-y-8">
        {/* Inputs */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
          <div className="mb-4">
            <label htmlFor="principal" className="block text-sm font-medium text-text mb-1">
              Loan amount ($)
            </label>
            <input
              id="principal"
              type="number"
              inputMode="numeric"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full sm:w-64 rounded-lg border border-border px-3 py-2 text-text focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((offer, idx) => (
              <div key={idx} className="border border-border rounded-lg p-4 bg-background">
                <h3 className="text-sm font-semibold text-text mb-3">Offer {idx + 1}</h3>
                <div className="space-y-2">
                  <input
                    placeholder="Lender name"
                    value={offer.lender}
                    onChange={(e) => setOffer(idx, 'lender', e.target.value)}
                    className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Rate %"
                      inputMode="decimal"
                      value={offer.rate}
                      onChange={(e) => setOffer(idx, 'rate', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      placeholder="APR %"
                      inputMode="decimal"
                      value={offer.apr}
                      onChange={(e) => setOffer(idx, 'apr', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      placeholder="Points"
                      inputMode="decimal"
                      value={offer.points}
                      onChange={(e) => setOffer(idx, 'points', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      placeholder="Fees $"
                      inputMode="decimal"
                      value={offer.fees}
                      onChange={(e) => setOffer(idx, 'fees', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={offer.term}
                      onChange={(e) => setOffer(idx, 'term', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="30">30-year</option>
                      <option value="15">15-year</option>
                      <option value="20">20-year</option>
                      <option value="10">10-year</option>
                    </select>
                    <input
                      placeholder="Quote date"
                      value={offer.date}
                      onChange={(e) => setOffer(idx, 'date', e.target.value)}
                      className="w-full rounded-md border border-border px-2.5 py-1.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Printable comparison sheet */}
        <div className="print-card bg-white rounded-xl shadow-lg p-6 border border-border">
          <div className="flex items-center justify-between mb-4 no-print">
            <h2 className="text-xl font-semibold text-text">Printable Comparison Sheet</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
              Print / Save as PDF (Letter)
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="text-lg font-bold text-text">Mortgage Offer Comparison</div>
            <div className="text-sm text-text-muted">
              Loan amount: {principal ? fmt(parseFloat(principal) || 0) : '$0'} &nbsp;·&nbsp; Date: _______________
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="py-2 pr-4">Factor</th>
                  {[1, 2, 3].map((i) => (
                    <th key={i} className="py-2 pr-4">
                      Offer {i}: {offers[i - 1]?.lender || '________'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {([
                  ['Interest rate', (o: Offer) => (o.rate ? `${o.rate}%` : '____%')],
                  ['APR', (o: Offer) => (o.apr ? `${o.apr}%` : '____%')],
                  ['Points', (o: Offer) => (o.points ? `${o.points} pts` : '____ pts')],
                  ['Points cost', (o: Offer, c) => (c.pointsCost ? fmt(c.pointsCost) : '________')],
                  ['Lender fees', (o: Offer) => (o.fees ? fmt(parseFloat(o.fees) || 0) : '________')],
                  ['Monthly payment (P+I)', (_o: Offer, c) => (c.monthly ? fmt(c.monthly) : '________')],
                  ['Total interest', (_o: Offer, c) => (c.totalInterest ? fmt(c.totalInterest) : '________')],
                  ['Total cost incl. fees', (_o: Offer, c) => (c.totalCost ? fmt(c.totalCost) : '________')],
                  ['Term', (o: Offer) => `${o.term || '___'}-year`],
                  ['Quote date', (o: Offer) => o.date || '__________'],
                ] as [string, RowFn][]).map(([label, fn], rowIdx) => (
                  <tr key={rowIdx} className="border-b border-border/50">
                    <td className="py-2 pr-4 font-medium">{label}</td>
                    {computed.map((c, idx) => (
                      <td key={idx} className="py-2 pr-4">
                        {fn(offers[idx], c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border rounded-lg p-3">
                <div className="text-xs font-semibold text-text-muted mb-2">Offer {i} — notes &amp; questions</div>
                <div className="h-16 border-b border-dashed border-border"></div>
                <div className="text-xs text-text-muted mt-2">Signature: ______________</div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-xs text-text-muted border-t border-border pt-3">
            Payments are principal + interest only (taxes, insurance and HOA not included). Total cost adds
            estimated lender fees and points cost. APR is the better comparison number — it includes fees.
            Reference national averages (2026-08-11): 30-year ≈ 6.59–6.78%, 15-year ≈ 5.97–6.13%.
          </div>
        </div>

        {hasAnyInput && (
          <div className="bg-background border border-border rounded-xl p-4 text-sm text-text-muted no-print">
            <strong className="text-text">Tip:</strong> collect all three quotes on the same day — rates
            change daily. Compare APRs, and check prepayment penalties and rate-lock terms before deciding.
          </div>
        )}
      </div>
    </>
  );
}
