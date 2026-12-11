# RateFig — Content & SEO / GEO Analysis (2026)

> Analysis-only report. No code was modified. Covers the canonical repo `D:/work/GitHub/ratefig` (Next.js 15 App Router, markdown content pipeline). Note: `mortgagefig.com` was an old internal repository name for this same site — it was **never a registered domain**, and the repository has since been removed. The canonical live domain is **ratefig.com**.

## 0. Canonical (single site)
- **`ratefig`** = the single canonical site: Next.js 15, App Router, `content/articles/*.md` pipeline (100+ articles), rich GEO components (`Schema.tsx`, `FaqSection`, `SourcesGrid`, `BreadcrumbSchema`, `SoftwareApplicationSchema`), A/B + SEO infra.
- **Domain:** the live domain is **ratefig.com**. The old internal name `mortgagefig.com` was never a registered domain and its repository has been removed — there is now exactly one codebase and one domain, so no duplicate-content / canonical conflict remains.
- Note: `AGENTS.md`/`CLAUDE.md` in this repo are stale Astro boilerplate (they reference `astro dev`); they do **not** actually contain a "RateFig.com == mortgagefig.com" statement, and should be updated to Next.js commands.

## 1. Snapshot (canonical = ratefig)
- **Stack:** Next.js 15.1 (App Router, `output:export`), React 19, Tailwind 4, markdown via gray-matter/remark. `src/app/tools/*` (mortgage, affordability, refinance, rent-vs-buy, apr, dti-ratio), `src/app/average-mortgage-rate`, `src/app/blog/[slug]` (100+ `content/articles/*.md`).
- **Coverage:** Deep mortgage vertical — payments, amortization, APR vs rate, DTI, affordability (28/36), refinance break-even, rent-vs-buy, plus 100+ topical articles (FHA/VA/conventional, ARM, points, closing costs, credit score, first-time buyer, by-state grants).
- **Engine:** `src/lib/mortgage.ts` — pure amortization/PMI/property-tax math, **rate-agnostic (user inputs rate)**. No stale hardcoded rate. `mortgage.js` (Astro) is a faithful port.
- **GEO infra (strong):** `Schema.tsx` emits `BreadcrumbList`, `SoftwareApplication`, `Article`, `WebSite`, `Organization`; `SourcesGrid` + `FaqSection` on key pages; `average-mortgage-rate` page uses sourced Freddie Mac PMMS history.

## 2. Trust Risks (file refs)
**Mostly strong.** Verified 2026 figures:
- **FHFA 2026 conforming limit** stated as "$832,750 most areas, up to $1,249,125 high-cost" (`src/app/average-mortgage-rate/page.tsx` line 172) — **CORRECT** (FHFA, effective Jan 1 2026). ✓
- **Mortgage rate history** (2020–2025 table, lines 88-93) matches Freddie Mac PMMS (2024 6.72%, 2025 ~6.6%). ✓
- **FICA/withholding:** N/A here (mortgage site). Engine rate-agnostic. ✓

**Real risks:**
1. **Missing CURRENT 2026 weekly rate.** `average-mortgage-rate/page.tsx` shows history through 2025 but **no 2026 weekly figure**. Verified: **30-yr fixed = 6.69%, 15-yr = 6.01% as of Aug 6, 2026** (Freddie Mac PMMS). The page misses the "what is the mortgage rate today?" query and looks slightly dated. Add a sourced "current national average" block (Freddie Mac, weekly Thursday) with retrieval date. Do NOT hardcode a fake number — pull/state the latest weekly release.
2. **No `FAQPage` JSON-LD (top GEO gap).** `src/components/Schema.tsx` builds Breadcrumb/WebApplication/Article/WebSite/Organization but **NOT `FAQPage`**. Yet pages render rich `faqItems` (`average-mortgage-rate` lines 29-37). Google can't use that FAQ for rich results / AI Overviews without JSON-LD. **Add a `FAQPage` schema component and feed it the existing `faqs` arrays.**
3. **Default calculator rate check.** Verify `src/app/tools/mortgage-calculator` default rate is a sensible placeholder, not a stale "current" number (e.g., 6.69% is fine as a 2026 default, but label it as illustrative, not live).
4. **Article freshness:** `best-mortgage-lenders-2026.md`, `best-time-refinance-2026.md` etc. must cite 2026 rates (6.69%/6.01%) and 2026 FHFA limits; audit for any 2025 holdover.
5. ~~Legacy `mortgagefig.com` duplicate~~ — resolved: the old `mortgagefig.com` repository has been removed; ratefig.com is the sole canonical domain (see §0).

