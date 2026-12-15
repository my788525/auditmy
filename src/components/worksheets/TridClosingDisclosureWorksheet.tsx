'use client';

import React, { useMemo, useState } from 'react';
import { DodoCheckoutButton } from '@/components/DodoCheckoutButton';

type SectionCode = 'A' | 'B' | 'C' | 'E' | 'FGH';

interface WorksheetRow {
  id: string;
  section: SectionCode;
  label: string;
  leAmount: number;
  cdAmount: number;
  isJunkTarget?: boolean;
  isTransferTax?: boolean;
  custom?: boolean;
}

const DEFAULT_ROWS: WorksheetRow[] = [
  { id: 'origination', section: 'A', label: 'Origination / Lender Fee', leAmount: 1295, cdAmount: 1295, isJunkTarget: true },
  { id: 'underwriting', section: 'A', label: 'Underwriting / Processing Fee', leAmount: 895, cdAmount: 1195, isJunkTarget: true },
  { id: 'junk', section: 'A', label: 'Admin / Doc Prep / Wire / Funding Fee', leAmount: 450, cdAmount: 695, isJunkTarget: true },
  { id: 'points', section: 'A', label: 'Discount Points (Rate-Locked)', leAmount: 0, cdAmount: 0 },
  { id: 'appraisal', section: 'B', label: 'Appraisal Fee (Cannot Shop)', leAmount: 625, cdAmount: 625 },
  { id: 'credit', section: 'B', label: 'Credit Report & Flood Cert (Cannot Shop)', leAmount: 95, cdAmount: 145 },
  { id: 'title_settlement', section: 'C', label: 'Title Search & Settlement Agent', leAmount: 1150, cdAmount: 1380 },
  { id: 'lender_title', section: 'C', label: "Lender's Title Insurance Policy", leAmount: 980, cdAmount: 1120 },
  { id: 'recording', section: 'E', label: 'Government Recording Fees', leAmount: 240, cdAmount: 290 },
  { id: 'transfer', section: 'E', label: 'State / County Transfer Taxes', leAmount: 0, cdAmount: 0, isTransferTax: true },
  { id: 'prepaids', section: 'FGH', label: 'Prepaids, Escrow & Optional Owner Title', leAmount: 3650, cdAmount: 4100 },
];

