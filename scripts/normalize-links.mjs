// Normalizes internal links across all articles to the canonical trailing-slash
// form, matching the site's `trailingSlash: true` config and the sitemap. This
// removes 301 redirect chains and guarantees links resolve on any static host.
//
// Handles:
//   - frontmatter cta.href
//   - markdown body links [text](/path)
//   - plain-text internal paths in FAQ answers ("at /tools/mortgage-calculator")
//
// Run: node scripts/normalize-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = path.join(__dirname, '..', 'content', 'articles');

// Known internal route prefixes (everything that is NOT a blog article slug).
// Blog article links already include the slug and are normalized generically.
const INTERNAL_PREFIXES = [
  '/tools/',
  '/mortgage-',
  '/rent-vs-buy-calculator',
  '/blog/category/',
];

// Normalize a single internal path string to canonical trailing-slash form.
function normPath(p) {
  if (!p || !p.startsWith('/')) return p;
  // Strip any trailing anchor or query before normalizing the path portion.
  const anchorIdx = p.indexOf('#');
  const queryIdx = p.indexOf('?');
  const end = anchorIdx >= 0 ? anchorIdx : queryIdx >= 0 ? queryIdx : p.length;
  let pathPart = p.slice(0, end);
  const suffix = p.slice(end);
  if (pathPart === '/' || pathPart === '') return p;
  if (!pathPart.endsWith('/')) pathPart += '/';
  return pathPart + suffix;
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;

for (const file of files) {
  const fp = path.join(ARTICLES_DIR, file);
  let raw = fs.readFileSync(fp, 'utf8');
  const orig = raw;

  // 1) frontmatter cta.href: "/path"  ->  "/path/"
  raw = raw.replace(/(cta:\s*\n\s*href:\s*"|cta:\s*\n\s*label:.*\n\s*href:\s*")([^"\n]*?)"/g, (m, pre, url) => {
    return pre + normPath(url) + '"';
  });

  // 2) markdown links [text](/path)  (internal absolute paths only)
  raw = raw.replace(/\]\((\/[^)]+)\)/g, (m, url) => `](${normPath(url)})`);

  // 3) plain-text internal path references inside FAQ answers, e.g.
  //    "at /tools/mortgage-calculator." or "at /mortgage-affordability-calculator."
  raw = raw.replace(
    new RegExp(`(at|visit|use the free calculator at|calculator at) (/(?:${INTERNAL_PREFIXES.map((p) => p.replace(/^\//, '').replace(/\/$/, '')).join('|')})/[^\\s.,)]+)`, 'gi'),
    (m, pre, url) => `${pre} ${normPath(url)}`,
  );

  if (raw !== orig) {
    fs.writeFileSync(fp, raw, 'utf8');
    changed++;
  }
}

console.log(`Normalized links in ${changed} of ${files.length} articles.`);
