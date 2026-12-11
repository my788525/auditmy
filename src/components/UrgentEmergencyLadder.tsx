"use client";

import React, { useState } from "react";

export interface UrgentSpec {
  key: string;
  domain: string;
  brand: string;
  authority: string;
  statute: string;
  urgency_badge: string;
  anchor_fee: string;
  lite_pdf_url: string;
  em_pid: string;
  em_price_str: string;
  em_name: string;
  ms_pid: string;
  ms_checkout: string;
  ms_price_str: string;
  ms_name: string;
}

export default function UrgentEmergencyLadder({ spec }: { spec: UrgentSpec }) {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [renderTs] = useState(() => Date.now());

  const handleLiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) return;
    const clean = email.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setStatus("error");
      setErrMsg("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    setErrMsg("");
    try {
      const resp = await fetch("https://send.lianu.com/api/report/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: clean,
          site: spec.domain,
          calculator_name: `${spec.brand} ${spec.em_name} (Lite Checklist)`,
          render_ts: renderTs,
          submit_ts: Date.now(),
          company_fax_id: honeypot,
          user_inputs: {
            Jurisdiction: "US",
            Currency: "USD",
            Page: typeof window !== "undefined" ? window.location.pathname : "/",
          },
          calculated_results: { Authority: spec.authority, Status: "Lite Unlocked" },
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.error || "Unable to unlock checklist.");
      setStatus("success");
      if (typeof window !== "undefined") {
        const a = document.createElement("a");
        a.href = spec.lite_pdf_url;
        a.download = spec.lite_pdf_url.split("/").pop() || "checklist.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (err: any) {
      setStatus("error");
      setErrMsg(err?.message || "Request failed.");
    }
  };

  return (
    <section id="urgent-action-suite" className="my-12 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-6 md:p-8 space-y-6 shadow-xl">
      {/* Institutional 85% Progress & Real Statutory Window */}
      <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Case Assessment Progress: 85% Complete</span>
          <span className="font-mono text-[11px] text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2.5 py-0.5 rounded-md">
            {spec.urgency_badge}
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 rounded-full" style={{ width: "85%" }} />
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
          <span className="text-emerald-400 font-semibold">✓ Step 1: Statutory Benchmark Computed</span>
          <span className="text-sky-300 font-semibold">Step 2: Export Formal Notices &amp; Offline Audit Kit →</span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-xs font-bold uppercase tracking-widest text-sky-400">
          2026 Urgent Action &amp; Peace-of-Mind Toolkits • {spec.authority}
        </div>
        <h2 className="text-2xl font-extrabold">
          Protect Your Position Before Statutory Deadlines Close
        </h2>
        <p className="text-sm text-slate-300">
          Benchmark: <strong>{spec.anchor_fee}</strong> vs. instant self-service documentation ({spec.statute}).
        </p>
      </div>

      {/* Pre-Checkout 6-File Value Visualization */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-700/80 p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-mono font-bold text-emerald-400 uppercase tracking-wider">
              📦 Unzipped Master Suite Contents (6 Files · ZIP_STORED)
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
              100% OFFLINE · DISCREET
            </span>
          </div>
          <div className="font-mono text-[11px] space-y-1 text-slate-200">
            <div className="text-sky-300 font-bold">📁 {spec.key}-Master-Suite-2026.zip</div>
            <div className="pl-3 flex justify-between"><span>├── 📄 00_START_HERE_Executive_Briefing_2026.pdf</span><span className="text-slate-400">Roadmap</span></div>
            <div className="pl-3 flex justify-between"><span>├── 📘 01_US_Master_Statutory_Advisory_Manual_2026.pdf</span><span className="text-slate-400">Full Guide</span></div>
            <div className="pl-3 flex justify-between text-amber-300"><span>├── 📊 02_US_Multi_Scenario_Workstation_2026.xlsx</span><span className="text-amber-400">5-Tab Live</span></div>
            <div className="pl-3 flex justify-between text-sky-200"><span>├── 📝 03_US_Out_Of_The_Box_Legal_Templates_2026.docx</span><span className="text-sky-400">Editable Word</span></div>
            <div className="pl-3 flex justify-between text-emerald-300"><span>├── 🌐 04_US_Offline_Statutory_Calculator_Tool_2026.html</span><span className="text-emerald-400">Standalone</span></div>
            <div className="pl-3 flex justify-between"><span>└── ⚖️ 05_US_Legislation_&_Official_Interpretation_2026.pdf</span><span className="text-slate-400">Citations</span></div>
          </div>
        </div>
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
          <div className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
            🔒 Discreet &amp; Private Execution
          </div>
          <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside">
            <li>Zero server storage of your personal case figures</li>
            <li>Discreet Dodo Payments billing statement</li>
            <li>Instant browser ZIP download + email backup</li>
            <li>30-Day Unconditional Refund Guarantee</li>
          </ul>
        </div>
      </div>

      {/* 3-Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl bg-white text-slate-900 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold">
              FREE LITE EDITION
            </span>
            <h3 className="text-lg font-extrabold">2026 Rapid Action Quick-Check (.PDF)</h3>
            <p className="text-xs text-slate-600">
              Immediate red-flag checklist &amp; statutory deadline summary. Free instant download.
            </p>
          </div>
          {status === "success" ? (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 font-semibold space-y-2">
              <div>✓ Lite PDF Unlocked! Download started.</div>
              <a href={spec.lite_pdf_url} download className="underline text-emerald-700 block">
                Click here if PDF did not start →
              </a>
              <div className="pt-2 border-t border-emerald-200 text-[11px] font-normal text-slate-700 space-y-1.5">
                <div><strong>Next Step:</strong> Want the 3-tab Excel &amp; step-by-step action scripts?</div>
                <a
                  href={`https://checkout.dodopayments.com/buy/${spec.em_pid}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                  target="_blank" rel="nofollow sponsored noopener noreferrer"
                  onClick={() => {
                    fetch("https://send.lianu.com/api/vip/track-click", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ site: spec.domain, product_id: spec.em_pid, source: "urgent_lite_bridge" }),
                    }).catch(() => {});
                  }}
                  className="inline-block w-full py-2 px-3 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-center transition"
                >
                  Add Emergency Pack ({spec.em_price_str}) →
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLiteSubmit} className="space-y-2">
              <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
              <input
                type="email" required placeholder="Enter email for instant PDF..." value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 outline-none"
              />
              {errMsg && <p className="text-xs text-rose-600 font-semibold">{errMsg}</p>}
              <button type="submit" disabled={status === "loading"} className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer">
                {status === "loading" ? "Unlocking..." : "Download Free Lite PDF →"}
              </button>
            </form>
          )}
        </div>

        <div className="rounded-xl bg-amber-50 text-slate-900 border-2 border-amber-400 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[11px] font-bold">
                EMERGENCY PACK
              </span>
              <span className="text-xl font-black text-slate-950">{spec.em_price_str}</span>
            </div>
            <h3 className="text-lg font-extrabold">{spec.em_name}</h3>
            <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
              <li>2026 Action Manual &amp; Deadline Roadmap (.PDF)</li>
              <li>Word-for-Word Filing &amp; Escalation Scripts</li>
              <li>3-Tab Live Formula Audit Workbook (.XLSX)</li>
            </ul>
          </div>
          <div className="space-y-1.5">
            <a
              href={`https://checkout.dodopayments.com/buy/${spec.em_pid}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
              target="_blank" rel="nofollow sponsored noopener noreferrer"
              onClick={() => {
                fetch("https://send.lianu.com/api/vip/track-click", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ site: spec.domain, product_id: spec.em_pid, source: `urgent_${spec.key}_em` }),
                }).catch(() => {});
              }}
              className="block w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold text-center transition shadow"
            >
              Get Instant Emergency Pack ({spec.em_price_str}) →
            </a>
            <div className="text-[10px] text-center text-slate-600">
              🧾 Instant Receipt • 30-Day Guarantee
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-800 border-2 border-sky-400 text-white p-5 flex flex-col justify-between space-y-4 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-400 text-slate-950 text-[11px] font-black">
                RECOMMENDED · 6 FILES
              </span>
              <span className="text-xl font-black text-sky-300">{spec.ms_price_str}</span>
            </div>
            <h3 className="text-lg font-extrabold">{spec.ms_name}</h3>
            <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
              <li>Executive Briefing + Master Manual + Statute PDF</li>
              <li>5-Tab Multi-Scenario Excel Workstation (.XLSX)</li>
              <li>Editable Legal / Demand Templates (.DOCX)</li>
              <li>Offline Interactive Calculator Tool (.HTML)</li>
            </ul>
          </div>
          <div className="space-y-1.5">
            <a
              href={`${spec.ms_checkout}${email ? `?email=${encodeURIComponent(email)}` : ""}`}
              target="_blank" rel="nofollow sponsored noopener noreferrer"
              onClick={() => {
                fetch("https://send.lianu.com/api/vip/track-click", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ site: spec.domain, product_id: spec.ms_pid, source: `urgent_${spec.key}_master` }),
                }).catch(() => {});
              }}
              className="block w-full py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold text-center transition shadow"
            >
              Unlock Complete 6-File Suite ({spec.ms_price_str}) →
            </a>
            <div className="text-[10px] text-center text-slate-400">
              🛡️ Discreet Billing • Keep Offline HTML Tool Even on Refund
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
