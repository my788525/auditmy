'use client';

import React, { useState } from 'react';

interface DodoCheckoutButtonProps {
  productId: string;
  label: string;
  zipFile?: string;
  source?: string;
  className?: string;
}

export function DodoCheckoutButton({
  productId,
  label,
  zipFile,
  source = 'templates_cta',
  className = 'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-light transition cursor-pointer',
}: DodoCheckoutButtonProps) {
  const [opening, setOpening] = useState(false);

  const handleCheckout = () => {
    setOpening(true);
    try {
      fetch('https://send.lianu.com/api/vip/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          site: 'ratefig.com',
          product_id: productId,
          source,
        }),
      }).catch(() => {});
    } catch {
      // Non-blocking telemetry
    }

    const baseUrl = `https://checkout.dodopayments.com/buy/${productId}`;
    const targetUrl = zipFile
      ? `${baseUrl}?redirect_url=${encodeURIComponent(`https://ratefig.com/checkout/success/?zip=${zipFile}`)}`
      : baseUrl;

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => setOpening(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCheckout}
      className={className}
    >
      {opening ? 'Opening Secure Checkout...' : label}
    </button>
  );
}
