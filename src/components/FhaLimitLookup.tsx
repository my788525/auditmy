'use client';

// FHA loan limit ZIP lookup (2026).
// ZIP → state via the official ZIP table (public/data/zip-state.json, 40,426
// ZIPs, derived from GSA per diem ZIP data). Limits are HUD/FHA 2026 figures
// (floor $541,287 / ceiling $1,249,125 / AK-HI-GU-VI special $1,873,687),
// verified 2026-08-19 from HUD FHA Single Family and bankrate/lenders-network.
import { useEffect, useRef, useState } from 'react';

interface ZipStateData { states: string[]; zips: [number, number][] }

const LIMITS = {
  floor: 541287,
  ceiling: 1249125,
  special: 1873687,
  multi: { floor2: 693050, floor3: 837700, floor4: 1041125, ceil2: 1599375, ceil3: 1933200, ceil4: 2402625 },
};

const SPECIAL = new Set(['AK', 'HI', 'GU', 'VI']);
// Verified high-cost metros that hit or approach the ceiling (HUD high-cost list examples)
const HIGH_COST_HINTS = [
  'San Francisco, CA', 'New York City (Manhattan/Bronx), NY', 'Los Angeles, CA',
  'Honolulu, HI', 'San Jose, CA', 'Boston, MA', 'Washington, D.C. metro', 'Seattle, WA', 'Denver, CO',
];

function findByZip(zips: [number, number][], zip: number): number {
  let lo = 0, hi = zips.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const z = zips[mid][0];
    if (z === zip) return zips[mid][1];
    if (z < zip) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

export default function FhaLimitLookup() {
  const [zip, setZip] = useState('');
  const [data, setData] = useState<ZipStateData | null>(null);
  const [state, setState] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const ref = useRef<ZipStateData | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/data/zip-state.json')
      .then((r) => r.json())
      .then((d: ZipStateData) => { if (alive) { ref.current = d; setData(d); } })
      .catch(() => alive && setError(true));
    return () => { alive = false };
  }, []);

  const lookup = (v: string) => {
    const clean = v.replace(/\D/g, '').slice(0, 5);
    setZip(clean);
    if (clean.length !== 5 || !ref.current) { setState(null); return; }
    const idx = findByZip(ref.current.zips, parseInt(clean, 10));
    setState(idx === -1 ? null : ref.current.states[idx]);
  };

  const tier = state ? (SPECIAL.has(state) ? 'special' : 'standard') : null;
  const limit = tier === 'special' ? LIMITS.special : tier === 'standard' ? LIMITS.floor : null;

  const inStyle: React.CSSProperties = {
    width: 110, padding: '9px 12px', fontSize: 15, border: '1px solid #cbd5e1', borderRadius: 8, fontFamily: 'inherit',
  };

  return (
    <div className="calculator-shell" style={{ fontFamily: 'inherit' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <label htmlFor="fha-zip" style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>ZIP code</label>
        <input
          id="fha-zip" inputMode="numeric" maxLength={5} placeholder="e.g. 10001" value={zip}
          onChange={(e) => lookup(e.target.value)}
          style={inStyle}
        />
        {!data && !error && <span style={{ fontSize: 13, color: '#64748b' }}>Loading ZIP data…</span>}
        {error && <span style={{ fontSize: 13, color: '#b91c1c' }}>Data failed to load — refresh.</span>}
      </div>

      {state && tier === 'standard' && (
        <div className="answer-box" style={{ marginTop: 14 }}>
          <strong>ZIP {zip} → {state}</strong>
          <div style={{ marginTop: 8, fontSize: 14, display: 'grid', gap: 4 }}>
            <div>FHA single-family limit (standard county): <strong>${LIMITS.floor.toLocaleString('en-US')}</strong></div>
            <div>2-unit: ${LIMITS.multi.floor2.toLocaleString('en-US')} · 3-unit: ${LIMITS.multi.floor3.toLocaleString('en-US')} · 4-unit: ${LIMITS.multi.floor4.toLocaleString('en-US')}</div>
          </div>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 8 }}>
            This applies to ~80% of counties. If the county is a HUD high-cost area the limit can be higher, up to{' '}
            <strong>${LIMITS.ceiling.toLocaleString('en-US')}</strong>. High-cost examples: {HIGH_COST_HINTS.slice(0, 5).join(', ')}.
          </p>
        </div>
      )}

      {state && tier === 'special' && (
        <div className="answer-box" style={{ marginTop: 14 }}>
          <strong>ZIP {zip} → {state} (special exception area)</strong>
          <div style={{ marginTop: 8, fontSize: 14 }}>
            FHA single-family limit: <strong>${LIMITS.special.toLocaleString('en-US')}</strong>
            <span style={{ color: '#64748b', fontSize: 13 }}> (higher construction-cost adjustment)</span>
          </div>
        </div>
      )}

      {zip.length === 5 && !state && (
        <p style={{ fontSize: 13, color: '#b91c1c', marginTop: 10 }}>
          ZIP {zip} not found — the standard FHA floor of ${LIMITS.floor.toLocaleString('en-US')} applies unless HUD lists the county as high-cost.
        </p>
      )}

      <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 12 }}>
        2026 FHA limits effective Jan 1, 2026 (HUD FHA Single Family). Floor = 65% of the $832,750 conforming limit;
        ceiling = 150%. Verify your exact county with the official HUD lookup (entp.hud.gov/idapp/html/hicostlook.cfm).
        Retrieved 2026-08-19.
      </p>
    </div>
  );
}
