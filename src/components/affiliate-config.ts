// Affiliate configuration — AUTO-GENERATED base (Stage 0).
// To activate monetization: (1) join each program, (2) add its tracking id to
// AFFILIATE_IDS, (3) flip that program's status to "active". Until then links
// render as plain informational links with no commission claim.
export type AffiliateProgram = {
  id: string;
  name: string;
  blurb: string;
  url: string;
  category: string;
  status: "pending" | "active";
  linkTemplate?: string;
};

export const DISCLOSURE_PATH = "/affiliate-disclosure";

export const AFFILIATE_DISCLOSURE_SHORT =
  "Heads up: we may earn a commission if you sign up through some of the links on this page, at no extra cost to you. It never changes what we recommend.";

// Fill in after you join each program, e.g. { trustandwill: "YOUR_ID" }.
export const AFFILIATE_IDS: Record<string, string> = { lendingtree: "go-lianu" };

export const AFFILIATE_PROGRAMS: AffiliateProgram[] = [
  { id: "lendingtree", name: "LendingTree Mortgage & Refinance", blurb: "Compare conforming mortgage and refinance rates from top US lenders in 60s (0 credit impact).", url: "https://go.lianu.com/mortgageprequal", category: "Mortgage", status: "active" },
  { id: "bankrate-mort", name: "Bankrate Mortgage", blurb: "Today\u2019s mortgage rates and refinance calculators.", url: "https://www.bankrate.com/mortgages/", category: "Mortgage", status: "pending" },
  { id: "credible", name: "Credible", blurb: "Pre-qualified refinance and mortgage offers.", url: "https://www.credible.com", category: "Mortgage", status: "pending" },
  { id: "amazon-mort", name: "Amazon — Mortgage Guides", blurb: "Home-buying and mortgage strategy books.", url: "https://www.amazon.com", category: "Books", status: "pending" },
];

export function resolveAffiliateUrl(p: AffiliateProgram): string {
  const id = AFFILIATE_IDS[p.id];
  if (!id || p.status !== "active") return p.url;
  return (p.linkTemplate || p.url).replace("{id}", encodeURIComponent(id));
}

export function hasActiveAffiliate(list: AffiliateProgram[]): boolean {
  return list.some((p) => p.status === "active" && !!AFFILIATE_IDS[p.id]);
}
