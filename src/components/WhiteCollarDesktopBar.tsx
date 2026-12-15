"use client";
import React, { useState } from "react";

export default function WhiteCollarDesktopBar() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmbed = () => {
    const code = "<iframe src=\"https://ratefig.com/\" width=\"100%\" height=\"680\" style=\"border:0;border-radius:12px;\"></iframe><p style=\"font-size:12px;\">Powered by <a href=\"https://ratefig.com/\" target=\"_blank\" rel=\"noopener\">ratefig.com 2026 Calculator</a></p>";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }).catch(() => {});
    }
  };

  const handleVipClick = () => {
    try {
      fetch("https://send.lianu.com/api/vip/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: "ratefig.com", product_id: "prod_zZEsRI4nhOBLPb3tQp5d1", product_key: "ratefig", source: "desktop_action_bar" })
      }).catch(() => {});
    } catch {}
  };

  return (
    <div className="my-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-3 text-xs text-slate-200 shadow">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 font-semibold text-slate-100 hover:bg-slate-700 transition"
        >
          Print / Save PDF Summary
        </button>
        <button
          type="button"
          onClick={handleCopyEmbed}
          className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 font-semibold text-slate-100 hover:bg-slate-700 transition"
        >
          {copied ? "Embed Code Copied!" : "<Embed Calculator>"}
        </button>
      </div>
      <a
        href="https://mail.lianu.com/api/creem/checkout?pid=prod_zZEsRI4nhOBLPb3tQp5d1?src=ratefig_WhiteCollarDesktopBar&redirect_url=https%3A%2F%2Fratefig.com%2Ftoolkits%2F%3Fstatus%3Dsuccess"
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleVipClick}
        className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white shadow-sm hover:bg-emerald-500 transition"
      >
        Download Editable DOCX &amp; Excel Kit ($39.00)
      </a>
    </div>
  );
}
