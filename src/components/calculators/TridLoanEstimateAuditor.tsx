'use client';

import { useEffect, useMemo, useState } from 'react';
import { PrintButton } from '../PrintButton';
import { saveMatrixSnapshot } from '@/lib/matrixSnapshot';

type ToleranceBucket = 'zero' | 'ten' | 'unlimited';

interface FeeItem {
  id: string;
  section: 'A' | 'B' | 'C' | 'E' | 'FGH';
  label: string;
  leAmount: number;
  cdAmount: number;
  note: string;
}

const DEFAULT_FEES: FeeItem[] = [
  { id: 'origination', section: 'A', label: 'Origination / Lender Fee', leAmount: 1295, cdAmount: 1295, note: '0% tolerance (lender charge)' },
  { id: 'underwriting', section: 'A', label: 'Underwriting / Processing Fee', leAmount: 895, cdAmount: 1195, note: '0% tolerance; often negotiable' },
  { id: 'junk', section: 'A', label: 'Admin / Doc Prep / Wire / Junk Fee', leAmount: 450, cdAmount: 695, note: '0% tolerance; prime junk-fee target' },
  { id: 'points', section: 'A', label: 'Discount Points (Optional)', leAmount: 0, cdAmount: 0, note: '0% tolerance once rate-locked' },
  { id: 'appraisal', section: 'B', label: 'Appraisal Fee', leAmount: 625, cdAmount: 625, note: '0% tolerance (cannot shop)' },
  { id: 'credit', section: 'B', label: 'Credit Report & Flood Cert', leAmount: 95, cdAmount: 145, note: '0% tolerance (cannot shop)' },
  { id: 'title_settlement', section: 'C', label: 'Title Search & Settlement Agent', leAmount: 1150, cdAmount: 1380, note: '10% bucket if on lender provider list' },
  { id: 'lender_title', section: 'C', label: "Lender's Title Insurance Policy", leAmount: 980, cdAmount: 1120, note: '10% bucket if on lender provider list' },
  { id: 'recording', section: 'E', label: 'Government Recording Fees', leAmount: 240, cdAmount: 290, note: '10% cumulative bucket (Section E)' },
  { id: 'transfer', section: 'E', label: 'Transfer Taxes', leAmount: 0, cdAmount: 0, note: '0% tolerance (statutory tax)' },
  { id: 'prepaids', section: 'FGH', label: 'Prepaids, Escrow & Optional Owner Title', leAmount: 3650, cdAmount: 4100, note: 'Unlimited tolerance (property-driven)' },
];

const PRESETS: Record<string, { label: string; desc: string; loanAmount?: number; fees: Record<string, [number, number]>; onList: boolean }> = {
  violation: {
    label: 'CD Overcharge Audit (+Cure)',
    desc: 'Lender raised Section A/B fees by $590 and Section C/E exceeded 10%',
    onList: true,
    fees: {
      origination: [1295, 1295],
      underwriting: [895, 1195],
      junk: [450, 695],
      points: [0, 0],
      appraisal: [625, 625],
      credit: [95, 145],
      title_settlement: [1150, 1380],
      lender_title: [980, 1120],
      recording: [240, 290],
      transfer: [0, 0],
      prepaids: [3650, 4100],
    },
  },
  junkHeavy: {
    label: 'Junk-Fee Heavy Initial LE',
    desc: 'High stacked Section A lender fees ready to negotiate before locking',
    onList: true,
    fees: {
      origination: [1995, 1995],
      underwriting: [1250, 1250],
      junk: [795, 795],
      points: [0, 0],
      appraisal: [925, 925],
      credit: [140, 140],
      title_settlement: [1450, 1450],
      lender_title: [1100, 1100],
      recording: [250, 250],
      transfer: [0, 0],
      prepaids: [3800, 3800],
    },
  },
  clean: {
    label: 'Clean Zero-Junk LE',
    desc: 'Competitive wholesale/credit-union quote with minimal lender fees',
    onList: true,
    fees: {
      origination: [0, 0],
      underwriting: [795, 795],
      junk: [0, 0],
      points: [0, 0],
      appraisal: [575, 575],
      credit: [65, 65],
      title_settlement: [950, 950],
      lender_title: [850, 850],
      recording: [220, 220],
      transfer: [0, 0],
      prepaids: [3400, 3400],
    },
  },
  escrowSplit: {
    label: '$160k Loan / $14k Closing Split',
    desc: 'Separates $5,500 non-negotiable escrow prepaids from $8,500 (5.3%) lender/title fees',
    loanAmount: 160000,
    onList: true,
    fees: {
      origination: [2400, 2400],
      underwriting: [1350, 1350],
      junk: [795, 795],
      points: [0, 0],
      appraisal: [750, 750],
      credit: [125, 125],
      title_settlement: [1580, 1580],
      lender_title: [1200, 1200],
      recording: [300, 300],
      transfer: [0, 0],
      prepaids: [5500, 5500],
    },
  },
};

