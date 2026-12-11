# RateFig SEO / CTR Optimization Playbook

Diagnosis is based on Google Search Console export `ratefig.com-Performance-on-Search-2026-08-04/`
(data window 2026-07-25 → 2026-08-02, ~10 days, new domain).

## 0. The headline finding (read this first)

**The "low CTR" is mostly a ranking problem, not a snippet problem.**

- Nearly every URL sits at **average position 17–114**. Below the top 10, organic
  CTR collapses toward ~0 regardless of how good the title/description is.
- The one page that ranks **#9.6** (`estimated-vs-actual-mortgage-payment`) earns a
  healthy **6.67% CTR** — proof the snippets are *fine* once a page reaches the
  first page.
- This is a brand-new domain (~10 days of data), so it is still in Google's
  "freshness / trust" ramp. CTR will rise mechanically as positions improve.

**Conclusion:** snippet polish + schema fix capture the *easy* wins and remove
penalties, but the real CTR lever is **getting more URLs into the top 10**. The
playbook below addresses both.

## 1. Root causes (ranked by impact)

| # | Cause | Evidence | Fix |
|---|-------|----------|-----|
| 1 | **Position too low (new-site ramp)** | 95% of queries rank 17–114; only 1 query in top 10 | Content depth, internal links, E-E-A-T, patience |
| 2 | **Broken / duplicate structured data** | Every blog & calculator injected a placeholder FAQ ("What is Page?") + a breadcrumb with literal `/blog/[slug]/` URL, duplicating real schemas | Removed (this patch); single source of truth in `Schema.tsx` |
| 3 | **Fabricated rating (policy risk)** | `SoftwareApplication` shipped a hardcoded 4.8/312 `aggregateRating` | Removed; rating is now opt-in from REAL data only |
| 4 | **Keyword cannibalization** | `mortgage-affordability-calculator`, `tools/affordability-calculator`, and `tools/mortgage-calculator` all target "affordability" near each other | Distinct intents + internal cross-links (§5) |
| 5 | **Missing/duplicate trailing-slash URL** | `trailingSlash: true` is set, but host may serve both `/path` and `/path/` | Host-level 301 to the canonical trailing-slash URL (§6) |
| 6 | **No OG image** | `public/og-image.png` was missing (shared snippets looked blank) | Generated branded 1200×630 OG image |

## 2. Title & meta description patterns (CTR-focused)

Keep titles **≤ 60 chars** and descriptions **≤ 155 chars** (GSC truncates past that).

**Pattern that wins clicks:** `[Primary keyword] + [Differentiator] + (Free / No Sign-Up)`.

Before → After examples:

| Page | Before (weak) | After (CTR-focused) |
|------|---------------|---------------------|
| Home | `RateFig - Free US Mortgage Calculators \| No Registration Required` | `Mortgage Calculators: Payments, Refinance & Affordability (Free)` |
| Refinance | `Mortgage Refinance Calculator 2026 - Break Even & Savings` | `Refinance Calculator: See Savings & Break-Even (Free, No Sign-Up)` |
| Affordability | `How Much House Can I Afford? Home Affordability Tool` | `How Much House Can I Afford? Free Affordability Calculator` |

Use the helper in `src/lib/seo.ts`:
```ts
import { makeCalculatorSeo, truncateDescription } from '@/lib/seo';
const seo = makeCalculatorSeo({
  tool: 'Refinance Calculator',
  primaryKeyword: 'refinance savings & break-even',
  benefit: 'See your monthly savings, total interest saved, and exact break-even point.',
});
// seo.title / seo.description are already CTR-shaped
```

## 3. Content & keyword layout (match search intent)

- **One intent per page.** Map each URL to a single search job:
  - `/tools/mortgage-calculator/` → "what's my monthly payment?"
  - `/mortgage-affordability-calculator/` → "how much house can I afford?"
  - `/tools/affordability-calculator/` → lender-style 28/36 PITI/PMT breakdown
  - `/tools/refinance-calculator/` → "should I refinance?"
