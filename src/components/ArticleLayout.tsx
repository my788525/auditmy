import Link from 'next/link';
import type { Metadata } from 'next';
import { Article } from '@/lib/articles';
import { TocItem } from '@/lib/markdown';
import { TableOfContents } from '@/components/TableOfContents';
import { FaqBlock } from '@/components/FaqBlock';
import { BreadcrumbSchema } from '@/components/Schema';
import { AuthorByline } from '@/components/AuthorByline';
import { ClosingCostNegotiationWidget } from '@/components/ClosingCostNegotiationWidget';
import { InlineOfferConversionHook } from '@/components/InlineOfferConversionHook';
import { buildMetadata, SITE_URL } from '@/lib/seo';

interface ArticleLayoutProps {
  article: Article;
  toc: TocItem[];
  html: string;
  /** Related articles (cross-link slot) — pre-resolved by the route. */
  related: Article[];
}

export const DISCLAIMER =
  'All calculations are approximate for planning purposes only. This tool does not provide official financial, legal, or tax advice. All financial decisions should be verified with a qualified mortgage lender or financial advisor.';

/**
 * Unified article template enforced on every blog post:
 * H1 → lead → auto TOC → H2/H3 body → FAQ → CTA → summary → disclaimer.
 * The HTML body is rendered with prose styling; surrounding chrome is fixed.
 */
