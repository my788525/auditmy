'use client';

import { useEffect, useMemo, useState } from 'react';
import { parseResumeFile, type ParsedFileMeta } from '@/lib/fileParser';
import { runFullAudit, type AtsSystemId, type DimensionAudit } from '@/lib/auditEngine';

const SAMPLE_PRIVATE = `JORDAN TAYLOR
jordan.taylor@example.com | (415) 555-0192 | San Francisco, CA

SUMMARY
Product Manager with 7+ years leading B2B SaaS platforms and cross-functional engineering teams.

EXPERIENCE
Senior Product Manager | CloudScale Inc. | 2021 - Present
- Led roadmap for self-serve billing engine, increasing net dollar retention by 18% ($2.4M ARR).
- Responsible for coordinating weekly sprint planning with 12 engineers and 2 designers.
- Launched usage-based pricing tier, reducing enterprise churn by 22%.

Product Manager | FinFlow Systems | 2018 - 2021
- Helped with customer onboarding workflows and API documentation.
- Automated SQL reporting pipelines, saving 14 hours/week for operations.

SKILLS
SQL, Python, Product Strategy, A/B Testing, Jira, Figma, B2B SaaS, Agile`;

const SAMPLE_FEDERAL = `ALEXANDER MORGAN
alex.morgan@example.com | (202) 555-0148 | Washington, DC
Citizenship: United States | Veterans' Preference: None

WORK EXPERIENCE
Program Analyst (GS-0343-12) | Department of Commerce | 03/2022 - Present | 40 hours/week
- Led $4.2M grant compliance audit across 14 regional offices, reducing processing backlog by 31%.
- Drafted Congressional briefing memos and SOPs aligned with 2 CFR 200 federal regulations.

Management & Program Analyst (GS-0343-11) | General Services Administration | 06/2019 - 02/2022 | 40 hours/week
- Responsible for tracking quarterly acquisition milestones and vendor performance scorecards.
- Automated budget reconciliation dashboards, cutting reporting errors by 40%.

EDUCATION
M.P.A., Public Administration | George Washington University`;

interface UnifiedAuditWorkspaceProps {
  defaultTab?: DimensionAudit['id'];
  atsPreset?: AtsSystemId;
  defaultFederalMode?: boolean;
  defaultJobDescription?: string;
}

