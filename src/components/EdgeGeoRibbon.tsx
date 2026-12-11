"use client";

import React, { useEffect, useState } from "react";

const REGION_MAP: Record<string, { label: string; slug: string; flag: string; note: string }> = {
  GB: { label: "United Kingdom", slug: "/uk/", flag: "🇬🇧", note: "£ GBP • HMRC / FCA Rules" },
  UK: { label: "United Kingdom", slug: "/uk/", flag: "🇬🇧", note: "£ GBP • HMRC / FCA Rules" },
  CA: { label: "Canada", slug: "/ca/", flag: "🇨🇦", note: "C$ CAD • CRA / OSFI Rules" },
  AU: { label: "Australia", slug: "/au/", flag: "🇦🇺", note: "A$ AUD • ATO / APRA Rules" },
  IE: { label: "Ireland", slug: "/ie/", flag: "🇮🇪", note: "€ EUR • Revenue.ie / CBI Rules" },
  NZ: { label: "New Zealand", slug: "/nz/", flag: "🇳🇿", note: "NZ$ NZD • IRD / MBIE Rules" },
  SG: { label: "Singapore", slug: "/sg/", flag: "🇸🇬", note: "S$ SGD • MAS / IRAS / MOM Rules" },
};

export default function EdgeGeoRibbon() {
  const [match, setMatch] = useState<{ label: string; slug: string; flag: string; note: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (sessionStorage.getItem("edge_geo_ribbon_dismissed") === "1") return;
      const p = window.location.pathname.toLowerCase();
      if (/^\/(uk|ca|au|ie|nz|sg)(\/|$)/.test(p)) return;
      fetch("/cdn-cgi/trace", { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : ""))
        .then((txt) => {
          const m = txt.match(/loc=([A-Z]{2})/);
          if (m && m[1] && REGION_MAP[m[1]]) {
            setMatch(REGION_MAP[m[1]]);
          }
        })
        .catch(() => {});
    } catch {}
  }, []);

  if (!match) return null;

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-700 px-4 py-2 text-xs">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span>{match.flag}</span>
          <span>
            Visiting from <strong>{match.label}</strong>? Switch to our 2026 {match.label} Edition ({match.note}):
          </span>
          <a href={match.slug} className="font-bold text-sky-400 hover:text-sky-300 underline">
            Open {match.label} Calculator →
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            try { sessionStorage.setItem("edge_geo_ribbon_dismissed", "1"); } catch {}
            setMatch(null);
          }}
          aria-label="Dismiss region notice"
          className="text-slate-400 hover:text-white px-1.5 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