export function ArticleLayout({
  article,
  toc,
  html,
  related,
}: ArticleLayoutProps) {
  const date = new Date(article.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const updated = article.updated
    ? new Date(article.updated).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  const cta = article.cta;
  const faqs = article.faqs ?? [];

  // Place the inline offer card after the core takeaway/breakdown (~35-45% of body)
  // rather than above the article body (9-11%), snapping cleanly to an <h2> boundary.
  const h2Matches = [...html.matchAll(/<h2[\s>]/gi)];
  let beforeOfferHtml = html;
  let afterOfferHtml = '';
  if (h2Matches.length >= 2) {
    const targetPos = html.length * 0.4;
    let bestIdx = h2Matches[1].index ?? 0;
    let bestDist = Math.abs(bestIdx - targetPos);
    for (let i = 1; i < h2Matches.length; i++) {
      const idx = h2Matches[i].index ?? 0;
      const dist = Math.abs(idx - targetPos);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    }
    beforeOfferHtml = html.slice(0, bestIdx);
    afterOfferHtml = html.slice(bestIdx);
  }

  return (
    <article className="py-10">
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: SITE_URL },
          { name: 'Blog', url: `${SITE_URL}/blog/` },
          { name: article.category, url: `${SITE_URL}/blog/` },
          { name: article.title, url: `${SITE_URL}/blog/${article.slug}/` },
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog/" className="hover:text-primary">
            Blog
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text">{article.category}</span>
        </nav>

        {/* Meta */}
        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-text-muted">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
            {article.category}
          </span>
          <time dateTime={article.date}>{date}</time>
          {updated && (
            <span className="text-text-muted">
              · Updated {updated}
            </span>
          )}
          <span>· {article.readTime}</span>
        </div>

        {/* Lead / Meta Description expansion */}
        <header className="mb-8">
          <h1 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[40px]">
            {article.title}
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 sm:text-xl font-normal">{article.description}</p>
        </header>

        <AuthorByline date={date} />

        {article.directAnswer && (
          <aside className="geo-direct-answer-chunk not-prose my-6 rounded-xl border-l-4 border-emerald-500 bg-emerald-50/70 p-4 text-sm leading-relaxed text-slate-800">
            <p className="font-semibold text-emerald-900 mb-1">Direct Answer</p>
            <p>{article.directAnswer}</p>
          </aside>
        )}

        {/* Auto TOC */}
        <TableOfContents items={toc} />

        {article.slug === 'how-to-negotiate-closing-costs' && (
          <ClosingCostNegotiationWidget />
        )}

        {/* Body Part 1 — core takeaway & breakdown (~35-45%) */}
        <div
          className="prose prose-article max-w-[700px] mx-auto prose-headings:scroll-mt-24"
          dangerouslySetInnerHTML={{ __html: beforeOfferHtml }}
        />

        {/* Inline High-Intent Digital Toolkit Callout (~35-45% depth) */}
        <aside id="matrix-offer-anchor" data-matrix-offer="1" data-offer-slot="inline" className="not-prose my-8 rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <img
              src="/assets/vip/preview-trid-auditor.webp"
              alt="2026 TRID Loan Estimate Auditor and Principal Curtailment Lab Excel preview"
              style={{ width: 185, maxWidth: '100%', height: 'auto', flexShrink: 0 }}
              className="rounded-lg border border-slate-200 shadow-xs"
              loading="lazy"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider">
                  2026 Rate &amp; Curtailment Savings Kit
                </span>
                <span className="text-xs text-slate-500 line-through">$49.00</span>
                <span className="text-sm font-extrabold text-emerald-700">$19.00</span>
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Save $27,265+ on 0.25% Rate Drop
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                2026 TRID Loan Estimate Auditor &amp; Principal Curtailment Lab (.XLSX + Scripts)
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Audit padded Section A/B lender fees, model exact monthly or lump-sum principal curtailment savings ($108,420+ lifetime interest cut on $400k), and copy word-for-word Loan Officer rate-match scripts.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href="https://mail.lianu.com/api/creem/checkout?pid=prod_1cs9UoTkLspTOZPXweMKUX?redirect_url=https%3A%2F%2Fratefig.com%2Fcheckout%2Fsuccess%2F&src=ratefig_ArticleLayout"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#ffffff', textDecoration: 'none', backgroundColor: '#0f172a' }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold shadow-xs transition hover:opacity-95"
                >
                  Get Rate &amp; Curtailment Savings Kit ($19) &rarr;
                </a>
                <span className="text-[11px] font-medium text-emerald-800">
                  &#128274; 100% Private &amp; Offline &middot; No Lender Spam
                </span>
              </div>
              <InlineOfferConversionHook
                calculationType={article.title}
                slot="inline_article"
              />
            </div>
          </div>
        </aside>

        {/* Body Part 2 — remaining sections */}
        {afterOfferHtml && (
          <div
            className="prose prose-article max-w-[700px] mx-auto prose-headings:scroll-mt-24"
            dangerouslySetInnerHTML={{ __html: afterOfferHtml }}
          />
        )}

        {/* FAQ section (independent, targets Google PAA) */}
        <FaqBlock faqs={faqs} pageId={article.slug} />

        {/* CTA — points to the relevant RateFig calculator */}
        {cta && (
          <section className="not-prose my-10 rounded-xl border border-primary/20 bg-primary/5 p-6">
            <h2 className="mb-3 text-2xl font-bold text-text">
              Run the Numbers Yourself
            </h2>
            <p className="mb-4 text-text-muted">
              Reading is the first step. The next is plugging your own numbers
              into a calculator that runs the same US-standard formulas in real
              time — no signup, no paywall, instant results.
            </p>
            <Link
              href={cta.href}
              className="inline-flex items-center rounded-lg bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary-light"
            >
              {cta.label ?? 'Open the calculator'}
              <span className="ml-2">→</span>
            </Link>
          </section>
        )}

        {/* Short summary */}
        <section className="not-prose my-8 border-l-4 border-primary pl-5">
          <h2 className="mb-2 text-xl font-bold text-text">Key Takeaways</h2>
          <p className="text-text-muted">
            Use the calculator linked above to confirm how these concepts apply
            to your specific loan amount, rate, and term. Small changes in any
            one input can shift your monthly payment and total interest by
            thousands of dollars over the life of the loan.
          </p>
        </section>

        {/* Cross-link to a related guide */}
        {(related.length > 0 || (article.relatedGuides?.length ?? 0) > 0) && (
          <section className="not-prose my-10">
            <h2 className="mb-4 text-xl font-bold text-text">
              Continue Learning
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {article.relatedGuides?.map((g) => (
                <li key={g.href}>
                  <Link
                    href={g.href}
                    className="block rounded-lg border border-border bg-white p-4 transition-shadow hover:shadow-md"
                  >
                    <span className="text-xs font-medium uppercase tracking-wide text-text-muted">
                      Guide
                    </span>
                    <span className="mt-1 block font-medium text-text">
                      {g.label}
                    </span>
                  </Link>
                </li>
              ))}
              {related.slice(0, 4).map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/blog/${r.slug}/`}
                    className="block rounded-lg border border-border bg-white p-4 transition-shadow hover:shadow-md"
                  >
                    <span className="text-xs font-medium uppercase tracking-wide text-text-muted">
                      {r.category}
                    </span>
                    <span className="mt-1 block font-medium text-text">
                      {r.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Unified disclaimer */}
        <footer className="not-prose mt-12 border-t border-border pt-6">
          <p className="text-xs leading-relaxed text-text-muted">{DISCLAIMER}</p>
        </footer>
      </div>
    </article>
  );
}

export function articleMetadata(article: Article): Metadata {
  return buildMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}/`,
    type: 'article',
    publishedTime: article.date,
    modifiedTime: article.updated ?? article.date,
  });
}
