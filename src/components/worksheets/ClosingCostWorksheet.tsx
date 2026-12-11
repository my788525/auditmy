'use client';

import { useState } from 'react';
import { refinanceByState } from '@/data/refinance-by-state';
import { formatCurrency } from '@/lib/format';
import { PrintButton } from '@/components/PrintButton';

const inputCls =
  'w-full pl-4 pr-4 py-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all bg-white';

export default function ClosingCostWorksheet() {
  const [slug, setSlug] = useState('california');
  const [loan, setLoan] = useState('300000');

  const st = refinanceByState.find((s) => s.slug === slug) ?? refinanceByState[0];
  const loanNum = parseFloat(loan.replace(/[^0-9.]/g, '')) || 0;
  const low = st.closingCostPctLow != null ? (loanNum * st.closingCostPctLow) / 100 : null;
  const high = st.closingCostPctHigh != null ? (loanNum * st.closingCostPctHigh) / 100 : null;

  return (
    <div>
      <div className="flex justify-end mb-6">
        <PrintButton label="Print this worksheet" />
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <label className="block">
          <span className="block text-sm font-medium text-text-muted mb-1">State</span>
          <select className={inputCls} value={slug} onChange={(e) => setSlug(e.target.value)}>
            {refinanceByState.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-medium text-text-muted mb-1">Loan amount</span>
          <input
            className={inputCls}
            value={loan}
            onChange={(e) => setLoan(e.target.value)}
            inputMode="numeric"
          />
        </label>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-xs text-text-muted">Estimated closing costs</div>
          <div className="text-xl font-bold text-primary mt-1">
            {low != null ? `${formatCurrency(low, 0)} – ${formatCurrency(high!, 0)}` : 'Varies by lender'}
          </div>
          <div className="text-xs text-text-muted mt-1">
            {st.closingCostPctLow != null
              ? `${st.closingCostPctLow}%–${st.closingCostPctHigh}% of the loan`
              : 'Not modeled for this state'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-xs text-text-muted">Recording / transfer tax</div>
          <div className="text-base font-semibold text-primary mt-1">{st.recordingFee}</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-xs text-text-muted">Foreclosure process</div>
          <div className="text-base font-semibold text-primary mt-1">
            {st.foreclosureType === 'judicial' ? 'Judicial' : 'Non-judicial'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-xs text-text-muted">Community property state</div>
          <div className="text-base font-semibold text-primary mt-1">
            {st.communityProperty ? 'Yes' : 'No'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4 sm:col-span-2 lg:col-span-2">
          <div className="text-xs text-text-muted">Typical range on this loan</div>
          <div className="text-base font-semibold text-primary mt-1">
            {low != null
              ? `${formatCurrency(low, 0)} to ${formatCurrency(high!, 0)} (about ${st.closingCostPctLow}%–${st.closingCostPctHigh}% of ${formatCurrency(loanNum, 0)})`
              : 'Contact a local lender for a loan estimate.'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border p-5 mb-6">
        <h3 className="font-semibold text-primary mb-2">State homebuyer &amp; refinance programs</h3>
        <ul className="list-disc pl-5 text-sm text-text-muted space-y-1">
          {st.programs.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-xl border border-border p-5 mb-6 print:block">
        <h3 className="font-semibold text-primary mb-2">Printable worksheet summary</h3>
        <p className="text-sm m-0">
          State: <b>{st.name}</b> ({st.abbr}) &nbsp;·&nbsp; Loan amount:{' '}
          <b>{formatCurrency(loanNum, 0)}</b>
        </p>
        <p className="text-sm m-0 mt-1">
          Estimated closing costs:{' '}
          <b>
            {low != null ? `${formatCurrency(low, 0)} – ${formatCurrency(high!, 0)}` : 'varies by lender'}
          </b>{' '}
          ({st.closingCostPctLow != null ? `${st.closingCostPctLow}%–${st.closingCostPctHigh}% of loan` : 'not modeled'})
        </p>
        <p className="text-xs text-text-muted mt-2 m-0">
          Recording/transfer tax: {st.recordingFee}. Foreclosure:{' '}
          {st.foreclosureType === 'judicial' ? 'judicial' : 'non-judicial'}. Community property:{' '}
          {st.communityProperty ? 'yes' : 'no'}.
        </p>
        <p className="text-xs text-text-muted mt-2 m-0">
          Sources:{' '}
          {st.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 ? ', ' : ''}
              <a href={s.url} className="underline">
                {s.name}
              </a>
            </span>
          ))}
        </p>
      </div>

      <p className="text-sm text-text-muted">{st.closingCostNote}</p>
    </div>
  );
}
