// Step 1 + Step 6: Internal link optimization for RateFig articles.
//
// 1. Replaces generic "RateFig mortgage calculator" anchor text with semantic
//    anchors matched to the link target (refinance / affordability / mortgage).
// 2. Adds contextual in-body links to the high-impression pre-approval article
//    from 15+ related articles, using varied natural anchor text.
// 3. Adds the pre-approval article to the `related:` frontmatter of related
//    articles so it surfaces in the "Continue Learning" section.
// 4. Fixes CTA hrefs in migrated articles whose CTA was topic-mismatched.
//
// Run: node scripts/optimize-internal-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = path.join(__dirname, '..', 'content', 'articles');
const PREAPPROVAL_SLUG = 'mortgage-pre-approval-pre-qualification';
const PREAPPROVAL_URL = `/blog/${PREAPPROVAL_SLUG}/`;

// ---- Step 1a: anchor text replacement ----
// Map: target URL -> array of natural anchor text variants (cycled by slug hash)
const ANCHOR_MAP = {
  '/tools/refinance-calculator/': [
    'refinance calculator',
    'mortgage refinance calculator',
    'free refinance calculator',
    'refinance savings calculator',
  ],
  '/mortgage-affordability-calculator/': [
    'mortgage affordability calculator',
    'how much house you can afford',
    'home affordability calculator',
    'affordability calculator',
  ],
  '/tools/affordability-calculator/': [
    'affordability calculator',
    'DTI calculator',
    'how much house can I afford',
  ],
  '/tools/mortgage-calculator/': [
    'mortgage calculator',
    'free mortgage calculator',
    'monthly payment calculator',
  ],
};

function hash(s) {
  return [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100000, 7);
}

function fixAnchorText(raw, slug) {
  let out = raw;
  const h = hash(slug);
  for (const [url, variants] of Object.entries(ANCHOR_MAP)) {
    // Match [old anchor](url) where old anchor contains "RateFig" or is generic
    const re = new RegExp(
      `\\[([^\\]]*RateFig[^\\]]*|free (?:mortgage|refinance) calculator[^\\]]*)\\]\\(${url.replace(/\//g, '\\/')}\\)`,
      'gi',
    );
    let idx = 0;
    out = out.replace(re, (match, oldAnchor) => {
      // Keep the first occurrence of a calculator link as-is if it already has
      // good anchor text; only replace generic/branded anchors.
      const lower = oldAnchor.toLowerCase();
      if (
        lower.includes('ratemortgage') ||
        lower.includes('ratefig') ||
        (lower === 'free mortgage calculator' && url !== '/tools/mortgage-calculator/')
      ) {
        const variant = variants[(h + idx) % variants.length];
        idx++;
        return `[${variant}](${url})`;
      }
      return match;
    });
  }
  return out;
}

// ---- Step 1b: add pre-approval contextual links ----
// Articles whose topic naturally relates to pre-approval / pre-qualification.
// These are actual slugs that exist in content/articles/.
const PREAPPROVAL_LINK_SLUGS = [
  'what-is-a-mortgage',
  'how-does-a-mortgage-work',
  'first-time-home-buyer-checklist',
  'first-time-buyer-mistakes',
  'first-time-buyer-vs-repeat-buyer',
  'first-time-buyer-with-student-debt',
  'first-time-buyer-grants-by-state',
  'first-time-buyer-tax-credits',
  'should-first-time-buyers-wait',
  'how-much-house-can-first-time-buyer-afford',
  'how-much-down-payment-do-i-need',
  'down-payment-assistance-programs',
  'down-payment-size-lifetime-cost',
  'gift-funds-for-down-payment',
  'mortgage-amortization-first-time-buyers',
  'pre-approval-vs-pre-qualification',
  'first-time-mortgage-payment',
  'authorized-user-credit-score-mortgage',
];

