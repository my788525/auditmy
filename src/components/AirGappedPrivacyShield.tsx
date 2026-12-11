'use client';

import React from 'react';

interface AirGappedPrivacyShieldProps {
  toolName?: string;
  discreetBillingName?: string;
}

export default function AirGappedPrivacyShield(_props: AirGappedPrivacyShieldProps) {
  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-600 text-xs no-print">
      <strong className="text-slate-800">Client-Side Estimation:</strong> Inputs are processed locally in your browser for planning and educational purposes only.
    </div>
  );
}
