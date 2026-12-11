// Pure path -> sitemap rule mapping. Reproduces the per-path priority/changefreq
// logic from the original astro.config.mjs serialize() function so the Next.js
// native sitemap preserves the same SEO weighting.

export interface SitemapRule {
  lastmod: Date;
  priority: number;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export function pathRule(path: string): SitemapRule {
  const lastmod = new Date();

  if (path === '/') {
    return { lastmod, priority: 1.0, changefreq: 'weekly' };
  }
  if (path === '/blog/') {
    return { lastmod, priority: 0.9, changefreq: 'daily' };
  }
  if (path.startsWith('/blog/') && path !== '/blog/') {
    // Individual article (includes legacy + new evergreen guides).
    return { lastmod, priority: 0.8, changefreq: 'weekly' };
  }
  if (path.startsWith('/blog/category/')) {
    return { lastmod, priority: 0.6, changefreq: 'weekly' };
  }
  if (path === '/tools/mortgage-calculator/') {
    return { lastmod, priority: 0.9, changefreq: 'weekly' };
  }
  if (path === '/tools/affordability-calculator/') {
    return { lastmod, priority: 0.9, changefreq: 'weekly' };
  }
  if (path === '/tools/refinance-calculator/') {
    return { lastmod, priority: 0.9, changefreq: 'weekly' };
  }
  if (path === '/mortgage-affordability-calculator/') {
    return { lastmod, priority: 0.85, changefreq: 'weekly' };
  }
  if (path === '/rent-vs-buy-calculator/') {
    return { lastmod, priority: 0.85, changefreq: 'weekly' };
  }
  if (path === '/mortgage-refinance-break-even-calculator/') {
    return { lastmod, priority: 0.85, changefreq: 'weekly' };
  }
  if (path === '/average-mortgage-rate/') {
    // Rate benchmark page — high commercial intent, updates frequently.
    return { lastmod, priority: 0.9, changefreq: 'daily' };
  }
  if (path === '/tools/dti-ratio-calculator/') {
    return { lastmod, priority: 0.85, changefreq: 'weekly' };
  }
  if (path === '/tools/apr-calculator/') {
    return { lastmod, priority: 0.85, changefreq: 'weekly' };
  }
  if (path === '/tools/2027-conforming-loan-limit-calculator/' || path === '/tools/hpml-appraisal-exemption-2027/') {
    return { lastmod, priority: 0.9, changefreq: 'weekly' };
  }
  if (path === '/about/') {
    return { lastmod, priority: 0.6, changefreq: 'monthly' };
  }
  if (path === '/contact/') {
    return { lastmod, priority: 0.5, changefreq: 'monthly' };
  }
  if (
    path === '/privacy-policy/' ||
    path === '/terms-of-service/' ||
    path === '/disclaimer/'
  ) {
    return { lastmod, priority: 0.3, changefreq: 'yearly' };
  }
  if (path === '/templates/' || path === '/templates/trid-closing-disclosure-audit-worksheet/' || path === '/toolkits/') {
    return { lastmod, priority: 0.9, changefreq: 'weekly' };
  }
  if (path.startsWith('/tools/')) {
    return { lastmod, priority: 0.7, changefreq: 'weekly' };
  }
  if (path.includes('/by-state/')) {
    return { lastmod, priority: 0.7, changefreq: 'monthly' };
  }
  return { lastmod, priority: 0.7, changefreq: 'weekly' };
}
