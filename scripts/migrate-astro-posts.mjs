// Migrates the legacy Astro blog posts (src/pages/blog/*.astro) into the same
// markdown + frontmatter format used by the generated articles, so they render
// through the unified ArticleLayout (H1, lead, TOC, H2/H3, FAQ, CTA, summary,
// disclaimer) and keep their existing URLs under /blog/<slug>/.
//
// Run: node scripts/migrate-astro-posts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.join(__dirname, '..', 'src', 'pages', 'blog');
const RECOVERY_DIR = path.join(__dirname, '..', '_recovery', 'astro-blog');
const OUT_DIR = path.join(__dirname, '..', 'content', 'articles');
const TODAY = '2026-07-29'; // legacy posts predate the generated batch.

fs.mkdirSync(OUT_DIR, { recursive: true });

// Slug -> category. Mirrors the original src/pages/blog/index.astro grouping.
const CATEGORY = {
  'how-to-use-mortgage-amortization-calculator': 'Calculator Tutorials',
  'calculate-monthly-mortgage-payments-2026': 'Calculator Tutorials',
  'what-is-amortization-schedule': 'Calculator Tutorials',
  'extra-mortgage-payments-save-interest': 'Calculator Tutorials',
  'refinance-mortgage-calculation-guide': 'Calculator Tutorials',
  'fixed-rate-vs-adjustable-rate-mortgage-2026': 'Mortgage Education',
  'mortgage-amortization-first-time-buyers': 'Mortgage Education',
  'understanding-mortgage-principal-interest': 'Mortgage Education',
  'common-mortgage-terms-home-buyer': 'Mortgage Education',
  'how-loan-term-affects-total-cost': 'Mortgage Education',
  '7-mortgage-mistakes-cost-money': 'Home Buying Mistakes',
  'longer-mortgage-term-worth-it': 'Home Buying Mistakes',
  'estimated-vs-actual-mortgage-payment': 'Home Buying Mistakes',
  'do-you-need-pmi-calculate': 'Home Buying Mistakes',
  'closing-costs-explained': 'Home Buying Mistakes',
  '2026-mortgage-rate-trends': 'Rate Trends',
  'rising-interest-rates-impact': 'Rate Trends',
  'best-time-refinance-2026': 'Rate Trends',
  'lock-best-mortgage-rate-2026': 'Rate Trends',
  'inflation-affects-mortgage-costs': 'Rate Trends',
  'renting-vs-buying-2026': 'Real Estate Investment',
  'buying-home-good-investment-2026': 'Real Estate Investment',
  'calculate-real-estate-roi-rental': 'Real Estate Investment',
  'down-payment-size-lifetime-cost': 'Real Estate Investment',
  'home-equity-explained': 'Real Estate Investment',
  'biweekly-mortgage-payments': 'Advanced Strategies',
  'jumbo-vs-conventional-loan': 'Advanced Strategies',
  'balloon-mortgage-pros-cons': 'Advanced Strategies',
  'plan-mortgage-payoff-strategy': 'Advanced Strategies',
  'mortgage-pre-approval-pre-qualification': 'Advanced Strategies',
};

// Best-guess CTA target per category. The legacy articles link to a mix of
// tools inline; we point the CTA card at the most relevant calculator.
const CTA_BY_CATEGORY = {
  'Calculator Tutorials': '/tools/mortgage-calculator',
  'Mortgage Education': '/tools/mortgage-calculator',
  'Home Buying Mistakes': '/tools/affordability-calculator',
  'Rate Trends': '/tools/refinance-calculator',
  'Real Estate Investment': '/rent-vs-buy-calculator',
  'Advanced Strategies': '/mortgage-refinance-break-even-calculator',
};

// ---- HTML -> markdown conversion ----
function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&times;/g, '×')
    .replace(/&divide;/g, '÷')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”');
}

// Convert inline HTML (inside a paragraph or FAQ answer) to markdown.
function inlineToMd(html) {
  let s = html;
  // anchors
  s = s.replace(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const t = text.replace(/<[^>]+>/g, '').trim();
    return `[${t}](${href})`;
  });
  // strong / b
  s = s.replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, '**$2**');
  // em / i
  s = s.replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, '*$2*');
  // code
  s = s.replace(/<code>([\s\S]*?)<\/code>/gi, '`$1`');
  // drop any remaining inline tags
  s = s.replace(/<\/?(span|sup|sub|small|mark)[^>]*>/gi, '');
  s = decodeEntities(s);
  // collapse stray whitespace
  s = s.replace(/[ \t]+/g, ' ');
  return s.trim();
}

