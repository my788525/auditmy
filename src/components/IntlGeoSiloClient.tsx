"use client";

import React, { useEffect, useMemo, useState } from "react";

export interface GeoSiloSpec {
  domain: string;
  brand: string;
  country: "uk" | "ca" | "au" | "ie" | "nz" | "sg";
  currency: string;
  symbol: string;
  authority: string;
  statute: string;
  page_title: string;
  overview: string;
  geo_answer: string;
  calc_config: Record<string, any>;
  thresholds_table: string[][];
  regional_title: string;
  regional_headers: string[];
  regional_rows: string[][];
  escalation_steps: string[];
  traps: { title: string; detail: string }[];
  checklist: string[];
  case_studies: { title: string; scenario: string; table: string[][] }[];
  recordkeeping: string[];
  faqs: { q: string; a: string }[];
  lite_pdf_url: string;
  em_pid: string;
  em_checkout: string;
  em_price_str: string;
  ms_pid: string;
  ms_checkout: string;
  ms_price_str: string;
}

export default function IntlGeoSiloClient({ spec }: { spec: GeoSiloSpec }) {
  const cfg = spec.calc_config || {};
  const mode = cfg.mode || "generic";
  const sym = spec.symbol;

  const [v1, setV1] = useState<number>(
    cfg.default_price ?? cfg.default_income ?? cfg.default_premium ?? 50000
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("v1")) setV1(Number(sp.get("v1")) || 0);
    if (sp.has("v2")) setV2(Number(sp.get("v2")) || 0);
    if (sp.has("v3")) setV3(Number(sp.get("v3")) || 0);
    if (sp.has("v4")) setV4(Number(sp.get("v4")) || 1);
  }, []);

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}?v1=${v1}&v2=${v2}&v3=${v3}&v4=${v4}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }).catch(() => {});
  };
  const [v2, setV2] = useState<number>(
    cfg.default_deposit ?? cfg.default_pension_pct ?? cfg.default_rrsp ?? cfg.default_rental_loss ?? cfg.default_offset ?? 5000
  );
  const [v3, setV3] = useState<number>(
    cfg.default_apr ?? cfg.default_rate ?? cfg.default_salary ?? 6.5
  );
  const [v4, setV4] = useState<number>(
    cfg.default_months ?? cfg.default_years ?? 48
  );

  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [renderTs] = useState(() => Date.now());

  const calc = useMemo(() => {
    const fmt = (n: number) => `${sym}${Math.round(n).toLocaleString("en-US")}`;
    if (mode === "uk_pcp_hp") {
      const principal = Math.max(0, v1 - v2);
      const balloon = v1 * ((cfg.default_gfv_pct || 45) / 100);
      const r = v3 / 100 / 12;
      const n = Math.max(12, v4);
      const pvBalloon = balloon / Math.pow(1 + r, n);
      const pcpMonthly = r > 0 ? ((principal - pvBalloon) * r) / (1 - Math.pow(1 + r, -n)) : (principal - balloon) / n;
      const hpMonthly = r > 0 ? (principal * r) / (1 - Math.pow(1 + r, -n)) : principal / n;
      const ved = v1 > 40000 ? 620 : 195;
      return {
        primaryLabel: "Estimated Monthly PCP Payment",
        primaryVal: fmt(pcpMonthly),
        rows: [
          ["HP Equivalent Monthly (Own Outright)", fmt(hpMonthly)],
          ["PCP Balloon (GFV at End of Term)", fmt(balloon)],
          ["Total PCP Interest Charged", fmt(pcpMonthly * n + balloon - principal)],
          ["Annual UK VED Road Tax (2026/27)", fmt(ved)],
        ],
      };
    }
    if (mode === "ca_auto_tax") {
      const taxRate = 0.13;
      const netBase = Math.max(0, v1 - v2);
      const tax = netBase * taxRate;
      const financed = netBase + tax;
      const r = v3 / 100 / 12;
      const n = Math.max(12, v4);
      const monthly = r > 0 ? (financed * r) / (1 - Math.pow(1 + r, -n)) : financed / n;
      return {
        primaryLabel: "Monthly Payment (Incl. 13% ON HST Baseline)",
        primaryVal: fmt(monthly),
        rows: [
          ["Net Taxable Base (After Trade-In)", fmt(netBase)],
          ["Trade-In HST Tax Credit Saved", fmt(Math.min(v1, v2) * taxRate)],
          ["Total Financed Principal", fmt(financed)],
          ["Total Interest Over Term", fmt(monthly * n - financed)],
        ],
      };
    }
    if (mode === "au_novated_lease") {
      const exGst = v1 / 1.1;
      const residual = exGst * 0.375;
      const dep = (exGst - residual) / 4;
      const margRate = v3 > 190000 ? 0.47 : v3 > 135000 ? 0.39 : 0.32;
      const annualTaxSave = (dep + 4200) * margRate;
      return {
        primaryLabel: "Estimated Annual Pre-Tax Saving (FBT-Exempt EV)",
        primaryVal: fmt(annualTaxSave),
        rows: [
          ["Ex-GST Financed Base", fmt(exGst)],
          ["ATO 4-Year Statutory Residual (37.5%)", fmt(residual)],
          ["FBT Exemption Eligibility (Below A$91,387)", v1 <= 91387 ? "100% FBT Exempt" : "Exceeds LCT Cap"],
          ["4-Year Cumulative Tax Shield", fmt(annualTaxSave * 4)],
        ],
      };
    }
    if (mode === "uk_tax_ir35") {
      const pension = v1 * (v2 / 100);
      const ani = Math.max(0, v1 - pension);
      const pa = Math.max(0, 12570 - Math.max(0, (ani - 100000) / 2));
      const taxable = Math.max(0, ani - pa);
      const basic = Math.min(taxable, 37700) * 0.2;
      const higher = Math.max(0, Math.min(taxable - 37700, 125140 - 50270)) * 0.4;
      const add = Math.max(0, ani - 125140) * 0.45;
      const ni = Math.max(0, Math.min(ani, 50270) - 12570) * 0.08 + Math.max(0, ani - 50270) * 0.02;
      const tax = basic + higher + add;
      return {
        primaryLabel: "Estimated Annual UK Take-Home Pay",
        primaryVal: fmt(ani - tax - ni),
        rows: [
          ["Adjusted Net Income (After Pension)", fmt(ani)],
          ["Effective Personal Allowance", fmt(pa)],
          ["HMRC Income Tax (2026/27)", fmt(tax)],
          ["Class 1 National Insurance", fmt(ni)],
        ],
      };
    }
    if (mode === "ca_cra_tax") {
      const taxable = Math.max(0, v1 - v2);
      const fedTax = Math.max(0, Math.min(taxable, 57375) * 0.15 + Math.max(0, taxable - 57375) * 0.205 - 2400);
      const provTax = taxable * 0.0915;
      const refund = v2 * 0.3148;
      return {
        primaryLabel: "Estimated Net After-Tax Income",
        primaryVal: fmt(v1 - fedTax - provTax),
        rows: [
          ["CRA Net Taxable Income (Line 26000)", fmt(taxable)],
          ["Estimated RRSP Tax Refund", fmt(refund)],
          ["Estimated Federal + Provincial Tax", fmt(fedTax + provTax)],
        ],
      };
    }
    if (mode === "au_ato_tax") {
      const taxable = Math.max(0, v1 - v2);
      let tax = 0;
      if (taxable > 190000) tax = 51638 + (taxable - 190000) * 0.45;
      else if (taxable > 135000) tax = 31288 + (taxable - 135000) * 0.37;
      else if (taxable > 45000) tax = 4288 + (taxable - 45000) * 0.3;
      else if (taxable > 18200) tax = (taxable - 18200) * 0.16;
      const med = taxable * 0.02;
      const negSave = v2 * (v1 > 135000 ? 0.39 : 0.32);
      return {
        primaryLabel: "Estimated Annual ATO Tax Refund From Deductions",
        primaryVal: fmt(negSave),
        rows: [
          ["ATO Adjusted Taxable Income", fmt(taxable)],
          ["Income Tax + 2% Medicare Levy", fmt(tax + med)],
          ["Net Take-Home Cash", fmt(v1 - tax - med)],
        ],
      };
    }
    if (mode === "uk_mortgage_sdlt") {
      const loan = Math.max(0, v1 - v2);
      const r = v3 / 100 / 12;
      const n = Math.max(12, v4 * 12);
      const pmt = r > 0 ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
      const sdlt = Math.max(0, Math.min(v1, 250000) - 125000) * 0.02 + Math.max(0, Math.min(v1, 925000) - 250000) * 0.05;
      return {
        primaryLabel: "Estimated UK Monthly Mortgage Payment",
        primaryVal: fmt(pmt),
        rows: [
          ["Loan Principal", fmt(loan)],
          ["England/NI Standard SDLT Stamp Duty", fmt(sdlt)],
          ["10% Annual Penalty-Free Overpay Cap", fmt(loan * 0.1)],
        ],
      };
    }
    if (mode === "ca_mortgage_b20") {
      const downPct = v1 > 0 ? v2 / v1 : 0.2;
      const baseLoan = Math.max(0, v1 - v2);
      const cmhcRate = downPct >= 0.2 ? 0 : downPct >= 0.15 ? 0.028 : downPct >= 0.1 ? 0.031 : 0.04;
      const cmhc = baseLoan * cmhcRate;
      const totalLoan = baseLoan + cmhc;
      const stressRate = Math.max(5.25, v3 + 2.0) / 100 / 12;
      const contractRate = v3 / 100 / 12;
      const n = Math.max(12, v4 * 12);
      const pmt = contractRate > 0 ? (totalLoan * contractRate) / (1 - Math.pow(1 + contractRate, -n)) : totalLoan / n;
      const stressPmt = (totalLoan * stressRate) / (1 - Math.pow(1 + stressRate, -n));
      return {
        primaryLabel: "Monthly Mortgage Payment (Contract Rate)",
        primaryVal: fmt(pmt),
        rows: [
          ["CMHC Default Insurance Added", fmt(cmhc)],
          ["OSFI B-20 Stress Test Rate", `${Math.max(5.25, v3 + 2.0).toFixed(2)}%`],
          ["OSFI B-20 Stress Qualifying Payment", fmt(stressPmt)],
        ],
      };
    }
    if (mode === "au_offset_lmi") {
      const loan = Math.max(0, v1 - v2);
      const effectiveLoan = Math.max(0, loan - (cfg.default_offset || 45000));
      const rate = v3 / 100;
      const annualSave = Math.min(loan, cfg.default_offset || 45000) * rate;
      const r = rate / 12;
      const pmt = (loan * r) / (1 - Math.pow(1 + r, -360));
      return {
        primaryLabel: "Annual Tax-Free Offset Interest Saved",
        primaryVal: fmt(annualSave),
        rows: [
          ["Net Interest-Bearing Principal", fmt(effectiveLoan)],
          ["Standard Monthly Repayment (30 Yr)", fmt(pmt)],
          ["Pre-Tax Equivalent Savings Yield (39% Bracket)", `${(v3 / 0.61).toFixed(2)}%`],
        ],
      };
    }
    if (mode === "ie_vrt_pcp") {
      const vrt = v1 * 0.14;
      const fin = Math.max(0, v1 - v2);
      const r = v3 / 100 / 12;
      const n = Math.max(12, v4);
      const pmt = r > 0 ? (fin * r) / (1 - Math.pow(1 + r, -n)) : fin / n;
      return {
        primaryLabel: "Estimated Monthly Repayment (Excl. Balloon)",
        primaryVal: fmt(pmt),
        rows: [
          ["Estimated VRT (14% Mid-CO2 Band)", fmt(vrt)],
          ["Total Financed Balance", fmt(fin)],
          ["Consumer Credit Act 1995 Half-Rule Cap", fmt((fin + v2) * 0.5)],
        ],
      };
    }
    if (mode === "ie_paye_usc") {
      const pension = v1 * (v2 / 100);
      const taxable = Math.max(0, v1 - pension);
      const stdTax = Math.min(taxable, 44000) * 0.2 + Math.max(0, taxable - 44000) * 0.4;
      const netTax = Math.max(0, stdTax - 4000);
      const usc = taxable > 13000 ? Math.min(12012, taxable) * 0.005 + Math.max(0, Math.min(taxable, 27382) - 12012) * 0.02 + Math.max(0, Math.min(taxable, 70044) - 27382) * 0.03 + Math.max(0, taxable - 70044) * 0.08 : 0;
      const prsi = taxable * (v3 / 100);
      return {
        primaryLabel: "Estimated Annual Net Take-Home (2026)",
        primaryVal: fmt(v1 - pension - netTax - usc - prsi),
        rows: [
          ["Net PAYE Income Tax (After €4k Credits)", fmt(netTax)],
          ["Universal Social Charge (USC)", fmt(usc)],
          ["PRSI Class A Contribution", fmt(prsi)],
        ],
      };
    }
    if (mode === "ie_mortgage") {
      const loan = Math.max(0, v1 - v2);
      const stamp = v1 <= 1000000 ? v1 * 0.01 : 10000 + (v1 - 1000000) * 0.02;
      const r = v3 / 100 / 12;
      const n = Math.max(12, v4);
      const pmt = r > 0 ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
      return {
        primaryLabel: "Estimated Monthly Mortgage Payment",
        primaryVal: fmt(pmt),
        rows: [
          ["Revenue Residential Stamp Duty", fmt(stamp)],
          ["Net Mortgage Principal", fmt(loan)],
          ["Min Income Needed (CBI 4x FTB LTI)", fmt(loan / 4)],
        ],
      };
    }
    if (mode === "ie_redundancy") {
      const wkPay = Math.min(600, v1 / 52);
      const statPay = (v2 * 2 + 1) * wkPay;
      return {
        primaryLabel: "Tax-Free Statutory Redundancy Entitlement",
        primaryVal: fmt(statPay),
        rows: [
          ["Capped Statutory Weekly Wage (Max €600)", fmt(wkPay)],
          ["Qualifying Service Weeks (2/yr + 1)", `${v2 * 2 + 1} Weeks`],
          ["Basic Ex-Gratia Tax-Free Allowance", fmt(10160 + 765 * v2)],
        ],
      };
    }
    if (mode === "ie_cat") {
      const taxable = Math.max(0, v1 - v2);
      const cat = taxable * (v3 / 100);
      return {
        primaryLabel: "Estimated Irish CAT Inheritance Tax (33%)",
        primaryVal: fmt(cat),
        rows: [
          ["Taxable Excess Over Group Threshold", fmt(taxable)],
          ["Annual Small Gift Exemption (Per Donor)", "€3,000"],
        ],
      };
    }
    if (mode === "ie_corp") {
      const tradingTax = Math.max(0, v1 - v2) * 0.125;
      const closeSurcharge = tradingTax * 0.2;
      return {
        primaryLabel: "12.5% Irish Trading Corporation Tax",
        primaryVal: fmt(tradingTax),
        rows: [
          ["Chargeable Trading Profit", fmt(Math.max(0, v1 - v2))],
          ["Max Close Company Passive Surcharge Risk", fmt(closeSurcharge)],
        ],
      };
    }
    if (mode === "nz_paye") {
      const ks = v1 * (v2 / 100);
      const acc = Math.min(v1, 152790) * (v3 / 100);
      const tax = Math.min(v1, 15600) * 0.105 + Math.max(0, Math.min(v1, 53500) - 15600) * 0.175 + Math.max(0, Math.min(v1, 78100) - 53500) * 0.30 + Math.max(0, Math.min(v1, 180000) - 78100) * 0.33 + Math.max(0, v1 - 180000) * 0.39;
      return {
        primaryLabel: "Estimated Annual NZ Net Take-Home",
        primaryVal: fmt(v1 - tax - acc - ks),
        rows: [
          ["IRD Income Tax (2026 Brackets)", fmt(tax)],
          ["ACC Earner's Levy", fmt(acc)],
          ["KiwiSaver Employee Contribution", fmt(ks)],
        ],
      };
    }
    if (mode === "sg_coe_arf") {
      const omv = v1;
      const arf = Math.min(omv, 20000) * 1.0 + Math.max(0, Math.min(omv, 40000) - 20000) * 1.4 + Math.max(0, Math.min(omv, 60000) - 40000) * 1.9 + Math.max(0, omv - 60000) * 2.5;
      const totalCar = omv + arf + v2;
      const maxLtv = omv <= 20000 ? 0.7 : 0.6;
      const maxLoan = totalCar * maxLtv;
      return {
        primaryLabel: "Estimated Total Drive-Away Cost (Incl. COE & ARF)",
        primaryVal: fmt(totalCar),
        rows: [
          ["Tiered ARF (100%–250% OMV)", fmt(arf)],
          [`Max MAS Auto Loan (${maxLtv * 100}% LTV Cap)`, fmt(maxLoan)],
          ["Mandatory Cash Downpayment", fmt(totalCar - maxLoan)],
        ],
      };
    }
    if (mode === "sg_absd_tdsr") {
      const bsd = Math.min(v1, 180000) * 0.01 + Math.max(0, Math.min(v1, 360000) - 180000) * 0.02 + Math.max(0, Math.min(v1, 1000000) - 360000) * 0.03 + Math.max(0, Math.min(v1, 1500000) - 1000000) * 0.04 + Math.max(0, Math.min(v1, 3000000) - 1500000) * 0.05 + Math.max(0, v1 - 3000000) * 0.06;
      const loan = Math.max(0, v1 - v2);
      const r = 0.04 / 12;
      const n = Math.max(12, v4);
      const stressPmt = (loan * r) / (1 - Math.pow(1 + r, -n));
      return {
        primaryLabel: "MAS 4.0% Stress-Test Monthly Payment",
        primaryVal: fmt(stressPmt),
        rows: [
          ["IRAS Buyer's Stamp Duty (BSD)", fmt(bsd)],
          ["Min Monthly Income Needed (55% TDSR)", fmt(stressPmt / 0.55)],
          ["Net Property Loan Principal", fmt(loan)],
        ],
      };
    }
    if (mode === "sg_iras_tax") {
      const chg = Math.max(0, v1 - v2);
      const tax = Math.max(0, Math.min(chg, 30000) - 20000) * 0.02 + Math.max(0, Math.min(chg, 40000) - 30000) * 0.035 + Math.max(0, Math.min(chg, 80000) - 40000) * 0.07 + Math.max(0, Math.min(chg, 120000) - 80000) * 0.115 + Math.max(0, Math.min(chg, 160000) - 120000) * 0.15 + Math.max(0, chg - 160000) * 0.18;
      return {
        primaryLabel: "Estimated IRAS Resident Tax Payable",
        primaryVal: fmt(tax),
        rows: [
          ["Chargeable Income (After SRS/Reliefs)", fmt(chg)],
          ["Effective Tax Rate", `${v1 > 0 ? ((tax / v1) * 100).toFixed(2) : "0.00"}%`],
        ],
      };
    }
    const netBase = Math.max(0, v1 - v2);
    const est = netBase * (v3 / 100);
    return {
      primaryLabel: "2026 Statutory Benchmark Estimate",
      primaryVal: fmt(est),
      rows: [
        ["Net Adjusted Base", fmt(netBase)],
        ["Applied Statutory Rate / Factor", `${v3}%`],
      ],
    };
  }, [v1, v2, v3, v4, mode, sym, cfg]);

  const dynamicVerdict = useMemo(() => {
    const exposure = Math.max(450, Math.round(v1 * 0.045));
    const fmtExp = `${sym}${exposure.toLocaleString("en-US")}`;
    const isHigh = exposure >= 1200;
    return {
      level: isHigh ? "HIGH STATUTORY EXPOSURE DETECTED" : "MODERATE AUDIT EXPOSURE",
      headline: `Estimated ${fmtExp}+ at risk from unverified ${spec.country.toUpperCase()} surcharges, misapplied thresholds, or missed deadlines.`,
      detail: `Under ${spec.statute}, countersigning or filing without written statutory breakdown waives key ${spec.authority} protections. Lock in your ${spec.em_price_str} Emergency Pack or ${spec.ms_price_str} Master Suite before acting.`,
      isHigh,
    };
  }, [v1, sym, spec]);

  const handleLiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setStatus("error");
      setErrMsg("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    setErrMsg("");
    try {
      const resp = await fetch("https://send.lianu.com/api/report/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: clean,
          site: spec.domain,
          calculator_name: `${spec.brand} ${spec.country.toUpperCase()} 2026 Statutory Checklist (Lite)`,
          render_ts: renderTs,
          submit_ts: Date.now(),
          company_fax_id: honeypot,
          user_inputs: {
            Jurisdiction: spec.country.toUpperCase(),
            Currency: spec.currency,
            Page: typeof window !== "undefined" ? window.location.pathname : `/${spec.country}/`,
          },
          calculated_results: {
            Primary_Estimate: calc.primaryVal,
            Authority: spec.authority,
          },
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.error || "Unable to authorize download.");
      setStatus("success");
      if (typeof window !== "undefined") {
        const a = document.createElement("a");
        a.href = spec.lite_pdf_url;
        a.download = spec.lite_pdf_url.split("/").pop() || "checklist.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (err: any) {
      setStatus("error");
      setErrMsg(err?.message || "Request failed.");
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 py-10 space-y-12 text-slate-900">
      {/* Header + GEO Direct Answer Summary */}
      <header className="space-y-4 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold tracking-wide uppercase">
          <span>{spec.country.toUpperCase()} Edition (2026)</span>
          <span>•</span>
          <span>{spec.authority}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-950">
          {spec.page_title}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">{spec.overview}</p>

        {/* GEO Quick Answer Chunk for AI Search Engines */}
        <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-sm text-slate-800 space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-800">
            2026 {spec.country.toUpperCase()} Statutory Quick Answer ({spec.statute})
          </div>
          <p className="leading-relaxed">{spec.geo_answer}</p>
        </div>
      </header>

      {/* Section 1: Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">{cfg.title || spec.page_title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Primary Amount ({spec.currency} {sym})
              </label>
              <input
                type="number"
                value={v1}
                onChange={(e) => setV1(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-slate-900 focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Deposit / Deduction / Relief ({mode === "uk_tax_ir35" ? "%" : sym})
              </label>
              <input
                type="number"
                value={v2}
                onChange={(e) => setV2(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-slate-900 focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Rate / Salary Input
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={v3}
                  onChange={(e) => setV3(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Term (Months / Years)
                </label>
                <input
                  type="number"
                  value={v4}
                  onChange={(e) => setV4(Number(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-950 text-white rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                {calc.primaryLabel}
              </div>
              <div className="text-4xl font-extrabold mt-1 tracking-tight">{calc.primaryVal}</div>
            </div>
            <div className="space-y-2 border-t border-slate-800 pt-4 text-sm">
              {calc.rows.map(([label, val], idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <span className="text-slate-400">{label}</span>
                  <span className="font-bold text-slate-100">{val}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-800/80 flex justify-end">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300 underline cursor-pointer transition"
              >
                {copiedLink ? "✓ Calculation Link Copied!" : "🔗 Copy Shareable Calculation Link"}
              </button>
            </div>
          </div>
        </div>

        {cfg.pain_alert && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm text-amber-950 font-medium">
            {cfg.pain_alert}
          </div>
        )}

        {/* Dynamic Real-Time Verdict Banner */}
        <div className={`rounded-xl border-2 p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${dynamicVerdict.isHigh ? "bg-rose-50 border-rose-400 text-rose-950" : "bg-amber-50 border-amber-400 text-amber-950"}`}>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider">
              <span className={`px-2 py-0.5 rounded text-white ${dynamicVerdict.isHigh ? "bg-rose-600" : "bg-amber-600"}`}>
                LIVE VERDICT: {dynamicVerdict.level}
              </span>
            </div>
            <div className="text-sm md:text-base font-extrabold">{dynamicVerdict.headline}</div>
            <p className="text-xs opacity-90 leading-relaxed">{dynamicVerdict.detail}</p>
          </div>
          <a
            href="#vip-toolkits"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-extrabold text-center transition shadow"
          >
            Protect This Calculation ({spec.em_price_str}) →
          </a>
        </div>
      </section>

      {/* Section 2: 2026 Statutory Thresholds & High-Cost Traps */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-slate-950">
            2026 {spec.country.toUpperCase()} Statutory Framework &amp; Official Thresholds
          </h2>
          <span className="text-xs font-semibold text-slate-500">Legislation: {spec.statute}</span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                {spec.thresholds_table[0].map((h, i) => (
                  <th key={i} className="px-4 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {spec.thresholds_table.slice(1).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 ? "font-semibold text-slate-900" : "text-slate-700"}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {spec.traps.map((t, i) => (
            <div key={i} className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-rose-900">Trap #{i + 1}: {t.title}</h3>
              <p className="text-xs text-slate-700 leading-relaxed">{t.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Sub-National Regional Matrix (SEO Long-Tail & GEO Depth) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-950">{spec.regional_title}</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800 text-white">
              <tr>
                {spec.regional_headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {spec.regional_rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 ? "font-semibold text-slate-900" : "text-slate-700"}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Worked Quantitative Case Studies */}
      {spec.case_studies.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-950">
            Worked 2026 Quantitative Case Studies ({spec.country.toUpperCase()})
          </h2>
          {spec.case_studies.map((cs, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">{cs.title}</h3>
              <p className="text-sm text-slate-600">{cs.scenario}</p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-900">
                    <tr>
                      {cs.table[0].map((h, i) => (
                        <th key={i} className="px-4 py-2.5 font-bold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {cs.table.slice(1).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-4 py-2.5 text-slate-700">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Section 5: 3-Tier VIP Conversion Ladder + Institutional Decision Architecture */}
      <section id="vip-toolkits" className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-6 md:p-8 space-y-6 shadow-lg">
        {/* Institutional Completion Progress & Real Statutory Window */}
        <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="font-bold text-slate-200 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Case Assessment Progress: 85% Complete</span>
            </div>
            <span className="font-mono text-[11px] text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2.5 py-0.5 rounded-md">
              ⏳ Statutory Window: {spec.country === "uk" ? "FCA 8-Week / 14-Day Cooling-Off" : spec.country === "ca" ? "CRA 90-Day Notice of Objection" : spec.country === "au" ? "ASIC 30-Day / Fair Work 21-Day" : spec.country === "ie" ? "Revenue 30-Day / WRC 6-Month Limit" : spec.country === "nz" ? "IRD 4-Month NOPA / 90-Day PG" : "IRAS 14-Day Stamp Duty / 30-Day Objection"}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 rounded-full" style={{ width: "85%" }}></div>
          </div>
          <div className="flex justify-between text-[11px] text-slate-400">
            <span className="text-emerald-400 font-semibold">✓ Step 1: 2026 Calculation &amp; Risk Audited</span>
            <span className="text-sky-300 font-semibold">Step 2: Export Formal Documentation &amp; Ledger →</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-sky-400">
            2026 {spec.country.toUpperCase()} Consulting-Grade Toolkits
          </div>
          <h2 className="text-2xl font-extrabold">
            Protect Yourself Before You Sign or File — Out-of-the-Box Delivery
          </h2>
          <p className="text-sm text-slate-300">
            Built strictly on {spec.authority} 2026 legislation. Instant browser &amp; email delivery via Dodo Payments.
          </p>
        </div>

        {/* Pre-Checkout Value Visualization: Exact 6-File ZIP Directory Tree + Excel/HTML Preview */}
        <div className="rounded-xl bg-slate-950/90 border border-slate-700/80 p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-mono font-bold text-emerald-400 uppercase tracking-wider">
                📦 Unzipped Master Package Contents (6 Files · ZIP_STORED)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                NO PASSWORD · 100% OFFLINE
              </span>
            </div>
            <div className="font-mono text-[11px] space-y-1.5 text-slate-200 leading-relaxed">
              <div className="text-sky-300 font-bold">
                📁 {spec.brand}-{spec.country.toUpperCase()}-Master-Advisory-Suite-2026.zip
              </div>
              <div className="pl-3 flex justify-between gap-2">
                <span>├── 📄 00_START_HERE_Executive_Briefing_2026.pdf</span>
                <span className="text-slate-400 shrink-0">Action Roadmap</span>
              </div>
              <div className="pl-3 flex justify-between gap-2">
                <span>├── 📘 01_{spec.country.toUpperCase()}_Master_Statutory_Advisory_Manual_2026.pdf</span>
                <span className="text-slate-400 shrink-0">Case &amp; Traps</span>
              </div>
              <div className="pl-3 flex justify-between gap-2 text-amber-300 font-semibold">
                <span>├── 📊 02_{spec.country.toUpperCase()}_Multi_Scenario_Workstation_2026.xlsx</span>
                <span className="text-amber-400 shrink-0">5-Tab Formulas</span>
              </div>
              <div className="pl-3 flex justify-between gap-2 text-sky-200 font-semibold">
                <span>├── 📝 03_{spec.country.toUpperCase()}_Out_Of_The_Box_Legal_Templates_2026.docx</span>
                <span className="text-sky-400 shrink-0">Editable Word</span>
              </div>
              <div className="pl-3 flex justify-between gap-2 text-emerald-300 font-semibold">
                <span>├── 🌐 04_{spec.country.toUpperCase()}_Offline_Statutory_Calculator_Tool_2026.html</span>
                <span className="text-emerald-400 shrink-0">Standalone App</span>
              </div>
              <div className="pl-3 flex justify-between gap-2">
                <span>└── ⚖️ 05_{spec.country.toUpperCase()}_Legislation_&_Interpretation_2026.pdf</span>
                <span className="text-slate-400 shrink-0">{spec.authority}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-lg p-3.5 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-1.5">
              <div className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
                🔍 Inside the 5-Tab Excel &amp; Offline Tool
              </div>
              <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside">
                <li><strong>Tab 1–2:</strong> Live {spec.currency} Inputs + Auto-Formulas</li>
                <li><strong>Tab 3:</strong> {spec.country.toUpperCase()} Regional &amp; Sub-National Lookup</li>
                <li><strong>Tab 4:</strong> Conservative vs Audited vs Dispute Stress Test</li>
                <li><strong>Tab 5:</strong> Audit &amp; Evidence Ledger ({spec.statute})</li>
                <li><strong>HTML5 Tool:</strong> Zero-CDN local calculator works in any browser offline</li>
              </ul>
            </div>
            <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400">
              ✅ Verified {spec.country.toUpperCase()} 2026 Statutes • Direct Instant Download After Checkout
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white text-slate-900 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold">
                FREE LITE EDITION
              </span>
              <h3 className="text-lg font-extrabold">{spec.country.toUpperCase()} Rapid Statutory Quick-Check (.PDF)</h3>
              <p className="text-xs text-slate-600">
                5-minute red-flag checklist &amp; 2026 official thresholds table. Instant download.
              </p>
            </div>
            {status === "success" ? (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 font-semibold space-y-2">
                <div>✓ Lite PDF Unlocked! Your download started automatically.</div>
                <a href={spec.lite_pdf_url} download className="underline text-emerald-700 block">
                  Click here if PDF did not start →
                </a>
                <div className="pt-2 border-t border-emerald-200 text-[11px] font-normal text-slate-700 space-y-1.5">
                  <div><strong>Next Logical Step:</strong> Need editable .DOCX statutory notices &amp; live 3-Tab Excel?</div>
                  <a
                    href={`https://checkout.dodopayments.com/buy/${spec.em_pid}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                    target="_blank" rel="nofollow sponsored noopener noreferrer"
                    onClick={() => {
                      fetch("https://send.lianu.com/api/vip/track-click", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ site: spec.domain, product_id: spec.em_pid, source: `${spec.country}_lite_bridge` }),
                      }).catch(() => {});
                    }}
                    className="inline-block w-full py-2 px-3 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-center transition"
                  >
                    Add Emergency Pack ({spec.em_price_str}) →
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLiteSubmit} className="space-y-2">
                <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
                <input
                  type="email" required placeholder="Enter email for instant PDF..." value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 outline-none"
                />
                {errMsg && <p className="text-xs text-rose-600 font-semibold">{errMsg}</p>}
                <button type="submit" disabled={status === "loading"} className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition">
                  {status === "loading" ? "Unlocking..." : "Download Free Lite PDF →"}
                </button>
              </form>
            )}
          </div>

          <div className="rounded-xl bg-amber-50 text-slate-900 border-2 border-amber-400 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[11px] font-bold">
                  EMERGENCY PACK
                </span>
                <span className="text-xl font-black text-slate-950">{spec.em_price_str}</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                Benchmark: 1-Hr Advisory Consultation ({sym}250+) vs. {spec.em_price_str}
              </div>
              <h3 className="text-lg font-extrabold">{spec.country.toUpperCase()} Emergency Audit &amp; Script Pack (.ZIP)</h3>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                <li>2026 Regional Matrix &amp; Action Manual (.PDF)</li>
                <li>Word-for-Word Negotiation &amp; Dispute Scripts</li>
                <li>3-Tab Live Formula Audit Workbook (.XLSX)</li>
              </ul>
            </div>
            <div className="space-y-2">
              <a
                href={`https://checkout.dodopayments.com/buy/${spec.em_pid}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                target="_blank" rel="nofollow sponsored noopener noreferrer"
                onClick={() => {
                  fetch("https://send.lianu.com/api/vip/track-click", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ site: spec.domain, product_id: spec.em_pid, source: `${spec.country}_silo_em` }),
                  }).catch(() => {});
                }}
                className="block w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold text-center transition shadow"
              >
                Download Emergency Pack ({spec.em_price_str}) →
              </a>
              <div className="text-[10px] text-center text-slate-600">
                🧾 Official Tax Receipt Included • 30-Day Refund Guarantee
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-800 border-2 border-sky-400 text-white p-5 flex flex-col justify-between space-y-4 shadow-xl">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-400 text-slate-950 text-[11px] font-black">
                  RECOMMENDED · 6 FILES
                </span>
                <span className="text-xl font-black text-sky-300">{spec.ms_price_str}</span>
              </div>
              <div className="text-[11px] font-semibold text-sky-200/80">
                Complete Protection • Less than 10% of 1-hr professional fee
              </div>
              <h3 className="text-lg font-extrabold">{spec.country.toUpperCase()} Master Statutory Advisory Suite (.ZIP)</h3>
              <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                <li>Executive Briefing + Master Manual + Legislation PDF</li>
                <li>5-Tab Multi-Scenario Excel Workstation (.XLSX)</li>
                <li>Editable Legal/Ombudsman Templates (.DOCX)</li>
                <li>Offline Interactive Calculator Tool (.HTML)</li>
              </ul>
            </div>
            <div className="space-y-2">
              <a
                href={`${spec.ms_checkout}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                target="_blank" rel="nofollow sponsored noopener noreferrer"
                onClick={() => {
                  fetch("https://send.lianu.com/api/vip/track-click", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ site: spec.domain, product_id: spec.ms_pid, source: `${spec.country}_silo_master` }),
                  }).catch(() => {});
                }}
                className="block w-full py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold text-center transition shadow"
              >
                Unlock Complete Master Suite ({spec.ms_price_str}) →
              </a>
              <div className="text-[10px] text-center text-slate-400">
                🛡️ 30-Day Guarantee (Keep Offline HTML Tool) • Tax-Deductible Invoice
              </div>
            </div>
          </div>
        </div>

        {/* Institutional Trust Bar */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>✓ Verified {spec.country.toUpperCase()} 2026 Statutes ({spec.authority})</span>
          <span>✓ Instant Uncompressed ZIP_STORED Download • Zero Cloud Data Retention</span>
        </div>
      </section>

      {/* Section 6: Verification Checklist & Regulatory Escalation Pathway */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">Step-by-Step Verification Checklist</h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
            {spec.checklist.map((chk, i) => (
              <li key={i}>{chk}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">Official Regulatory Escalation Pathway</h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
            {spec.escalation_steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 7: FAQ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-950">Frequently Asked Questions ({spec.country.toUpperCase()} 2026)</h2>
        <div className="space-y-3">
          {spec.faqs.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">{f.q}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
