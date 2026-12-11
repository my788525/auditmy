"use client";

import { useState } from "react";
import { auditImpactVerbs } from "@/lib/cv/impactVerbAuditor";
import { ResultActions } from "@/components/ResultActions";

export function ImpactVerbTool() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof auditImpactVerbs> | null>(null);

  const handleRun = () => setResult(auditImpactVerbs(text));

  const reportText = result
    ? `Impact Verb Score: ${result.score}%\n${result.summary}\n` +
      result.bullets
        .filter((b) => b.hasWeakVerb || !b.hasMetric)
        .map((b) => `- "${b.line}" -> ${b.hasWeakVerb ? `Weak verb (${b.weakVerbMatch})` : ""} ${!b.hasMetric ? "Needs metric" : ""}`)
        .join("\n")
    : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <label htmlFor="verb-input" className="block text-sm font-semibold text-slate-800">
        Paste Resume Bullet Points (100% Browser-Local)
      </label>
      <textarea
        id="verb-input"
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="- Responsible for managing client accounts&#10;- Reduced onboarding time by 35% across 40+ enterprise clients"
        className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
      <button
        type="button"
        onClick={handleRun}
        className="w-full sm:w-auto min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
      >
        Audit Impact Verbs
      </button>

      {result && (
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900">Impact Score: {result.score}%</span>
            <span className="text-sm text-slate-600">{result.summary}</span>
          </div>
          <ul className="space-y-2 text-sm">
            {result.bullets.map((b, idx) => (
              <li
                key={idx}
                className={`p-3 rounded-lg border ${
                  !b.hasWeakVerb && b.hasMetric
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <p className="font-medium">{b.line}</p>
                <p className="text-xs mt-1">
                  {b.hasWeakVerb ? `Weak opener: "${b.weakVerbMatch}". ` : "Strong verb. "}
                  {b.hasMetric ? "Quantified with metric." : "Missing number, %, or $ metric."}
                </p>
              </li>
            ))}
          </ul>
          <ResultActions title="Impact Verb Audit" reportText={reportText} />
        </div>
      )}
    </div>
  );
}
