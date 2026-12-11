"use client";

import { useState } from "react";
import { scanAtsFormatting } from "@/lib/cv/atsFormatting";
import { ResultActions } from "@/components/ResultActions";

export function AtsScannerTool() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof scanAtsFormatting> | null>(null);

  const handleRun = () => setResult(scanAtsFormatting(text));

  const reportText = result
    ? `ATS Formatting Score: ${result.score}/100\n${result.summary}\n` +
      result.issues.map((i) => `- [${i.severity.toUpperCase()}] ${i.message} (${i.count})`).join("\n")
    : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <label htmlFor="ats-input" className="block text-sm font-semibold text-slate-800">
        Paste Resume Text (100% Browser-Local — Zero Upload)
      </label>
      <textarea
        id="ats-input"
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your plain-text resume here to check for multi-column tabs, tables, headers/footers, and non-ASCII symbols..."
        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <button
        type="button"
        onClick={handleRun}
        className="w-full sm:w-auto min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
      >
        Scan ATS Formatting
      </button>

      {result && (
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900">Score: {result.score}/100</span>
            <span className="text-sm text-slate-600">{result.summary}</span>
          </div>
          {result.issues.length > 0 && (
            <ul className="space-y-2 text-sm">
              {result.issues.map((issue) => (
                <li key={issue.code} className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950">
                  <strong className="uppercase text-xs mr-2">[{issue.severity}]</strong>
                  {issue.message} (Count: {issue.count})
                </li>
              ))}
            </ul>
          )}
          <ResultActions title="ATS Formatting Scan" reportText={reportText} />
        </div>
      )}
    </div>
  );
}