function blockToMd(html) {
  // Pull <details>/<summary> FAQ blocks out first; caller handles them.
  const faqs = [];
  const faqRe = /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*<div[^>]*>([\s\S]*?)<\/div>\s*<\/details>/gi;
  let s = html.replace(faqRe, (_, q, a) => {
    faqs.push({
      question: inlineToMd(q),
      answer: inlineToMd(a),
    });
    return '\n{{FAQ}}\n';
  });

  // Code/formula blocks (font-mono divs) -> fenced code.
  s = s.replace(/<div[^>]*font-mono[^>]*>([\s\S]*?)<\/div>/gi, (_, c) => {
    const inner = decodeEntities(c.replace(/<br\s*\/?>(\n)?/gi, '\n'))
      .replace(/<[^>]+>/g, '')
      .trim();
    return `\n\`\`\`\n${inner}\n\`\`\`\n`;
  });

  // Headings.
  s = s.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => `\n${inlineToMd(t)}\n`); // H1 lives in frontmatter; drop from body.
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n\n## ${inlineToMd(t)}\n\n`);
  s = s.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n\n### ${inlineToMd(t)}\n\n`);
  s = s.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, t) => `\n\n#### ${inlineToMd(t)}\n\n`);

  // Lists.
  s = s.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, c) => {
    const items = c
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (__, t) => `- ${inlineToMd(t)}\n`);
    return `\n${items}\n`;
  });
  s = s.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, c) => {
    let i = 1;
    const items = c.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (__, t) => `${i++}. ${inlineToMd(t)}\n`);
    return `\n${items}\n`;
  });

  // Paragraphs.
  s = s.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, t) => `\n\n${inlineToMd(t)}\n\n`);
  // <br> -> newline
  s = s.replace(/<br\s*\/?>/gi, '\n');

  // Drop the remaining wrapper/section/div tags.
  s = s.replace(/<\/?(section|div|article|main|nav|details|summary|ul|ol|li|p|h1|h2|h3|h4|strong|b|em|i|a|code|span|sup|sub|small|mark)[^>]*>/gi, '');

  // Remove leftover {{FAQ}} markers.
  s = s.replace(/\{\{FAQ\}\}/g, '');

  // Drop the now-empty "Frequently Asked Questions" / "FAQ" heading, since the
  // extracted FAQs render through the dedicated FaqBlock component below.
  s = s.replace(/\n+##\s*(frequently asked questions|faqs?)\s*\n+/gi, '\n\n');

  s = decodeEntities(s);
  // Normalize whitespace: collapse 3+ newlines to 2, trim each line.
  s = s
    .split('\n')
    .map((l) => l.replace(/\s+$/, '').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { body: s, faqs };
}

function extractBaseLayout(html) {
  // title="..." description="..." on the <BaseLayout ...> opening tag.
  const titleM = /<BaseLayout[^>]*title="([^"]*)"/i.exec(html);
  const descM = /<BaseLayout[^>]*description="([^"]*)"/i.exec(html);
  return {
    title: titleM ? titleM[1].trim() : 'Untitled Article',
    description: descM ? descM[1].trim() : '',
  };
}

function buildDescription(raw) {
  // Meta Description target: 120-155 chars.
  let d = raw.trim();
  if (d.length > 155) d = d.slice(0, 152) + '...';
  if (d.length < 120) d += ' Updated for 2026 with free instant calculators.';
  return d.slice(0, 155);
}

// ---- main ----
// Source from recovery dir if the original Astro pages no longer exist.
const srcDir = fs.existsSync(SRC_DIR) ? SRC_DIR : RECOVERY_DIR;
const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.astro') && f !== 'index.astro');
let count = 0;
const skipped = [];

for (const file of files) {
  const slug = file.replace(/\.astro$/, '');
  if (!CATEGORY[slug]) {
    // Off-topic legacy posts (currency exchange, savings, bank transfers) that
    // do not match the mortgage / debt / home-valuation site direction.
    skipped.push(slug);
    continue;
  }

  const raw = fs.readFileSync(path.join(srcDir, file), 'utf8');
  const { title, description: rawDesc } = extractBaseLayout(raw);
  // Body = everything from the first heading to the closing </BaseLayout>.
  // Prefer <h2 (content start); fall back to <h1 for posts whose hero section
  // uses an <h1> instead and have no <h2> until deeper in the body.
  let startIdx = raw.indexOf('<h2');
  if (startIdx < 0) startIdx = raw.indexOf('<h1');
  const endIdx = raw.lastIndexOf('</BaseLayout>');
  const bodyHtml = startIdx >= 0 && endIdx > startIdx ? raw.slice(startIdx, endIdx) : '';
  const { body, faqs } = blockToMd(bodyHtml);

  const category = CATEGORY[slug];
  const ctaHref = CTA_BY_CATEGORY[category] || '/tools/mortgage-calculator';
  const description = buildDescription(rawDesc || title);

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `category: ${JSON.stringify(category)}`,
    `date: '${TODAY}'`,
    `keywords:`,
    `  primary: ${JSON.stringify(title.replace(/[?].*$/, '').trim().toLowerCase())}`,
    `  secondary:`,
    `cta:`,
    `  label: ${JSON.stringify('Open the calculator')}`,
    `  href: ${JSON.stringify(ctaHref)}`,
    `related:`,
    ...(faqs.length ? [`faqs:`] : []),
    ...faqs.map(
      (f) => `  - question: ${JSON.stringify(f.question)}\n    answer: ${JSON.stringify(f.answer)}`,
    ),
    '---',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(OUT_DIR, `${slug}.md`), frontmatter + '\n' + body + '\n', 'utf8');
  count++;
}

console.log(`Migrated ${count} legacy Astro posts into ${OUT_DIR}`);
if (skipped.length) console.log(`Skipped (off-topic): ${skipped.join(', ')}`);
