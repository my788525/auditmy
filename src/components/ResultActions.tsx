"use client";

import { useState } from "react";

export function ResultActions({ title, reportText }: { title: string; reportText: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(`AuditMyCV: ${title}`)}&body=${encodeURIComponent(reportText)}`;

  return (
    <div className="flex flex-wrap gap-3 pt-2">
      <button
        type="button"
        onClick={handleCopy}
        className="min-h-[48px] px-5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
      >
        {copied ? "Copied to Clipboard" : "Copy Audit Report"}
      </button>
      <a
        href={mailtoHref}
        className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100"
      >
        Email Results
      </a>
    </div>
  );
}
