"use client";

import { useState } from "react";
import { matchJdKeywords } from "@/lib/cv/jdMatcher";
import { ResultActions } from "@/components/ResultActions";

export function JdMatcherTool() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<ReturnType<typeof matchJdKeywords> | null>(null);

  const handleRun = () => setResult(matchJdKeywords(resume, jd));

  const reportText = result
    ? `JD Keyword Match: ${result.matchRate}%\nMatched: ${result.matchedKeywords.join(", ")}\nMissing: ${result.missingKeywords.join(", ")}`
    : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="jd-resume" className="block text-sm font-semibold text-slate-800 mb-1">
            Your Resume Text
          </label>
          <textarea
            id="jd-resume"
            rows={6}
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your resume..."
            className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div>
          <label htmlFor="jd-text" className="block text-sm font-semibold text-slate-800 mb-1">
            Target Job Description (JD)
          </label>
          <textarea
            id="jd-text"
            rows={6}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the job description..."
            className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleRun}
        className="w-full sm:w-auto min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer"
      >
        Match JD Keywords
      </button>

      {result && (
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <p className="text-lg font-bold text-slate-900">Match Rate: {result.matchRate}%</p>
          <p className="text-sm text-slate-600">{result.summary}</p>
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
              <p className="font-semibold text-emerald-900 mb-1">Matched ({result.matchedKeywords.length})</p>
              <p className="text-emerald-800">{result.matchedKeywords.join(", ") || "None"}</p>
            </div>
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
              <p className="font-semibold text-rose-900 mb-1">Missing ({result.missingKeywords.length})</p>
              <p className="text-rose-800">{result.missingKeywords.join(", ") || "None"}</p>
            </div>
          </div>
          <ResultActions title="JD Keyword Match" reportText={reportText} />
        </div>
      )}
    </div>
  );
}
