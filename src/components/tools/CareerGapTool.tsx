"use client";

import { useState } from "react";
import { frameCareerGap } from "@/lib/cv/careerGapFramer";
import { ResultActions } from "@/components/ResultActions";

export function CareerGapTool() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof frameCareerGap> | null>(null);

  const handleRun = () => setResult(frameCareerGap(text));

  const reportText = result
    ? `Career Gap Framing Score: ${result.score}/100\n` + result.suggestions.map((s) => `- ${s}`).join("\n")
    : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <label htmlFor="gap-input" className="block text-sm font-semibold text-slate-800">
        Paste Career-Gap or Layoff Resume Entry (100% Browser-Local)
      </label>
      <textarea
        id="gap-input"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g., 03/2025 - 09/2025: Career Break — Professional Development and Cloud Certification"
        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <button
        type="button"
        onClick={handleRun}
        className="w-full sm:w-auto min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
      >
        Audit Gap Framing
      </button>

      {result && (
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <p className="text-lg font-bold text-slate-900">Framing Score: {result.score}/100</p>
          <ul className="space-y-2 text-sm">
            {result.suggestions.map((s, idx) => (
              <li key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
                {s}
              </li>
            ))}
          </ul>
          <ResultActions title="Career Gap Framing Audit" reportText={reportText} />
        </div>
      )}
    </div>
  );
}
