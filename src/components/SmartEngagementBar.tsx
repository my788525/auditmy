'use client';

import React, { useEffect, useState } from 'react';
import { DodoCheckoutButton } from '@/components/DodoCheckoutButton';

interface SmartEngagementBarProps {
  productId?: string;
  source?: string;
  label?: string;
  calcName?: string;
}

export default function SmartEngagementBar({
  productId = 'prod_1cs9UoTkLspTOZPXweMKUX',
  source = 'smart_floating_bar',
  label = 'Export Loan Sheet ($4.99)',
  calcName = 'Conforming Limit Analysis',
}: SmartEngagementBarProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Show bar if user copies text on page (high intent)
    const handleCopy = () => {
      if (!dismissed) setVisible(true);
    };
    window.addEventListener('copy', handleCopy);

    // Or show bar after 45 seconds of active reading
    const timer = setTimeout(() => {
      if (!dismissed) setVisible(true);
    }, 45000);

    return () => {
      window.removeEventListener('copy', handleCopy);
      clearTimeout(timer);
    };
  }, [dismissed]);

  if (!visible || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-2xl bg-slate-900/95 text-white border border-slate-700/80 p-3.5 rounded-2xl shadow-2xl backdrop-blur-md flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 no-print">
      <div className="flex items-center gap-2.5">
        <span className="text-lg">🏡</span>
        <div className="text-xs">
          <span className="font-bold text-emerald-400 block">{calcName} Verified · Air-Gapped Safe</span>
          <span className="text-slate-300 text-[11px]">Official statutory mortgage schedule. Discrete billing descriptor: <strong className="text-slate-100">DODO*MORTGAGE DOCS</strong>.</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition cursor-pointer"
        >
          Print Sheet
        </button>
        <DodoCheckoutButton
          productId={productId}
          source={source}
          label={label}
          className="px-3.5 py-1.5 text-xs font-extrabold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition cursor-pointer shadow-sm"
        />
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            setDismissed(true);
          }}
          className="text-slate-400 hover:text-white text-xs px-1.5 py-1 cursor-pointer"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
