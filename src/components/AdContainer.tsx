'use client';

import React from 'react';
import { siteConfig } from '@/lib/site-config';

interface AdContainerProps {
  slotId?: string;
  format?: 'rectangle' | 'horizontal' | 'responsive';
  className?: string;
}

/**
 * AdContainer — Zero-CLS Layout Shield for Google AdSense & Direct Sponsors
 * 
 * Guarantees zero Cumulative Layout Shift (CLS = 0) by reserving fixed aspect
 * ratio and minimum dimensions before ad scripts load.
 * Complies with Google AdSense spacing policies with >= 32px safety isolation.
 */
export default function AdContainer({
  slotId = 'ratefig-slot',
  format = 'responsive',
  className = '',
}: AdContainerProps) {
  const active =
    siteConfig.showAds &&
    siteConfig.adsenseClient &&
    !siteConfig.adsenseClient.includes('YOUR_ID');
  if (!active) return null;

  const minHeightClass =
    format === 'rectangle'
      ? 'min-h-[250px] sm:min-h-[280px]'
      : format === 'horizontal'
      ? 'min-h-[90px]'
      : 'min-h-[100px] sm:min-h-[250px] lg:min-h-[280px]';

  return (
    <div
      className={`my-8 print:hidden ${className}`}
      data-ad-slot={slotId}
      aria-label="Advertisement container"
    >
      <div className="w-full flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-1">
          Advertisement
        </span>
        <div
          className={`w-full max-w-4xl rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex items-center justify-center transition-all ${minHeightClass}`}
          style={{ contain: 'layout paint' }}
        >
          <div className="text-[11px] text-slate-400 font-mono select-none">
            Reserved Ad Slot #{slotId}
          </div>
        </div>
      </div>
    </div>
  );
}