function fmtUsd(n: number): string {
  if (!Number.isFinite(n)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

function getBucket(row: WorksheetRow, onLenderList: boolean): '0%' | '10%' | 'Unlimited' {
  if (row.section === 'A' || row.section === 'B') return '0%';
  if (row.section === 'E') return row.isTransferTax ? '0%' : '10%';
  if (row.section === 'C') return onLenderList ? '10%' : 'Unlimited';
  return 'Unlimited';
}

export function TridClosingDisclosureWorksheet() {
  const [borrowerName, setBorrowerName] = useState('');
  const [lenderName, setLenderName] = useState('');
  const [loanAmount, setLoanAmount] = useState(400000);
  const [leDate, setLeDate] = useState('2026-10-15');
  const [cdDate, setCdDate] = useState('2026-11-12');
  const [onLenderList, setOnLenderList] = useState(true);
  const [rows, setRows] = useState<WorksheetRow[]>(DEFAULT_ROWS);

  // Custom row builder
  const [newSection, setNewSection] = useState<SectionCode>('A');
  const [newLabel, setNewLabel] = useState('');

  // Script copy state
  const [copied, setCopied] = useState(false);

  // Email lead capture state
  const [email, setEmail] = useState('');
  const [leadStatus, setLeadStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [leadError, setLeadError] = useState('');

  const updateRowAmount = (id: string, field: 'leAmount' | 'cdAmount', value: string) => {
    const parsed = Math.max(0, Number(value) || 0);
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: parsed } : r)));
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLabel.trim();
    if (!clean) return;
    setRows((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        section: newSection,
        label: clean,
        leAmount: 0,
        cdAmount: 0,
        isJunkTarget: newSection === 'A',
        custom: true,
      },
    ]);
    setNewLabel('');
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const applyPreset = (preset: 'overcharge' | 'junk' | 'blank') => {
    if (preset === 'overcharge') {
      setOnLenderList(true);
      setRows(DEFAULT_ROWS);
      return;
    }
    if (preset === 'junk') {
      setOnLenderList(true);
      setRows(
        DEFAULT_ROWS.map((r) => {
          if (r.id === 'origination') return { ...r, leAmount: 1995, cdAmount: 1995 };
          if (r.id === 'underwriting') return { ...r, leAmount: 1250, cdAmount: 1250 };
          if (r.id === 'junk') return { ...r, leAmount: 795, cdAmount: 795 };
          return { ...r, cdAmount: r.leAmount };
        }),
      );
      return;
    }
    setRows(DEFAULT_ROWS.map((r) => ({ ...r, leAmount: 0, cdAmount: 0 })));
  };

  const summary = useMemo(() => {
    let zeroLe = 0;
    let zeroCd = 0;
    let tenLe = 0;
    let tenCd = 0;
    let unlimLe = 0;
    let unlimCd = 0;
    let sectionACdTotal = 0;

    for (const row of rows) {
      const bucket = getBucket(row, onLenderList);
      if (row.section === 'A') sectionACdTotal += row.cdAmount;
      if (bucket === '0%') {
        zeroLe += row.leAmount;
        zeroCd += row.cdAmount;
      } else if (bucket === '10%') {
        tenLe += row.leAmount;
        tenCd += row.cdAmount;
      } else {
        unlimLe += row.leAmount;
        unlimCd += row.cdAmount;
      }
    }

    const zeroCure = Math.max(0, zeroCd - zeroLe);
    const tenCap = Math.round(tenLe * 1.1);
    const tenCure = Math.max(0, tenCd - tenCap);
    const totalCure = zeroCure + tenCure;
    const totalLe = zeroLe + tenLe + unlimLe;
    const totalCd = zeroCd + tenCd + unlimCd;

    return {
      zeroLe,
      zeroCd,
      zeroCure,
      tenLe,
      tenCap,
      tenCd,
      tenCure,
      unlimLe,
      unlimCd,
      totalCure,
      totalLe,
      totalCd,
      sectionACdTotal,
    };
  }, [rows, onLenderList]);

  const disputeScript = useMemo(() => {
    const lender = lenderName.trim() || '[Lender Name]';
    const borrower = borrowerName.trim() || '[Borrower Name]';
    if (summary.totalCure > 0) {
      return `Subject: TRID Tolerance Cure Request — ${borrower} (${fmtUsd(loanAmount)} Loan)\n\nHello ${lender} Closing Team,\n\nI compared my Loan Estimate (${leDate}) against the Closing Disclosure (${cdDate}) under CFPB Regulation Z (12 CFR § 1026.19(e)(3)). Total 0% tolerance charges increased by ${fmtUsd(summary.zeroCure)} (${fmtUsd(summary.zeroLe)} LE vs. ${fmtUsd(summary.zeroCd)} CD), and 10% cumulative tolerance charges exceeded the 110% cap by ${fmtUsd(summary.tenCure)} (${fmtUsd(summary.tenCap)} cap vs. ${fmtUsd(summary.tenCd)} CD).\n\nAbsent a documented Changed Circumstance and timely revised Loan Estimate, please apply a mandatory TRID tolerance cure credit of ${fmtUsd(summary.totalCure)} on the final Closing Disclosure before consummation.\n\nThank you,\n${borrower}`;
    }
    return `Subject: Section A Lender Fee Review — ${borrower} (${fmtUsd(loanAmount)} Loan)\n\nHello ${lender} Team,\n\nThank you for sending my Loan Estimate (${leDate}). My Section A lender charges currently total ${fmtUsd(summary.sectionACdTotal)}. I am comparing competing quotes with $0 administrative/processing fees—can you waive or credit back the Section A markups so we can proceed to lock?\n\nThank you,\n${borrower}`;
  }, [borrowerName, lenderName, loanAmount, leDate, cdDate, summary]);

  const handleCopyScript = () => {
    navigator.clipboard?.writeText(disputeScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setLeadStatus('error');
      setLeadError('Please enter a valid email address.');
      return;
    }
    setLeadStatus('loading');
    setLeadError('');
    try {
      const resp = await fetch('https://send.lianu.com/api/report/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: clean,
          site: 'ratefig.com',
          calculator_name: 'TRID Closing Disclosure Fee Tolerance Audit Worksheet',
          user_inputs: {
            Loan_Amount: fmtUsd(loanAmount),
            LE_Date: leDate,
            CD_Date: cdDate,
            Used_Lender_Provider_List: onLenderList ? 'Yes (10% Bucket)' : 'No (Unlimited)',
          },
          calculated_results: {
            Zero_Tolerance_Cure: fmtUsd(summary.zeroCure),
            Ten_Percent_Bucket_Cure: fmtUsd(summary.tenCure),
            Total_Required_Cure: fmtUsd(summary.totalCure),
            Section_A_Lender_Fees: fmtUsd(summary.sectionACdTotal),
          },
        }),
      });
      if (!resp.ok) throw new Error('Unable to send worksheet right now.');
      setLeadStatus('success');
      setEmail('');
    } catch (err: unknown) {
      setLeadStatus('error');
      setLeadError(err instanceof Error ? err.message : 'Delivery error. Please try again.');
    }
  };

  return (
    <div className="trid-worksheet-root space-y-8">
      {/* Dedicated @media print rules for clean 1-page printable Lite audit sheet */}
      <style jsx global>{`
        @media print {
          nav,
          footer,
          .no-print,
          .print\\:hidden {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
            font-size: 11px !important;
            line-height: 1.35 !important;
          }
          .trid-print-sheet {
            border: 1px solid #cbd5e1 !important;
            box-shadow: none !important;
            padding: 12px !important;
            margin: 0 !important;
          }
          .trid-print-sheet input {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            font-weight: 600 !important;
          }
          @page {
            size: letter portrait;
            margin: 0.45in;
          }
        }
      `}</style>

      {/* Top Action & Preset Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-text-muted mr-1">
            Load Sample:
          </span>
          <button
            type="button"
            onClick={() => applyPreset('overcharge')}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-text hover:bg-slate-100 cursor-pointer"
          >
            CD Overcharge (+Cure)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('junk')}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-text hover:bg-slate-100 cursor-pointer"
          >
            Junk-Fee Heavy LE
          </button>
          <button
            type="button"
            onClick={() => applyPreset('blank')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-text-muted hover:bg-slate-50 cursor-pointer"
          >
            Clear / Blank Sheet
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-light transition cursor-pointer"
        >
          Print / Save Free 1-Page Audit Sheet (PDF)
        </button>
      </div>

      {/* Main Fillable + Printable Audit Sheet */}
      <div className="trid-print-sheet rounded-2xl border border-border bg-white p-5 sm:p-7 shadow-sm">
        {/* Print-only Header */}
        <div className="hidden print:flex items-center justify-between border-b border-slate-300 pb-2 mb-3">
          <div>
            <div className="text-base font-bold text-slate-900">
              RateFig 2026 TRID Loan Estimate vs. Closing Disclosure Audit Sheet
            </div>
            <div className="text-[10px] text-slate-600">
              CFPB Regulation Z (12 CFR § 1026.19) Tolerance Worksheet &bull; ratefig.com/templates/
            </div>
          </div>
          <div className="text-right text-[10px] text-slate-600">
            Printed: {new Date().toLocaleDateString('en-US')}
          </div>
        </div>

        {/* Metadata Inputs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
          <div>
            <label htmlFor="ws-borrower" className="block text-xs font-semibold text-text-muted mb-1">
              Borrower / File Ref (Optional)
            </label>
            <input
              id="ws-borrower"
              type="text"
              value={borrowerName}
              onChange={(e) => setBorrowerName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-text"
            />
          </div>
          <div>
            <label htmlFor="ws-lender" className="block text-xs font-semibold text-text-muted mb-1">
              Lender / Broker Name
            </label>
            <input
              id="ws-lender"
              type="text"
              value={lenderName}
              onChange={(e) => setLenderName(e.target.value)}
              placeholder="e.g. First National Bank"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-text"
            />
          </div>
          <div>
            <label htmlFor="ws-loan" className="block text-xs font-semibold text-text-muted mb-1">
              Loan Amount ($)
            </label>
            <input
              id="ws-loan"
              type="number"
              min={0}
              step={5000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-text"
            />
          </div>
          <div>
            <label htmlFor="ws-ledate" className="block text-xs font-semibold text-text-muted mb-1">
              Loan Estimate Date
            </label>
            <input
              id="ws-ledate"
              type="date"
              value={leDate}
              onChange={(e) => setLeDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-text"
            />
          </div>
          <div>
            <label htmlFor="ws-cddate" className="block text-xs font-semibold text-text-muted mb-1">
              Closing Disclosure Date
            </label>
            <input
              id="ws-cddate"
              type="date"
              value={cdDate}
              onChange={(e) => setCdDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-text"
            />
          </div>
        </div>

        {/* SSPL Toggle */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
          <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-text cursor-pointer">
            <input
              type="checkbox"
              checked={onLenderList}
              onChange={(e) => setOnLenderList(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary"
            />
            <span>
              Section C title/settlement provider was selected from the lender&apos;s{' '}
              <strong>Written List of Service Providers (SSPL)</strong> (keeps Section C in the 10% cumulative bucket).
            </span>
          </label>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              0% Tolerance Cure (Sec A, B, Tax)
            </div>
            <div className={`mt-1 text-2xl font-extrabold ${summary.zeroCure > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              {fmtUsd(summary.zeroCure)}
            </div>
            <div className="mt-0.5 text-xs text-text-muted">
              LE: {fmtUsd(summary.zeroLe)} &rarr; CD: {fmtUsd(summary.zeroCd)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              10% Bucket Cure (Sec C + E Rec)
            </div>
            <div className={`mt-1 text-2xl font-extrabold ${summary.tenCure > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              {fmtUsd(summary.tenCure)}
            </div>
            <div className="mt-0.5 text-xs text-text-muted">
              110% Cap: {fmtUsd(summary.tenCap)} &bull; CD: {fmtUsd(summary.tenCd)}
            </div>
          </div>

          <div className={`rounded-xl border p-3.5 ${summary.totalCure > 0 ? 'border-rose-300 bg-rose-50' : 'border-emerald-300 bg-emerald-50'}`}>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Total Required Lender Cure
            </div>
            <div className={`mt-1 text-2xl font-extrabold ${summary.totalCure > 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
              {fmtUsd(summary.totalCure)}
            </div>
            <div className="mt-0.5 text-xs text-slate-700">
              {summary.totalCure > 0 ? 'Refundable within 60 days' : 'Within CFPB TRID caps'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Closing Costs Audited
            </div>
            <div className="mt-1 text-2xl font-extrabold text-text">
              {fmtUsd(summary.totalCd)}
            </div>
            <div className="mt-0.5 text-xs text-text-muted">
              Initial LE: {fmtUsd(summary.totalLe)} ({summary.totalCd - summary.totalLe >= 0 ? '+' : ''}
              {fmtUsd(summary.totalCd - summary.totalLe)})
            </div>
          </div>
        </div>

        {/* Interactive Fee Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <caption className="sr-only">
              TRID Loan Estimate vs Closing Disclosure Fee Tolerance Audit Table
            </caption>
            <thead>
              <tr className="bg-primary text-white">
                <th scope="col" className="px-3 py-2.5 font-semibold">Sec</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Fee Line Item</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Bucket</th>
                <th scope="col" className="px-3 py-2.5 font-semibold text-right">Loan Estimate ($)</th>
                <th scope="col" className="px-3 py-2.5 font-semibold text-right">Closing Disclosure ($)</th>
                <th scope="col" className="px-3 py-2.5 font-semibold text-right">Delta</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Audit Flag</th>
                <th scope="col" className="px-2 py-2.5 no-print"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => {
                const bucket = getBucket(row, onLenderList);
                const delta = row.cdAmount - row.leAmount;
                const isZeroViolation = bucket === '0%' && delta > 0;
                const isJunkWarning = row.isJunkTarget && row.cdAmount > 0;

                return (
                  <tr key={row.id} className={isZeroViolation ? 'bg-rose-50/60' : 'hover:bg-slate-50'}>
                    <td className="px-3 py-2 font-bold text-primary">{row.section}</td>
                    <th scope="row" className="px-3 py-2 font-medium text-text">
                      {row.label}
                    </th>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                          bucket === '0%'
                            ? 'bg-rose-100 text-rose-800'
                            : bucket === '10%'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {bucket}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${row.label} Loan Estimate amount`}
                        value={row.leAmount}
                        onChange={(e) => updateRowAmount(row.id, 'leAmount', e.target.value)}
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-right text-sm text-text"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        aria-label={`${row.label} Closing Disclosure amount`}
                        value={row.cdAmount}
                        onChange={(e) => updateRowAmount(row.id, 'cdAmount', e.target.value)}
                        className="w-24 rounded border border-slate-300 px-2 py-1 text-right text-sm text-text"
                      />
                    </td>
                    <td className={`px-3 py-2 text-right font-semibold ${delta > 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {delta > 0 ? `+${fmtUsd(delta)}` : fmtUsd(delta)}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {isZeroViolation ? (
                        <span className="font-bold text-rose-700">0% Cure Owed</span>
                      ) : isJunkWarning ? (
                        <span className="font-semibold text-amber-700">Negotiable Markup</span>
                      ) : (
                        <span className="text-emerald-700 font-medium">OK</span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right no-print">
                      {row.custom && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(row.id)}
                          className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove custom line"
                        >
                          &times;
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Custom Fee Line (no-print) */}
        <form onSubmit={handleAddRow} className="no-print mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
          <select
            value={newSection}
            onChange={(e) => setNewSection(e.target.value as SectionCode)}
            aria-label="Fee Section"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-text"
          >
            <option value="A">Section A (0% Lender)</option>
            <option value="B">Section B (0% Cannot Shop)</option>
            <option value="C">Section C (10% Shoppable)</option>
            <option value="E">Section E (10% Recording)</option>
            <option value="FGH">Section F–H (Unlimited)</option>
          </select>
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Add custom fee line item (e.g., Courier / Notary Fee)..."
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 text-xs text-text"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            + Add Fee Line
          </button>
        </form>

        {/* Print-only Certification & Signature Line */}
        <div className="hidden print:flex items-center justify-between mt-4 pt-3 border-t border-slate-300 text-[10px] text-slate-600">
          <div>
            <strong>Closing Table Verification:</strong> Compare Page 2 Loan Costs &amp; Page 3 Calculating Cash to Close.
          </div>
          <div>
            Borrower Initials: ____________ &nbsp;&nbsp; Date: ____________
          </div>
        </div>
      </div>

      {/* Auto-Generated Dispute / Cure Letter */}
      <div className="no-print rounded-2xl border border-border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-bold text-text">
              Ready-to-Send TRID Tolerance Cure &amp; Fee-Waiver Script
            </h2>
            <p className="text-xs text-text-muted">
              Auto-populated with your Loan Estimate vs. Closing Disclosure numbers above.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyScript}
            className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/10 cursor-pointer"
          >
            {copied ? 'Copied to Clipboard!' : 'Copy Dispute Email'}
          </button>
        </div>
        <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono leading-relaxed">
          {disputeScript}
        </pre>
      </div>

      {/* Email Lead Capture + JS-Triggered Dodo Checkout CTA */}
      <div className="no-print grid gap-6 lg:grid-cols-2">
        {/* Email Lead Capture */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-sm">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2">
            Free Email Copy
          </span>
          <h3 className="text-lg font-bold text-white mb-1.5">
            Email Your TRID Audit Summary &amp; Closing Checklist
          </h3>
          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
            Send a formatted snapshot of your 0% and 10% tolerance totals ({fmtUsd(summary.totalCure)} cure) to your inbox for closing day.
          </p>

          {leadStatus === 'success' ? (
            <div className="rounded-xl bg-emerald-900/50 border border-emerald-500/40 p-4 text-sm text-emerald-200 font-medium">
              Audit summary sent! Check your inbox in 1–2 minutes.
            </div>
          ) : (
            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <div>
                <label htmlFor="ws-lead-email" className="block text-xs font-medium text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  id="ws-lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                  className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              {leadStatus === 'error' && (
                <p className="text-xs text-rose-400">{leadError}</p>
              )}
              <button
                type="submit"
                disabled={leadStatus === 'loading'}
                className="w-full rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
              >
                {leadStatus === 'loading' ? 'Sending Audit Sheet...' : 'Email My Free TRID Audit Summary'}
              </button>
            </form>
          )}
        </div>

        {/* JS-Triggered Dodo Checkout VIP Upsell */}
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-block rounded bg-amber-200 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-950">
              Offline Excel + Formal DOCX Challenge Kit
            </span>
            <h3 className="mt-2 text-lg font-bold text-slate-900">
              Upgrade to the 2026 Offline TRID &amp; Junk-Fee Defense Kits
            </h3>
            <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
              Need editable Word dispute letters (<code>01_TRID_Closing_Disclosure_Junk_Fee_Challenge.docx</code>), multi-lender Excel formulas (<code>RateFig_Closing_Audit_&amp;_Curtailment_Matrix.xlsx</code>), and our <code>50_State_Statutory_Master_Database.csv</code>?
            </p>
          </div>

          <div className="mt-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <DodoCheckoutButton
                productId="prod_1cs9UoTkLspTOZPXweMKUX"
                zipFile="RateFig-TRID-Loan-Estimate-Auditor-Curtailment-Lab-2026.zip"
                source="trid_worksheet_19"
                label="TRID Excel Lab ($19.00) →"
                className="flex-1 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
              />
              <DodoCheckoutButton
                productId="prod_zZEsRI4nhOBLPb3tQp5d1"
                zipFile="RateFig-Mortgage-Junk-Fee-Elimination-VIP-Suite-2026.zip"
                source="trid_worksheet_39"
                label="Full VIP Suite ($39.00) →"
                className="flex-1 inline-flex items-center justify-center rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
              />
            </div>
            <p className="mt-2.5 text-[11px] font-semibold text-slate-700 text-center sm:text-left">
              One-Time Purchase · No Subscription · Instant .XLSX &amp; .DOCX Download
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