// Natural link sentences — varied to avoid footprint patterns.
const PREAPPROVAL_SENTENCES = [
  `Before you apply, read our [complete guide to mortgage pre-approval and pre-qualification](${PREAPPROVAL_URL}) to understand the difference and what documents you will need.`,
  `If you have not started yet, our [mortgage pre-approval guide](${PREAPPROVAL_URL}) walks through the process, timeline, and paperwork step by step.`,
  `Getting [pre-approved for a mortgage](${PREAPPROVAL_URL}) first gives you a realistic budget and shows sellers you are a serious buyer.`,
  `For a full walkthrough of the pre-qualification and pre-approval steps, see our [mortgage pre-approval guide](${PREAPPROVAL_URL}).`,
  `We cover the pre-approval timeline and document checklist in our [mortgage pre-approval and pre-qualification guide](${PREAPPROVAL_URL}).`,
];

// ---- Step 6: CTA fixes for migrated articles ----
const CTA_FIXES = {
  'mortgage-pre-approval-pre-qualification': '/mortgage-affordability-calculator/',
  'biweekly-mortgage-payments': '/tools/mortgage-calculator/',
  'down-payment-size-lifetime-cost': '/mortgage-affordability-calculator/',
  'plan-mortgage-payoff-strategy': '/tools/mortgage-calculator/',
  'home-equity-explained': '/tools/mortgage-calculator/',
  'how-loan-term-affects-total-cost': '/tools/mortgage-calculator/',
  'jumbo-vs-conventional-loan': '/tools/mortgage-calculator/',
  'balloon-mortgage-pros-cons': '/tools/mortgage-calculator/',
  'renting-vs-buying-2026': '/rent-vs-buy-calculator/',
  'estimated-vs-actual-mortgage-payment': '/tools/mortgage-calculator/',
};

// ---- main ----
const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'));
let anchorFixed = 0;
let preapprovalLinksAdded = 0;
let ctaFixed = 0;

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const fp = path.join(ARTICLES_DIR, file);
  let raw = fs.readFileSync(fp, 'utf8');
  const orig = raw;

  // Step 1a: fix anchor text
  raw = fixAnchorText(raw, slug);

  // Step 1b: add contextual pre-approval link to relevant articles
  if (
    PREAPPROVAL_LINK_SLUGS.includes(slug) &&
    slug !== PREAPPROVAL_SLUG &&
    !raw.includes(PREAPPROVAL_URL)
  ) {
    const h = hash(slug);
    const sentence = PREAPPROVAL_SENTENCES[h % PREAPPROVAL_SENTENCES.length];
    // Insert before the last H2 (typically "What to Do Next" or "Conclusion")
    const lastH2Idx = raw.lastIndexOf('\n## ');
    if (lastH2Idx > 0) {
      raw =
        raw.slice(0, lastH2Idx) +
        '\n' + sentence + '\n' +
        raw.slice(lastH2Idx);
    } else {
      // Fallback: append before the frontmatter-closing content end
      raw = raw.trimEnd() + '\n\n' + sentence + '\n';
    }
    preapprovalLinksAdded++;
  }

  // Step 1c: add pre-approval to related frontmatter
  if (PREAPPROVAL_LINK_SLUGS.includes(slug) && slug !== PREAPPROVAL_SLUG) {
    // Check if related field exists and doesn't already include the slug
    if (raw.includes('related:') && !raw.includes(PREAPPROVAL_SLUG)) {
      raw = raw.replace(
        /(related:\s*\n)((?:\s*-\s*"[^"]*"\s*\n?)*)(?=\n[a-z]|\n---|\nfaqs:)/,
        (m, label, items) => {
          return label + items + `  - "${PREAPPROVAL_SLUG}"\n`;
        },
      );
    }
  }

  // Step 6: fix CTA href in frontmatter
  if (CTA_FIXES[slug]) {
    const newCta = CTA_FIXES[slug];
    const before = raw;
    raw = raw.replace(
      /(cta:\s*\n\s*label:\s*"[^"]*"\s*\n\s*href:\s*")([^"]*)"/,
      `$1${newCta}"`,
    );
    if (raw !== before) ctaFixed++;
  }

  if (raw !== orig) {
    fs.writeFileSync(fp, raw, 'utf8');
    anchorFixed++;
  }
}

console.log(`Anchor text + CTA + pre-approval links:`);
console.log(`  Files modified:           ${anchorFixed}`);
console.log(`  Pre-approval links added: ${preapprovalLinksAdded}`);
console.log(`  CTAs fixed:               ${ctaFixed}`);
