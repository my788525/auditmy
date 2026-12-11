"use client";

import React, { useEffect, useState } from "react";

interface LetterItem {
  tier: string;
  body: string;
}

export default function ProFulfillmentSuite({
  siteDomain,
  defaultPartyPlaceholder,
  defaultIssuePlaceholder,
}: {
  siteDomain: string;
  defaultPartyPlaceholder: string;
  defaultIssuePlaceholder: string;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [passKey, setPassKey] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [keyErr, setKeyErr] = useState("");
  const [verifying, setVerifying] = useState(false);

  // #1 & #3 User Facts
  const [partyName, setPartyName] = useState("");
  const [amount, setAmount] = useState("$1,850");
  const [stateCode, setStateCode] = useState("California");
  const [issueSummary, setIssueSummary] = useState("");
  const [calcSummary, setCalcSummary] = useState("");

  // #2 B2B White-Label Advisor Mode
  const [whiteLabel, setWhiteLabel] = useState(false);
  const [firmName, setFirmName] = useState("");
  const [clientName, setClientName] = useState("");

  // #3 Cloudflare AI Output
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiMode, setAiMode] = useState("");
  const [letters, setLetters] = useState<LetterItem[]>([]);
  const [aiErr, setAiErr] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const status = sp.get("status");
    const payId = sp.get("payment_id") || (status === "success" ? "success" : "");
    if (payId) {
      setPaymentRef(payId);
      setUnlocked(true);
    }
    let hasPrefill = false;
    try {
      const savedKey = localStorage.getItem("matrix_all_access_key") || "";
      if (savedKey.startsWith("PASS-")) {
        setPassKey(savedKey);
        setUnlocked(true);
      }
      const savedFirm = localStorage.getItem("matrix_whitelabel_firm") || "";
      if (savedFirm) {
        setFirmName(savedFirm);
        setWhiteLabel(true);
      }
      const rawPrefill = localStorage.getItem("matrix_pro_prefill");
      if (rawPrefill) {
        const parsed = JSON.parse(rawPrefill);
        if (parsed && parsed.ts && Date.now() - parsed.ts < 86400000) {
          if (parsed.amount) {
            setAmount(String(parsed.amount));
            hasPrefill = true;
          }
          if (parsed.issueSummary) {
            setIssueSummary(String(parsed.issueSummary));
            hasPrefill = true;
          }
          if (parsed.calcTitle) {
            setCalcSummary(String(parsed.calcTitle));
            hasPrefill = true;
          }
        }
      }
    } catch {}
    const qAmount = sp.get("amount");
    const qState = sp.get("state");
    const qCalc = sp.get("calc");
    const qIssue = sp.get("issue");
    if (qAmount) {
      setAmount(qAmount);
      hasPrefill = true;
    }
    if (qState) {
      setStateCode(qState);
      hasPrefill = true;
    }
    if (qIssue) {
      setIssueSummary(qIssue);
      hasPrefill = true;
    }
    if (qCalc) {
      setCalcSummary(qCalc);
      hasPrefill = true;
    }
    if (hasPrefill) {
      setPrefilled(true);
    }
  }, []);

  const verifyPass = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = keyInput.trim().toUpperCase();
    if (!clean) return;
    setVerifying(true);
    setKeyErr("");
    try {
      const r = await fetch("https://send.lianu.com/api/vip/verify-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: clean }),
      });
      const d = await r.json();
      if (r.ok && d.valid) {
        localStorage.setItem("matrix_all_access_key", clean);
        setPassKey(clean);
        setUnlocked(true);
      } else {
        setKeyErr(d.message || "Invalid pass key (expected PASS-XXXX-XXXX-XXXX-XXXX).");
      }
    } catch {
      setKeyErr("Network error verifying pass key.");
    } finally {
      setVerifying(false);
    }
  };

  const handleGenerateLetters = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAi(true);
    setAiErr("");
    try {
      const r = await fetch("/api/ai-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passKey,
          paymentRef,
          site: siteDomain,
          facts: {
            partyName: partyName || defaultPartyPlaceholder,
            amount,
            state: stateCode,
            issueSummary: issueSummary || defaultIssuePlaceholder,
            calcSummary,
          },
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        throw new Error(d.error || "Unable to generate custom letters.");
      }
      setAiMode(d.mode || "cloudflare_ai");
      setLetters(d.letters || []);
    } catch (err: unknown) {
      setAiErr(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handlePrintBrief = () => {
    try {
      if (whiteLabel && firmName) {
        localStorage.setItem("matrix_whitelabel_firm", firmName);
      }
    } catch {}
    window.print();
  };

  const checkoutPassUrl = `https://checkout.dodopayments.com/buy/pdt_0NryTUNyfdta6f959Z51a?src=${encodeURIComponent(siteDomain.split(".")[0] + "_pro_suite")}&redirect_url=${encodeURIComponent(`https://${siteDomain}/toolkits/?status=success`)}`;

  return (
    <section
      id="pro-suite"
      className="my-10 rounded-2xl border border-slate-300 border-l-4 border-l-slate-900 bg-slate-50 p-6 sm:p-8 shadow-sm scroll-mt-20"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            AUTOMATED FULFILLMENT · PRE-FILLED BRIEF + WHITE-LABEL + AI LETTERS
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            Instant Pre-Filled Brief, Advisor White-Label Export &amp; AI Custom Letter Generator
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-3xl">
            Skip blank templates: enter your actual figures to compile an unwatermarked PDF brief, enable B2B Advisor White-Label branding, or generate 3 custom escalation letters powered by Cloudflare Workers AI.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {prefilled && (
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              Auto-filled from your recent calculation ✓
            </span>
          )}
          {unlocked && (
            <span className="rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-bold text-emerald-800">
              Pro Suite Active ✓
            </span>
          )}
        </div>
      </div>

      {!unlocked ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">Unlock Instant Pro Automation ($9.90 All-Access Pass)</div>
              <div>Includes unlimited pre-filled PDF briefs, B2B Advisor white-label exports, and AI 3-tier custom dispute letters across all 36 Matrix sites.</div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={checkoutPassUrl}
                data-offer-id="pdt_0NryTUNyfdta6f959Z51a"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-xs font-extrabold text-white no-underline whitespace-nowrap transition"
              >
                Unlock Pro Suite ($9.90) &rarr;
              </a>
              <span className="text-[11px] font-semibold text-emerald-700">
                14-Day Money-Back Guarantee · Instant AI &amp; PDF Delivery
              </span>
            </div>
          </div>
          <form onSubmit={verifyPass} className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Already have a key? PASS-XXXX-XXXX-XXXX-XXXX"
              className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 bg-white"
            />
            <button
              type="submit"
              disabled={verifying}
              className="rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
            >
              {verifying ? "Verifying..." : "Activate Key"}
            </button>
            {keyErr && <span className="text-xs text-red-600">{keyErr}</span>}
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <form onSubmit={handleGenerateLetters} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 no-print">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Counterparty Name</label>
                <input
                  type="text"
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder={defaultPartyPlaceholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Disputed / Calculated Amount</label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State / Jurisdiction</label>
                <input
                  type="text"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Core Issue / Facts (1–2 sentences)</label>
                <input
                  type="text"
                  value={issueSummary}
                  onChange={(e) => setIssueSummary(e.target.value)}
                  placeholder={defaultIssuePlaceholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Calculator Numbers (Optional)</label>
                <input
                  type="text"
                  value={calcSummary}
                  onChange={(e) => setCalcSummary(e.target.value)}
                  placeholder="e.g., 2.0% APR markup over 60 months"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            {/* B2B Advisor White-Label Controls */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whiteLabel}
                  onChange={(e) => setWhiteLabel(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Enable B2B Advisor White-Label PDF Header (Watermark-Free Client Export)
              </label>
              {whiteLabel && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    type="text"
                    value={firmName}
                    onChange={(e) => setFirmName(e.target.value)}
                    placeholder="Advisor / Firm Name (e.g., Pacific Coast Advisory)"
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                  />
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Prepared For Client (e.g., Jordan Smith)"
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loadingAi}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer transition"
              >
                {loadingAi ? "Generating 3 AI Letters..." : "Generate 3 Custom AI Letters →"}
              </button>
              <button
                type="button"
                onClick={handlePrintBrief}
                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 cursor-pointer transition"
              >
                Print / Save Pre-Filled PDF Brief
              </button>
              {aiErr && <span className="text-xs text-red-600">{aiErr}</span>}
            </div>
          </form>

          {/* Printable Pre-Filled Brief & AI Letters Output */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="border-b border-slate-200 pb-3 flex flex-wrap justify-between items-center gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {whiteLabel && firmName ? `Prepared by ${firmName}` : `${siteDomain} Automated Statutory Brief`}
                </div>
                <div className="text-base font-extrabold text-slate-900">
                  {whiteLabel && clientName ? `Client Matter: ${clientName} · ` : ""}
                  {partyName || defaultPartyPlaceholder} — {amount} ({stateCode})
                </div>
              </div>
              {aiMode && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {aiMode === "cloudflare_ai" ? "Generated via Cloudflare Workers AI" : "Verified Statutory Template"}
                </span>
              )}
            </div>

            <div className="text-xs text-slate-700 space-y-1">
              <div><strong>Issue:</strong> {issueSummary || defaultIssuePlaceholder}</div>
              {calcSummary && <div><strong>Verified Calculation:</strong> {calcSummary}</div>}
            </div>

            {letters.length > 0 && (
              <div className="space-y-4 pt-2">
                {letters.map((lt, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{lt.tier}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(lt.body);
                          setCopiedIdx(idx);
                          setTimeout(() => setCopiedIdx(null), 1800);
                        }}
                        className="no-print text-xs font-semibold text-emerald-700 underline cursor-pointer"
                      >
                        {copiedIdx === idx ? "Copied ✓" : "Copy Letter"}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-serif text-xs text-slate-800 leading-relaxed">{lt.body}</pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
