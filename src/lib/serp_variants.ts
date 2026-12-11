/**
 * SERP description A/B variant store (ratefig).
 * ACTIVE_VARIANT selects which description is served. Flip the index once
 * real GSC CTR data is in (after crawl lag) — no component edits required.
 */

export const ACTIVE_VARIANT = 0;

// Home page description variants.
export const HOME_DESC_VARIANTS: string[] = [
  'Plan your mortgage the complete way: a guided, step-by-step mortgage action plan with a printable takeaway and affordability gap check — plus free calculators for payments, refinance, and home affordability. Sourced and cited.',
  'How much house can I afford in 2026? Get a guided mortgage plan, printable takeaway, and free payment, refinance & affordability calculators — sourced from CFPB and FHA rules.',
];

// Tool-hub / calculator description variants keyed by route.
export const HUB_DESC_VARIANTS: Record<string, string[]> = {
  tools: [
    'Every RateFig mortgage tool in one place: payment, refinance, affordability, DTI, APR, and rent vs buy calculators plus worksheets — free, private, no sign-up.',
    'Which mortgage calculator do I need? Browse free payment, refinance, affordability, DTI and rent-vs-buy tools with worksheets — private, no sign-up.',
  ],
};

export function homeDescription(variant = ACTIVE_VARIANT): string {
  return HOME_DESC_VARIANTS[variant] ?? HOME_DESC_VARIANTS[0];
}

export function hubDescription(route: string, variant = ACTIVE_VARIANT): string {
  const arr = HUB_DESC_VARIANTS[route];
  if (!arr) return '';
  return arr[variant] ?? arr[0];
}
