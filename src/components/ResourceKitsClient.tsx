"use client";

import { useEffect, useState } from "react";

interface ResourcePack {
  id: string;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  fileUrl: string;
  fileName: string;
}

const RESOURCE_PACKS: ResourcePack[] = [
  {
    id: "ats-template",
    title: "2026 ATS-Safe Resume Template & Checklist",
    badge: "Workday & Greenhouse",
    description:
      "Clean single-column structure with standard MM/YYYY date formatting and a pre-submission parsing hazard checklist.",
    highlights: [
      "Zero tables, text boxes, or PDF ligature traps",
      "Standardized section headers for Workday, Greenhouse & Lever",
      "6-point pre-flight parsing audit checklist",
    ],
    fileUrl: "/downloads/2026-ats-safe-resume-template.txt",
    fileName: "2026-ats-safe-resume-template.txt",
  },
  {
    id: "usajobs-kit",
    title: "USAJOBS Federal Resume OPM Compliance Kit",
    badge: "OPM 2-Page & 5-Page",
    description:
      "Mandatory federal experience block template covering hours/week, salary, GS-grade history, and PII privacy red lines.",
    highlights: [
      "2026 OPM 2-page vs. traditional 5-page rule breakdown",
      "Copy-paste federal experience header block",
      "Strict PII checklist (no SSN, DOB, or protected data)",
    ],
    fileUrl: "/downloads/usajobs-federal-resume-kit.txt",
    fileName: "usajobs-federal-resume-kit.txt",
  },
  {
    id: "impact-verbs",
    title: "150+ High-Impact Action Verbs & Bullet Formulas",
    badge: "Quantified Bullets",
    description:
      "Function-specific action verbs and before/after quantified bullet formulas to replace weak passive phrasing.",
    highlights: [
      "Action + Scope + Measurable Outcome formula",
      "Weak-to-strong verb replacement matrix",
      "Categorized for Engineering, Product, Ops & Leadership",
    ],
    fileUrl: "/downloads/impact-verbs-quantified-formulas.txt",
    fileName: "impact-verbs-quantified-formulas.txt",
  },
  {
    id: "career-gap",
    title: "Career Gap & Layoff Framing Scripts (EEOC-Compliant)",
    badge: "Privacy-Safe",
    description:
      "ATS-continuous resume entries and 30-second interview scripts for layoffs, caregiving, and upskilling breaks.",
    highlights: [
      "MM/YYYY continuity templates for resume timelines",
      "EEOC-compliant phrasing (no medical or family details)",
      "Ready-to-use 30-second recruiter screening scripts",
    ],
    fileUrl: "/downloads/career-gap-framing-scripts.txt",
    fileName: "career-gap-framing-scripts.txt",
  },
];

const STORAGE_KEY = "auditmycv_kits_unlocked_email";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ResourceKitsClient() {
  const [email, setEmail] = useState("");
  const [unlockedEmail, setUnlockedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && EMAIL_RE.test(saved)) {
        setUnlockedEmail(saved);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setError("Please enter a valid email address to unlock the downloads.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/unlock-kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "auditmy.cv/resources" }),
      });

      if (res.status === 400) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || "Please enter a valid email address.");
        setSubmitting(false);
        return;
      }
    } catch {
      // Graceful fallback if static preview has no Pages Functions runtime
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, trimmed);
    } catch {
      // Ignore storage errors
    }
    setUnlockedEmail(trimmed);
    setSubmitting(false);
  }

  return (
    <div className="space-y-8">
      {!unlockedEmail ? (
        <section className="bg-white rounded-xl border-2 border-emerald-600/30 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Unlock All 4 Free Resume &amp; ATS Resource Packs
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Enter your email address below for instant access to all templates, checklists, and scripts.
          </p>

          <form onSubmit={handleUnlock} className="mt-4 flex flex-col sm:flex-row gap-3">
            <label htmlFor="unlock-email" className="sr-only">
              Email address
            </label>
            <input
              id="unlock-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? "Unlocking..." : "Unlock Free Downloads"}
            </button>
          </form>

          {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
          <p className="mt-3 text-xs text-slate-500">
            No spam. Unsubscribe anytime. Your resume text still never leaves your browser.
          </p>
        </section>
      ) : (
        <section className="bg-emerald-50 rounded-xl border border-emerald-200 p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              Downloads Unlocked for {unlockedEmail}
            </p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Click any pack below to download immediately.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
            4 Packs Ready
          </span>
        </section>
      )}

      <section className="grid gap-5 sm:grid-cols-2">
        {RESOURCE_PACKS.map((pack) => (
          <article
            key={pack.id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {pack.badge}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{pack.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{pack.description}</p>
              <ul className="space-y-1 text-xs text-slate-700 pt-1">
                {pack.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-100">
              {unlockedEmail ? (
                <a
                  href={pack.fileUrl}
                  download={pack.fileName}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
                >
                  Download {pack.fileName.endsWith(".txt") ? "Kit (.txt)" : "Kit"}
                </a>
              ) : (
                <a
                  href="#unlock-email"
                  className="inline-flex w-full items-center justify-center rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
                >
                  Enter Email Above to Download
                </a>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
