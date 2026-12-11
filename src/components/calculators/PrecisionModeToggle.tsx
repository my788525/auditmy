'use client';

import React from 'react';

interface PrecisionModeToggleProps {
  isPrecision: boolean;
  onToggle: () => void;
  summaryText?: string;
}

export function PrecisionModeToggle({
  isPrecision,
  onToggle,
  summaryText,
}: PrecisionModeToggleProps) {
  return (
    <div className="rounded-xl border border-border bg-slate-50/80 p-3.5 transition-all">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-primary">
            {isPrecision ? 'Precision Mode' : 'Quick Mode'}
          </span>
          <span className="block text-xs text-text-muted mt-0.5">
            {summaryText ??
              (isPrecision
                ? 'Showing granular taxes, insurance, HOA & extra principal'
                : 'Add granular taxes, insurance, PMI, HOA & extra principal')}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isPrecision}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 border ${
            isPrecision
              ? 'bg-primary text-white border-primary shadow-sm'
              : 'bg-white text-primary border-border hover:border-primary/50 hover:bg-primary/5'
          }`}
        >
          <span>{isPrecision ? 'Quick Mode' : 'Precision Calculation'}</span>
          <svg
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              isPrecision ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