- **Lead with the answer.** First 1–2 sentences should directly answer the query
  (Google extracts this for featured snippets / "People also ask").
- **H2 = question, H3 = sub-point.** Mirror how users phrase searches.
- **Add a FAQ block targeting PAA.** The `<FaqSection>` already renders real Q&A —
  expand it with the exact questions competitors' PAA boxes show.
- **Put the calculator ABOVE the fold** (already done) so bounce is low and
  dwell time is high — both correlate with ranking.

## 4. Structured data (do this, don't fake it)

`src/components/Schema.tsx` now provides single-source schemas:
- `WebSiteSchema` (root layout) → powers sitelinks.
- `OrganizationSchema` (root layout) → entity clarity.
- `ArticleSchema` (blog posts) → richer blog results.
- `BreadcrumbSchema` + `WebApplicationSchema` / `SoftwareApplicationSchema`
  (calculator pages) → breadcrumb + calculator rich result.

**Rule:** never hardcode `aggregateRating`. Google requires genuine ratings;
fabricated values risk a manual action. The rating fields in
`SoftwareApplicationSchema` are OFF unless you pass real `ratingValue`/`ratingCount`.

Validate after deploy: https://search.google.com/test/rich-results

## 5. Internal linking to stop cannibalization

Each calculator should **canonically own one keyword** and *link out* to the others
as "related tools" (already present in the prose). Add a small "Related tools"
strip on calculator pages so link equity flows and users (and Google) see the
distinction:
- Affordability page → link to Payment + Refinance + Rent-vs-Buy.
- Refinance page → link to Payment + Affordability + Break-even.

Do **not** have two pages competing for the exact same H1 keyword.

## 6. Fix the trailing-slash duplicate URL (host-level 301)

`next.config.mjs` already sets `trailingSlash: true`, so Next emits `/path/`.
But if the host also serves `/path` (no slash) without redirecting, Google may
see two URLs. Enforce a single canonical at the edge:

**Vercel (`vercel.json`):**
```json
{ "redirects": [{ "source": "/:path((?!.*/$|\\.).*)", "destination": "/:path/", "permanent": true }] }
```
**Netlify (`public/_redirects`):**
```
/* /:splat 301  (combined with the trailing-slash rule below)
/path  /path/ 301
```
**nginx:**
```nginx
rewrite ^([^.?]*[^/])$ $1/ permanent;
```

Verify in GSC → URL Inspection that only the `/path/` form is indexed.

## 7. A/B testing the title & description

Because this is a static export, you cannot vary the snippet per-request on the
server, and **GSC aggregates CTR by canonical URL** — it cannot see client-side
variants. Two valid methods:

**(a) Sequential GSC test (recommended for CTR).**
1. Ship variant A (edit `title`/`description` in the page's `metadata`).
2. Wait 2–4 weeks; record impressions + CTR from GSC for that URL.
3. Ship variant B; wait 2–4 weeks; record again.
4. Compare. Keep the winner, then test the next hypothesis.

**(b) GA4 variant engagement (optional, live).**
Use `src/components/SeoAbTest.tsx` + `src/lib/ab-test.ts` to randomize a snippet
per session and fire `seo_ab_view` / `seo_ab_click` events to GA4. This measures
on-page engagement by variant (not GSC CTR). Example:
```tsx
<SeoAbTest variants={[
  { name: 'control', title: '...', description: '...' },
  { name: 'v1_benefit_led', title: '...', description: '...' },
]} />
```

## 8. Priority action list

1. ✅ Removed duplicate/placeholder schemas from all 16 pages.
2. ✅ Removed fabricated rating; added `Article` + `WebSite` schemas.
3. ✅ Added `makeCalculatorSeo` / `truncateDescription` helpers.
4. ✅ Generated `public/og-image.png`.
5. ⬜ Add host-level trailing-slash 301 (§6).
6. ⬜ Expand FAQ blocks with PAA questions (§3).
7. ⬜ Build topical depth on the 2–3 URLs closest to page 1 to push them into top 10.
8. ⬜ Run sequential GSC title A/B on the highest-impression URL (§7a).
