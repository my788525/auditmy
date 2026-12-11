// Title / description A/B testing utilities for SEO snippets.
//
// IMPORTANT CONTEXT (read before using):
// This site is a static export (`output: 'export'`), so there is no server
// runtime to vary the snippet at request time. That means:
//   1. Google Search Console aggregates CTR by CANONICAL URL. It cannot tell
//      two client-side variants apart — every variant is crawled as the
//      default (control) title from the pre-rendered HTML.
//   2. Genuine CTR experiments in GSC must therefore be SEQUENTIAL: ship one
//      title for 2–4 weeks, record GSC CTR/impressions, then ship the next,
//      and compare. (Documented in SEO-OPTIMIZATION-PLAYBOOK.md.)
//   3. These client-side helpers are best used to measure ENGAGEMENT and
//      on-page conversion by variant in GA4 (seo_ab_view / seo_ab_click),
//      which IS variant-aware. They also let you preview a snippet variant
//      live without a redeploy.
//
// For a static site, combine both: use sequential GSC tests for CTR, and
// optionally layer this component to capture variant engagement in GA4.

export interface SeoVariant {
  /** Stable id, e.g. "control" | "v1_benefit_led" | "v2_question". */
  name: string;
  title: string;
  description: string;
}

const STORAGE_KEY = 'ratefig_seo_ab_variant';

function randomIndex(n: number): number {
  return Math.floor(Math.random() * n);
}

/**
 * Pick a variant and persist it for the session so a returning visitor in the
 * same tab sees a consistent snippet (avoids title flicker on navigation).
 */
export function getSeoVariant(variants: SeoVariant[]): SeoVariant | null {
  if (typeof window === 'undefined' || variants.length === 0) return null;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      const found = variants.find((v) => v.name === stored);
      if (found) return found;
    }
    const pick = variants[randomIndex(variants.length)];
    window.sessionStorage.setItem(STORAGE_KEY, pick.name);
    return pick;
  } catch {
    return variants[randomIndex(variants.length)];
  }
}

/** Rewrite the visible <title> and meta description to the chosen variant. */
export function applySeoVariant(v: SeoVariant): void {
  if (typeof document === 'undefined') return;
  document.title = v.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', v.description);
}

/** Fire a GA4 event when gtag is present; no-op otherwise. */
export function trackSeoAb(event: string, variantName: string): void {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (typeof gtag === 'function') {
    gtag('event', event, { seo_ab_variant: variantName });
  }
}
