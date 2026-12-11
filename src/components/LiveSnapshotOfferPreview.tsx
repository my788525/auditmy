'use client';

import React, { useEffect, useState } from 'react';
import { loadMatrixSnapshot, type MatrixCalcSnapshot } from '@/lib/matrixSnapshot';

export function LiveSnapshotOfferPreview({ expectedSite = 'ratefig' }: { expectedSite?: string }) {
  const [snapshot, setSnapshot] = useState<MatrixCalcSnapshot | null>(null);

  useEffect(() => {
    setSnapshot(loadMatrixSnapshot(expectedSite));
    const onSnap = (ev: Event) => {
      const detail = (ev as CustomEvent<MatrixCalcSnapshot>).detail;
      if (detail && detail.site === expectedSite) {
        setSnapshot(detail);
      }
    };
    window.addEventListener('matrix:snapshot', onSnap);
    return () => window.removeEventListener('matrix:snapshot', onSnap);
  }, [expectedSite]);

  if (!snapshot) return null;

  return (
    <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
        <span className="font-bold text-emerald-800 uppercase tracking-wide text-[10px]">
          Live Audit Pre-Loaded Into Your Packet
        </span>
        <span className="font-mono font-bold text-slate-900 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
          {snapshot.amount}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px]">
        {snapshot.rows.slice(0, 4).map(([label, value], i) => (
          <div key={i} className="flex justify-between gap-2 text-slate-600">
            <span className="truncate">{label}:</span>
            <span className="font-semibold text-slate-900 shrink-0">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
