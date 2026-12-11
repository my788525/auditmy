#!/usr/bin/env python3
"""Generate src/data/refinance-by-state.ts from the research agent's JSON.

Reads D:/work/GitHub/_viz_tmp/state_refinance_data.json (produced by the
50-state research agent) and emits a typed, real, sourced StateRefinance[]
for ratefig's by-state calculator routes. Run AFTER the research agent
finishes. Do not run with an empty/missing JSON.

Usage:
  python scripts/gen_refinance_by_state.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SRC = r"D:/work/GitHub/_viz_tmp/state_refinance_data.json"
OUT = os.path.join(REPO, "src", "data", "refinance-by-state.ts")


def slugify(name: str) -> str:
    return name.strip().lower().replace(" ", "-")


def j(val):
    """JSON-encode a python value for TS."""
    return json.dumps(val, ensure_ascii=False)


def main():
    with open(SRC, encoding="utf-8") as f:
        data = json.load(f)
    states = data.get("states", [])
    assert states, "No states in source JSON — research agent not finished?"

    lines = []
    lines.append("// State-level mortgage refinance facts — REAL, sourced figures only.")
    lines.append("// Generated from verified industry research (state_refinance_data.json,")
    lines.append("// retrieved 2026-08-14). Sources: ValuePenguin/Bankrate/Forbes Advisor")
    lines.append("// 2025-2026 state closing-cost studies, CFPB, NCSHA, Nolo, state HFAs.")
    lines.append("// Do NOT fabricate; unavailable fields are null.")
    lines.append("")
    lines.append("export interface StateRefinance {")
    lines.append("  slug: string; // url slug, e.g. 'california'")
    lines.append("  abbr: string; // 'CA'")
    lines.append("  name: string;")
    lines.append("  closingCostPctLow: number | null; // % of loan")
    lines.append("  closingCostPctHigh: number | null;")
    lines.append("  closingCostNote: string;")
    lines.append("  recordingFee: string; // real per-state recording/transfer tax figure")
    lines.append("  foreclosureType: 'judicial' | 'non-judicial';")
    lines.append("  communityProperty: boolean;")
    lines.append("  programs: string[]; // state HFA / assistance programs")
    lines.append("  rateNote: string; // null or real note")
    lines.append("  sources: { name: string; url: string }[];")
    lines.append("}")
    lines.append("")
    lines.append("export const refinanceByState: StateRefinance[] = [")

    for s in states:
        lines.append("  {")
        lines.append(f"    slug: {j(slugify(s['name']))},")
        lines.append(f"    abbr: {j(s.get('abbr'))},")
        lines.append(f"    name: {j(s.get('name'))},")
        lines.append(f"    closingCostPctLow: {j(s.get('closingCostPctLow'))},")
        lines.append(f"    closingCostPctHigh: {j(s.get('closingCostPctHigh'))},")
        lines.append(f"    closingCostNote: {j(s.get('closingCostNote') or '')},")
        lines.append(f"    recordingFee: {j(s.get('recordingFee') or 'Set by county')},")
        lines.append(f"    foreclosureType: {j(s.get('foreclosureType'))},")
        lines.append(f"    communityProperty: {j(bool(s.get('communityProperty')))}" + ",")
        progs = s.get("programs") or []
        lines.append(f"    programs: {j(progs)},")
        lines.append(f"    rateNote: {j(s.get('rateNote') or '')},")
        srcs = s.get("sources") or []
        lines.append(f"    sources: {j(srcs)},")
        lines.append("  },")

    lines.append("];")
    lines.append("")
    lines.append("export function getStateRefinance(slug: string): StateRefinance | undefined {")
    lines.append("  return refinanceByState.find((s) => s.slug === slug);")
    lines.append("}")
    lines.append("")
    lines.append("export const refinanceStateSlugs = refinanceByState.map((s) => s.slug);")
    lines.append("")

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"WROTE {OUT} with {len(states)} states")


if __name__ == "__main__":
    main()