export function UnifiedAuditWorkspace({
  defaultTab = 'atsFormatting',
  atsPreset = 'general',
  defaultFederalMode = false,
  defaultJobDescription = '',
}: UnifiedAuditWorkspaceProps) {
  const [rawText, setRawText] = useState('');
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [showJd, setShowJd] = useState(Boolean(defaultJobDescription));
  const [federalMode, setFederalMode] = useState(defaultFederalMode || atsPreset === 'usajobs');
  const [targetGsGrade, setTargetGsGrade] = useState('GS-12');
  const [fileMeta, setFileMeta] = useState<ParsedFileMeta | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<DimensionAudit['id']>(defaultTab);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedText = window.sessionStorage.getItem('auditmy_resume_text');
    const savedJd = window.sessionStorage.getItem('auditmy_jd_text');
    if (savedText && !rawText) setRawText(savedText);
    if (savedJd && !defaultJobDescription) {
      setJobDescription(savedJd);
      setShowJd(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (rawText) window.sessionStorage.setItem('auditmy_resume_text', rawText);
    if (jobDescription) window.sessionStorage.setItem('auditmy_jd_text', jobDescription);
  }, [rawText, jobDescription]);

  const result = useMemo(() => {
    if (!rawText.trim()) return null;
    return runFullAudit({
      rawText,
      fileMeta,
      jobDescription,
      federalMode,
      atsPreset,
    });
  }, [rawText, fileMeta, jobDescription, federalMode, atsPreset]);

  const handleFile = async (file: File) => {
    setParsing(true);
    try {
      const parsed = await parseResumeFile(file);
      setRawText(parsed.rawText);
      setFileMeta(parsed.fileMeta);
    } finally {
      setParsing(false);
    }
  };

  const handleClear = () => {
    setRawText('');
    setJobDescription('');
    setFileMeta(undefined);
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('auditmy_resume_text');
      window.sessionStorage.removeItem('auditmy_jd_text');
    }
  };

  const handleCopyChecklist = async () => {
    if (!result) return;
    const lines = result.dimensions.flatMap((d) => [
      `[${d.label}: ${d.score}/100]`,
      ...d.recommendations.map((r) => `- ${r}`),
    ]);
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedChecklist(true);
    setTimeout(() => setCopiedChecklist(false), 2500);
  };

  const activeDim = result?.dimensions.find((d) => d.id === activeTab) || result?.dimensions[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_PRIVATE);
                setFederalMode(false);
                setFileMeta(undefined);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Try Sample: Tech Product Manager (Private ATS)
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_FEDERAL);
                setFederalMode(true);
                setFileMeta(undefined);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Try Sample: Federal GS-12 Program Analyst (USAJOBS)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacyInfo(!showPrivacyInfo)}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-900 cursor-pointer"
          >
            <span>Local Engine Ready · 0 Bytes Uploaded</span>
          </button>
        </div>

        {showPrivacyInfo && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
            Verify in DevTools → Network tab or turn on Airplane Mode before dropping your resume. All PDF/DOCX
            parsing and scoring runs 100% locally in your browser.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-3">
            <label
              htmlFor="resume-file-input"
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-sky-600 transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-slate-800">
                {parsing ? 'Parsing file locally...' : 'Drop PDF, DOCX, or TXT resume here (or click to browse)'}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Detects tables, multi-column layouts, text boxes, and headers/footers locally
              </span>
              <input
                id="resume-file-input"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                }}
              />
            </label>

            <textarea
              aria-label="Paste resume text"
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Or paste your resume text here to run an instant 5-dimension ATS & OPM audit..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-base text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <label className="flex items-center justify-between text-sm font-semibold text-slate-800 cursor-pointer">
                <span>Federal / USAJOBS Mode</span>
                <input
                  type="checkbox"
                  checked={federalMode}
                  onChange={(e) => setFederalMode(e.target.checked)}
                  className="w-4 h-4 accent-sky-700"
                />
              </label>

              {federalMode && (
                <label className="flex items-center justify-between text-sm font-medium text-slate-700">
                  <span>Target GS Grade</span>
                  <select
                    aria-label="Target GS Grade"
                    value={targetGsGrade}
                    onChange={(e) => setTargetGsGrade(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-800 focus:border-sky-600 focus:outline-none"
                  >
                    {['GS-9', 'GS-10', 'GS-11', 'GS-12', 'GS-13', 'GS-14', 'GS-15'].map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button
                type="button"
                onClick={() => setShowJd(!showJd)}
                className="w-full text-left text-sm font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                {showJd ? '− Hide Job Description' : '+ Add Target Job Description'}
              </button>

              {showJd && (
                <textarea
                  aria-label="Target Job Description"
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target Job Description to score exact keyword overlap..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900"
                />
              )}

              {rawText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Clear Local Data
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Overall Resume Readiness Score
                </p>
                <p className="text-4xl font-extrabold text-slate-900 mt-1">{result.overallScore} / 100</p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button
                  type="button"
                  onClick={handleCopyChecklist}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-sky-600 cursor-pointer"
                >
                  {copiedChecklist ? '✓ Checklist Copied' : 'Copy Action Checklist'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
                >
                  Print / Save PDF Report
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {result.dimensions.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveTab(d.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    activeTab === d.id ? 'border-sky-700 bg-sky-50' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-600">{d.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{d.score}</p>
                </button>
              ))}
            </div>

            {activeDim && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                <h3 className="text-base font-bold text-slate-900">
                  {activeDim.label} — {activeDim.score}/100
                </h3>
                {activeDim.issues.length > 0 && (
                  <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
                    {activeDim.issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                )}
                {activeDim.recommendations.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs font-bold uppercase text-slate-600 mb-1">Recommended Fixes</p>
                    <ul className="list-disc pl-5 text-sm text-sky-900 space-y-1">
                      {activeDim.recommendations.map((rec) => (
                        <li key={rec}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900">ATS Plain-Text Parser Preview</h3>
              <pre className="max-h-72 overflow-auto rounded-lg bg-slate-900 text-slate-100 p-4 text-xs whitespace-pre-wrap">
                {result.plainTextPreview}
              </pre>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900">Before / After Impact Rewrites</h3>
              {result.beforeAfterSuggestions.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No passive weak-verb bullets flagged. Keep pairing strong action verbs with quantified metrics.
                </p>
              ) : (
                <div className="space-y-4">
                  {result.beforeAfterSuggestions.map((s) => (
                    <div key={s.originalLine} className="rounded-lg border border-slate-200 p-3.5 space-y-2 text-sm">
                      <p className="text-rose-700 line-through">{s.originalLine}</p>
                      {s.rewrites.map((rw) => (
                        <p key={rw} className="text-emerald-800 font-medium">
                          → {rw}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