function fmt(n: number): string {
  if (!isFinite(n)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

export function TridLoanEstimateAuditor() {
  const [loanAmount, setLoanAmount] = useState(400000);
  const [shoppedFromLenderList, setShoppedFromLenderList] = useState(true);
  const [fees, setFees] = useState<FeeItem[]>(DEFAULT_FEES);
  const [copied, setCopied] = useState(false);

  const updateFee = (id: string, field: 'leAmount' | 'cdAmount', value: number) => {
    const clean = Math.max(0, Number.isFinite(value) ? value : 0);
    setFees((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: clean } : item))
    );
  };

  const applyPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    if (p.loanAmount) setLoanAmount(p.loanAmount);
    setShoppedFromLenderList(p.onList);
    setFees((prev) =>
      prev.map((item) => {
        const pair = p.fees[item.id];
        return pair ? { ...item, leAmount: pair[0], cdAmount: pair[1] } : item;
      })
    );
  };

  const audit = useMemo(() => {
    const bucketFor = (item: FeeItem): ToleranceBucket => {
      if (item.section === 'A' || item.section === 'B' || item.id === 'transfer') {
        return 'zero';
      }
      if (item.id === 'recording') return 'ten';
      if (item.section === 'C') return shoppedFromLenderList ? 'ten' : 'unlimited';
      return 'unlimited';
    };

    let leZero = 0;
    let cdZero = 0;
    let leTen = 0;
    let cdTen = 0;
    let leUnlimited = 0;
    let cdUnlimited = 0;

    let sectionALe = 0;
    let sectionACd = 0;
    let sectionAExPointsLe = 0;
    let junkFeeLe = 0;

    const itemResults = fees.map((item) => {
      const bucket = bucketFor(item);
      const diff = item.cdAmount - item.leAmount;
      if (bucket === 'zero') {
        leZero += item.leAmount;
        cdZero += item.cdAmount;
      } else if (bucket === 'ten') {
        leTen += item.leAmount;
        cdTen += item.cdAmount;
      } else {
        leUnlimited += item.leAmount;
        cdUnlimited += item.cdAmount;
      }

      if (item.section === 'A') {
        sectionALe += item.leAmount;
        sectionACd += item.cdAmount;
        if (item.id !== 'points') sectionAExPointsLe += item.leAmount;
      }
      if (item.id === 'junk') junkFeeLe = item.leAmount;

      return { ...item, bucket, diff };
    });

    const zeroCure = Math.max(0, cdZero - leZero);
    const tenCap = leTen * 1.1;
    const tenCure = Math.max(0, cdTen - tenCap);
    const totalCure = zeroCure + tenCure;

    const totalLe = leZero + leTen + leUnlimited;
    const totalCd = cdZero + cdTen + cdUnlimited;

    const sectionAPct = loanAmount > 0 ? (sectionAExPointsLe / loanAmount) * 100 : 0;
    const flags: { severity: 'high' | 'warn' | 'ok'; title: string; detail: string }[] = [];

    if (zeroCure > 0) {
      flags.push({
        severity: 'high',
        title: `0% Tolerance Violation: ${fmt(zeroCure)} Mandatory Cure`,
        detail:
          'Under 12 CFR § 1026.19(e)(3)(i), Section A, Section B, and transfer taxes cannot increase without a valid Changed Circumstance. Your lender must refund/credit this difference within 60 days of closing.',
      });
    }
    if (tenCure > 0) {
      flags.push({
        severity: 'high',
        title: `10% Cumulative Bucket Exceeded: ${fmt(tenCure)} Cure`,
        detail: `Combined 10%-bucket fees rose from ${fmt(leTen)} to ${fmt(cdTen)}, exceeding the 110% statutory ceiling (${fmt(tenCap)}).`,
      });
    }
    if (sectionAExPointsLe > 1500 || sectionAPct > 0.5) {
      flags.push({
        severity: 'warn',
        title: `Elevated Section A Origination Charges (${fmt(sectionAExPointsLe)} / ${sectionAPct.toFixed(2)}% of loan)`,
        detail:
          'Non-point Section A fees above $1,500 (or >0.50% of loan amount) are above competitive conforming benchmarks. Request a lender credit or fee waiver before rate lock.',
      });
    }
    if (junkFeeLe > 0) {
      flags.push({
        severity: 'warn',
        title: `Line-Item Junk Fee Detected (${fmt(junkFeeLe)})`,
        detail:
          'Admin, Doc Prep, Wire, and Funding fees are discretionary lender markups rather than third-party costs. Ask your loan officer to strip these line items.',
      });
    }

    const appraisalItem = fees.find((f) => f.id === 'appraisal');
    if (appraisalItem && appraisalItem.leAmount > 850) {
      flags.push({
        severity: 'warn',
        title: `Appraisal Fee Above Benchmark (${fmt(appraisalItem.leAmount)})`,
        detail:
          'Standard single-family conventional appraisals typically run $500–$800. Verify whether a rush fee or complex-property surcharge was added.',
      });
    }

    if (flags.length === 0) {
      flags.push({
        severity: 'ok',
        title: 'No TRID Tolerance Violations or Junk-Fee Red Flags',
        detail:
          'All audited fees remain within statutory 0% and 10% tolerances and Section A lender charges sit within competitive 2026 benchmarks.',
      });
    }

    const negotiableTarget = Math.round(
      junkFeeLe + Math.max(0, sectionAExPointsLe - junkFeeLe - 795) * 0.5
    );

    return {
      itemResults,
      leZero,
      cdZero,
      zeroCure,
      leTen,
      cdTen,
      tenCap,
      tenCure,
      leUnlimited,
      cdUnlimited,
      totalLe,
      totalCd,
      totalCure,
      sectionALe,
      sectionACd,
      sectionAExPointsLe,
      negotiableTarget,
      flags,
    };
  }, [fees, loanAmount, shoppedFromLenderList]);

  const scriptText =
    audit.totalCure > 0
      ? `Hi [Loan Officer Name], I audited my Closing Disclosure against my initial Loan Estimate for my ${fmt(loanAmount)} loan under CFPB TRID rules (12 CFR § 1026.19(e)(3)). My 0%-tolerance fees (Sections A/B) moved from ${fmt(audit.leZero)} to ${fmt(audit.cdZero)}, and my 10%-bucket fees moved from ${fmt(audit.leTen)} to ${fmt(audit.cdTen)} (110% cap: ${fmt(audit.tenCap)}). Unless a documented Changed Circumstance applies, please apply a ${fmt(audit.totalCure)} TRID tolerance cure credit before closing.`
      : `Hi [Loan Officer Name], thanks for sending the Loan Estimate for my ${fmt(loanAmount)} loan. I noticed ${fmt(audit.sectionAExPointsLe)} in Section A lender charges (including ${fmt(fees.find((f) => f.id === 'junk')?.leAmount ?? 0)} in admin/junk fees). I am comparing quotes with lenders charging $0–$795 total in Section A. If you can waive or credit ${fmt(Math.max(450, audit.negotiableTarget))} in Section A lender fees, I am ready to lock with your team today.`;

  useEffect(() => {
    const primaryAmount =
      audit.totalCure > 0
        ? `${fmt(audit.totalCure)} Mandatory TRID Cure`
        : `${fmt(Math.max(450, audit.negotiableTarget))} Section A Negotiation Target`;

    saveMatrixSnapshot({
      site: 'ratefig',
      tool: 'TRID Loan Estimate Auditor',
      headline: `Mortgage Loan Estimate & TRID Tolerance Audit (${fmt(loanAmount)})`,
      statute: 'CFPB Regulation Z (12 CFR § 1026.19(e)(3))',
      amount: primaryAmount,
      rows: [
        ['Loan Amount', fmt(loanAmount)],
        ['0% Tolerance Bucket (LE -> CD)', `${fmt(audit.leZero)} -> ${fmt(audit.cdZero)}`],
        ['0% Mandatory Cure', fmt(audit.zeroCure)],
        ['10% Bucket (LE -> CD / 110% Cap)', `${fmt(audit.leTen)} -> ${fmt(audit.cdTen)} (Cap ${fmt(audit.tenCap)})`],
        ['10% Mandatory Cure', fmt(audit.tenCure)],
        ['Total Mandatory TRID Cure', fmt(audit.totalCure)],
        ['Section A Ex-Points Fees', fmt(audit.sectionAExPointsLe)],
        ['Lender SSPL List Used', shoppedFromLenderList ? 'Yes (10% Cap Applies)' : 'No (Unlimited)'],
      ],
      letterParagraph: scriptText,
    });
  }, [audit, loanAmount, shoppedFromLenderList, scriptText]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const bucketBadge = (b: ToleranceBucket) => {
    if (b === 'zero') {
      return (
        <span className="inline-block rounded-full bg-danger/10 px-2.5 py-0.5 text-xs font-semibold text-danger">
          0% Cap
        </span>
      );
    }
    if (b === 'ten') {
      return (
        <span className="inline-block rounded-full bg-warning/20 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
          10% Cap
        </span>
      );
    }
    return (
      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
        Unlimited
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {Object.entries(PRESETS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              title={p.desc}
              className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors"
            >
              Preset: {p.label}
            </button>
          ))}
        </div>
        <PrintButton label="Print TRID Audit" />
      </div>

      <div className="print-section space-y-6">
        {/* Top Controls + Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border space-y-4">
            <h2 className="text-lg font-semibold text-text">Loan &amp; Shopping Context</h2>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1.5">
                Loan Amount ($)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-8 pr-4 py-2.5 border border-border rounded-lg text-base focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-medium text-text-muted mb-2">
                Section C Provider Selection
              </label>
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 p-3 rounded-lg border border-border cursor-pointer hover:bg-background">
                  <input
                    type="radio"
                    name="sspl"
                    checked={shoppedFromLenderList}
                    onChange={() => setShoppedFromLenderList(true)}
                    className="mt-1"
                  />
                  <span className="text-xs text-text leading-relaxed">
                    <strong>Used Lender&apos;s Written List (SSPL):</strong> Section C title &amp; settlement fees stay inside the <strong>10% cumulative tolerance</strong> bucket.
                  </span>
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded-lg border border-border cursor-pointer hover:bg-background">
                  <input
                    type="radio"
                    name="sspl"
                    checked={!shoppedFromLenderList}
                    onChange={() => setShoppedFromLenderList(false)}
                    className="mt-1"
                  />
                  <span className="text-xs text-text leading-relaxed">
                    <strong>Picked Own Off-List Provider:</strong> Section C shifts to <strong>unlimited tolerance</strong> (no lender cap if you shop independently).
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6 border border-border flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-text mb-4">TRID Statutory Audit Verdict</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                <div className="bg-primary/5 rounded-lg p-4 text-center">
                  <p className="text-xs text-text-muted mb-1">Initial LE Total</p>
                  <p className="text-xl font-bold text-primary">{fmt(audit.totalLe)}</p>
                </div>
                <div className="bg-secondary/5 rounded-lg p-4 text-center">
                  <p className="text-xs text-text-muted mb-1">Closing Disclosure</p>
                  <p className="text-xl font-bold text-secondary">{fmt(audit.totalCd)}</p>
                </div>
                <div className={`rounded-lg p-4 text-center ${audit.totalCure > 0 ? 'bg-danger/10' : 'bg-success/10'}`}>
                  <p className="text-xs text-text-muted mb-1">Statutory Cure Owed</p>
                  <p className={`text-xl font-bold ${audit.totalCure > 0 ? 'text-danger' : 'text-success'}`}>
                    {fmt(audit.totalCure)}
                  </p>
                </div>
                <div className="bg-warning/10 rounded-lg p-4 text-center">
                  <p className="text-xs text-text-muted mb-1">Section A Target Cut</p>
                  <p className="text-xl font-bold text-amber-800">{fmt(audit.negotiableTarget)}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-border bg-background p-3">
                <div className="font-semibold text-text">0% Tolerance Bucket</div>
                <div className="mt-1 text-text-muted">
                  LE: <strong>{fmt(audit.leZero)}</strong> &rarr; CD: <strong>{fmt(audit.cdZero)}</strong>
                </div>
                <div className={`mt-1 font-semibold ${audit.zeroCure > 0 ? 'text-danger' : 'text-success'}`}>
                  {audit.zeroCure > 0 ? `Over by ${fmt(audit.zeroCure)} (Cure Required)` : 'Compliant ($0 overage)'}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <div className="font-semibold text-text">10% Cumulative Bucket</div>
                <div className="mt-1 text-text-muted">
                  LE: {fmt(audit.leTen)} (Max: <strong>{fmt(audit.tenCap)}</strong>) &rarr; CD: <strong>{fmt(audit.cdTen)}</strong>
                </div>
                <div className={`mt-1 font-semibold ${audit.tenCure > 0 ? 'text-danger' : 'text-success'}`}>
                  {audit.tenCure > 0 ? `Over 110% cap by ${fmt(audit.tenCure)}` : 'Within 10% tolerance'}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <div className="font-semibold text-text">Unlimited Tolerance</div>
                <div className="mt-1 text-text-muted">
                  LE: <strong>{fmt(audit.leUnlimited)}</strong> &rarr; CD: <strong>{fmt(audit.cdUnlimited)}</strong>
                </div>
                <div className="mt-1 text-text-muted">Prepaids, escrow &amp; off-list shops</div>
              </div>
            </div>
          </div>
        </div>

        {/* Fee Line-Item Table */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-semibold text-text">
              Loan Estimate (LE) vs. Closing Disclosure (CD) Line-Item Auditor
            </h2>
            <span className="text-xs text-text-muted">
              Edit any dollar value to test your own Loan Estimate or Closing Disclosure
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-background text-left">
                  <th className="px-3 py-3 font-semibold text-text-muted border-b">Sec</th>
                  <th className="px-3 py-3 font-semibold text-text-muted border-b">Fee Line Item</th>
                  <th className="px-3 py-3 font-semibold text-text-muted border-b">TRID Cap</th>
                  <th className="px-3 py-3 font-semibold text-text-muted border-b text-right">Initial LE ($)</th>
                  <th className="px-3 py-3 font-semibold text-text-muted border-b text-right">Closing Disclosure ($)</th>
                  <th className="px-3 py-3 font-semibold text-text-muted border-b text-right">Change</th>
                </tr>
              </thead>
              <tbody>
                {audit.itemResults.map((item) => (
                  <tr key={item.id} className="hover:bg-background/60 transition-colors">
                    <td className="px-3 py-2.5 border-b font-bold text-primary">{item.section}</td>
                    <td className="px-3 py-2.5 border-b">
                      <div className="font-medium text-text">{item.label}</div>
                      <div className="text-xs text-text-muted">{item.note}</div>
                    </td>
                    <td className="px-3 py-2.5 border-b">{bucketBadge(item.bucket)}</td>
                    <td className="px-3 py-2.5 border-b text-right">
                      <input
                        type="number"
                        min={0}
                        step={25}
                        aria-label={`${item.label} Initial LE`}
                        value={item.leAmount}
                        onChange={(e) => updateFee(item.id, 'leAmount', Number(e.target.value))}
                        className="w-28 text-right px-2.5 py-1.5 border border-border rounded-md text-sm"
                      />
                    </td>
                    <td className="px-3 py-2.5 border-b text-right">
                      <input
                        type="number"
                        min={0}
                        step={25}
                        aria-label={`${item.label} Closing Disclosure`}
                        value={item.cdAmount}
                        onChange={(e) => updateFee(item.id, 'cdAmount', Number(e.target.value))}
                        className="w-28 text-right px-2.5 py-1.5 border border-border rounded-md text-sm"
                      />
                    </td>
                    <td
                      className={`px-3 py-2.5 border-b text-right font-semibold ${
                        item.diff > 0
                          ? item.bucket === 'zero'
                            ? 'text-danger'
                            : 'text-amber-700'
                          : item.diff < 0
                            ? 'text-success'
                            : 'text-text-muted'
                      }`}
                    >
                      {item.diff > 0 ? `+${fmt(item.diff)}` : fmt(item.diff)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Red Flags & Negotiation Script */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border space-y-3">
            <h3 className="text-base font-semibold text-text">Audit Findings &amp; Junk-Fee Alerts</h3>
            {audit.flags.map((f, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
                  f.severity === 'high'
                    ? 'bg-danger/5 border-danger/30 text-text'
                    : f.severity === 'warn'
                      ? 'bg-warning/10 border-warning/30 text-text'
                      : 'bg-success/10 border-success/30 text-text'
                }`}
              >
                <div className="font-bold mb-1">{f.title}</div>
                <div className="text-text-muted">{f.detail}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-border flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-text">
                  CFPB-Backed Lender Dispute / Fee-Waiver Script
                </h3>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-lg border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/5 print:hidden"
                >
                  {copied ? 'Copied!' : 'Copy Email Script'}
                </button>
              </div>
              <div className="rounded-lg bg-background border border-border p-4 text-sm text-text leading-relaxed italic">
                {scriptText}
              </div>
            </div>
            <p className="text-xs text-text-muted mt-3">
              Note: A lender may only raise 0%-bucket or 10%-bucket fees above tolerance limits if they issue a revised Loan Estimate within 3 business days of a documented Changed Circumstance (12 CFR § 1026.19(e)(3)(iv)).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
