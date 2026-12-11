"use client";

import { useState } from "react";
import { checkFederalResume } from "@/lib/cv/federalChecker";
import { ResultActions } from "@/components/ResultActions";

export function FederalCheckerTool() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkFederalResume> | null>(null);

  const handleRun = () => setResult(checkFederalResume(text));

  const reportText = result
    ? `USAJOBS Federal Resume Score: ${result.score}%\nWord Count: ${result.wordCount}\n` +
      result.checks.map((c) => `- [${c.passed ? "PASS" : "MISSING"}] ${c.label}: ${c.detail}`).join("\n")
    : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <label htmlFor="fed-input" className="block text-sm font-semibold text-slate-800">
        Paste USAJOBS Federal Resume Text (100% Browser-Local)
      </label>
      <textarea
        id="fed-input"
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your federal resume to verify hours/week, GS-grade/salary, supervisor info, MM/YYYY dates, and detail depth..."
        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <button
        type="button"
        onClick={handleRun}
        className="w-full sm:w-auto min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
      >
        Check Federal Resume
      </button>

      {result && (
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900">Readiness: {result.score}%</span>
            <span className="text-sm text-slate-600">{result.wordCount} words</span>
          </div>
          <ul className="space-y-2 text-sm">
            {result.checks.map((c) => (
              <li
                key={c.id}
                className={`p-3 rounded-lg border ${
                  c.passed ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <span className="font-semibold mr-2">[{c.passed ? "PASS" : "MISSING"}] {c.label}:</span>
                {c.detail}
              </li>
            ))}
          </ul>
          <ResultActions title="Federal Resume Audit" reportText={reportText} />
        </div>
      )}
    </div>
  );
}
