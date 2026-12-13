"use client";

import React, { useMemo, useState } from "react";

interface AuditItem {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

const AUDIT_ITEMS: AuditItem[] = [
  {
    id: "single_column",
    label: "Single-column layout (no sidebars, tables, or text boxes)",
    detail: "Multi-column layouts and tables often scramble reading order in Workday and Taleo.",
    weight: 20,
  },
  {
    id: "file_type",
    label: "Standard .docx or text-selectable .pdf (not a scanned image)",
    detail: "Ensure you can highlight and copy text cleanly; avoid Canva/Photoshop image exports.",
    weight: 20,
  },
  {
    id: "date_format",
    label: "Consistent MM/YYYY date format (e.g., 03/2023 – 11/2026)",
    detail: "Standardized month/year dates prevent tenure calculation errors in ATS timelines.",
    weight: 15,
  },
  {
    id: "contact_body",
    label: "Contact info placed in main document body (not Word header/footer)",
    detail: "Many legacy parsers skip content inside Word headers and footers.",
    weight: 15,
  },
  {
    id: "standard_headings",
    label: "Standard section headings (Experience, Education, Skills)",
    detail: "Avoid creative labels like 'Where I've Been' that confuse section classifiers.",
    weight: 15,
  },
  {
    id: "quantified_bullets",
    label: "Action-verb bullets with quantified outcomes (%, $, time saved)",
    detail: "Clear metrics improve both recruiter skimmability and keyword relevance.",
    weight: 15,
  },
];

export default function AtsReadabilityAuditClient() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    single_column: true,
    file_type: true,
    date_format: false,
    contact_body: false,
    standard_headings: true,
    quantified_bullets: false,
  });

  const score = useMemo(() => {
    return AUDIT_ITEMS.reduce((acc, item) => (checked[item.id] ? acc + item.weight : acc), 0);
  }, [checked]);

  const status = useMemo(() => {
    if (score >= 85) {
      return {
        label: "Pass — ATS-Ready",
        badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
        note: "Your resume meets core ATS readability standards. Run a final keyword check against the target job description before submitting.",
      };
    }
    if (score >= 60) {
      return {
        label: "Moderate Risk — Needs Cleanup",
        badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
        note: "Some parser hazards remain. Fix the unchecked items below to prevent dropped contact details or scrambled work history.",
      };
    }
    return {
      label: "High Risk — Likely Parse Failure",
      badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
      note: "Your resume has multiple high-risk formatting issues. Switch to a single-column .docx or text-selectable PDF before applying.",
    };
  }, [score]);

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-label="ATS Resume Readability Self-Audit"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-5"
    >
      <div className="border-b border-slate-100 pb-3">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          Interactive ATS Readability Self-Audit
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Check each formatting standard your current resume meets to calculate your pass/risk score.
        </p>
      </div>

      <div className="space-y-3">
        {AUDIT_ITEMS.map((item) => {
          const isChecked = !!checked[item.id];
          return (
            <label
              key={item.id}
              className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                isChecked ? "bg-emerald-50/50 border-emerald-200" : "bg-slate-50 border-slate-200"
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggle(item.id)}
                className="mt-1 h-4 w-4 accent-emerald-700"
              />
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">
                  {item.label} <span className="text-xs font-normal text-slate-500">({item.weight} pts)</span>
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{item.detail}</div>
              </div>
            </label>
          );
        })}
      </div>

      <div className={`p-4 rounded-lg border flex flex-wrap items-center justify-between gap-4 ${status.badgeClass}`}>
        <div className="space-y-1 flex-1 min-w-[240px]">
          <div className="text-xs font-semibold uppercase tracking-wide opacity-80">
            ATS Readability Score
          </div>
          <div className="text-2xl font-extrabold">
            {score} / 100 — {status.label}
          </div>
          <p className="text-xs sm:text-sm opacity-90">{status.note}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
        >
          Print Audit &amp; 24-Hour Checklist
        </button>
      </div>
    </section>
  );
}