## 3. White-Area Map (anti-AI moat)
Mortgage is a deep, defensible vertical (distinct from AllMoneyCalc's generic loans). Moat = **current, jurisdiction-specific, comparison/go-no-go**:
- **Live mortgage-rate tracker** (weekly Freddie Mac 30/15/5-1 ARM + FHA/VA relationships) with retrieval date — AI Overviews give a stale single number; a dated, sourced snapshot wins.
- **State-specific mortgage costs:** state mortgage/transfer taxes, closing-cost ranges by state, property-tax-by-county matrix.
- **APR vs note-rate explainer** with a real APR calculator (already have `tools/apr-calculator`) + "why your APR ≠ rate" go/no-go.
- **Buydown / points 2026** optimizer using current 6.69% (break-even with live rates).
- **Assumable & VA/no-down** comparisons; **refinance break-even** with current rates; **rent-vs-buy** by metro (already strong).
- **By-state first-time buyer grants** (article exists) → turn into a sortable 50-state matrix.
- **Avoid** duplicating AllMoneyCalc's generic personal-loan / auto-loan tools.

## 4. Competitor & AIO Gap
- **Competitors:** Bankrate, NerdWallet, mortgagecalculator.org, Calculator.net — cover generic mortgage calc + rate tables.
- **What AI Overviews answer vs. fail:** AI answers "what is APR" / "30-yr rate formula" (commodity). It FAILS on: current dated rate, state-specific closing/mortgage taxes, by-state grant matrix, personalized refinance break-even with live rates, "should I buy points now" go/no-go — RateFig's white areas.
- **AIO gaps:** (a) **add `FAQPage` JSON-LD** (the #1 fix — content already exists); (b) `DirectAnswer` in first 100 words on tool + article pages; (c) data tables need `source + year + retrieval date` (average-mortgage-rate does this well — replicate site-wide); (d) topical hubs linking tools↔articles (internal linking); (e) the old `mortgagefig.com` duplicate has been retired (repository removed).

## 5. Prioritized Plan
### P0 (trust + GEO quick win)
- **Add `FAQPage` JSON-LD component** in `src/components/Schema.tsx`; emit it from every page that has a `faqs`/`faqItems` array (start `average-mortgage-rate`, all `tools/*`, blog posts).
- **Add CURRENT 2026 rate block** to `average-mortgage-rate/page.tsx`: "30-yr fixed 6.69%, 15-yr 6.01% (Freddie Mac PMMS, week of Aug 6 2026)" + retrieval date; schedule weekly update.
- **Canonical:** `ratefig` is canonical at `ratefig.com`; preserve URLs.

### P1 (moat)
- **50-state mortgage/closing-tax + property-tax matrix** (hub + tool).
- **By-state first-time-buyer grants matrix** (sortable) from existing articles.
- **Points/buydown optimizer** using live 6.69%; **refinance break-even** with current rates.
- `DirectAnswer` block + `source/year/retrieval` on every data table.

### P2 (expansion)
- **Live rate API/CSV ingest** (or manual weekly refresh) for the tracker.
- Topical hubs: "Buy a home", "Refinance", "Loan programs" linking tools↔articles.
- Verify Article schema `author` is a named human (YMYL) not just "RateFig".

## 6. Guardrails Reminder
- **Never fabricate** rates or citations — mortgage rates must cite Freddie Mac PMMS with the weekly date; never invent a "today" number.
- **Never add `aggregateRating`** without real review data (Schema.tsx already guards this — keep OFF).
- Keep YMYL disclaimer + affiliate disclosure visible (mortgage = YMYL + affiliate).
- **Preserve URLs** through consolidation; 301 moved slugs.
- Refresh the current-rate block weekly (Freddie Mac Thursday release).
