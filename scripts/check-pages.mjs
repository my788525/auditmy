// Verifies rendered-page integrity: category hubs, the related-article
// cross-links surfaced by ArticleLayout, and a sample of migrated + generated
// article pages. Uses native http to avoid the undici/Python-server issue.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = path.join(__dirname, '..', 'content', 'articles');
const BASE = 'http://localhost:8799';

function get(urlPath) {
  const u = new URL(BASE + urlPath);
  return new Promise((resolve) => {
    const req = http.get(
      { hostname: u.hostname, port: u.port, path: u.pathname, headers: { Connection: 'close' } },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => resolve({ status: res.statusCode, body }));
      },
    );
    req.on('error', (e) => resolve({ status: 'ERR', error: String(e) }));
    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ status: 'TIMEOUT' });
    });
  });
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'));
const slugs = files.map((f) => f.replace(/\.md$/, ''));

// Categories from the generator + migrate script.
const categories = [
  'Mortgage Basics', 'Mortgage Payments', 'Refinancing', 'Home Affordability',
  'Mortgage Rates', 'Home Valuation', 'Debt and Credit', 'Loan Types',
  'First-Time Buyer', 'Real Estate Investment', 'Advanced Strategies',
  'Closing and Costs', 'Buying Process', 'Calculator Tutorials',
  'Mortgage Education', 'Home Buying Mistakes', 'Rate Trends',
];
function catSlug(c) {
  return c.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

let pass = 0, fail = 0;
const failures = [];

async function test(label, urlPath, expectStatus = 200) {
  const r = await get(urlPath);
  const ok = r.status === expectStatus;
  if (ok) pass++; else { fail++; failures.push(`${label}: ${urlPath} -> ${r.status}`); }
  return r;
}

// 1) Category hubs
for (const c of categories) {
  await test(`category:${c}`, `/blog/category/${catSlug(c)}/`);
}

// 2) Blog index
await test('blog-index', `/blog/`);

// 3) Article pages: first 5 + last 5 + a known migrated slug + a known generated slug
const sample = [
  ...slugs.slice(0, 5),
  ...slugs.slice(-5),
  'what-is-a-mortgage',                       // generated
  'calculate-monthly-mortgage-payments-2026', // migrated
  'biweekly-mortgage-payments',               // migrated
  'how-to-calculate-mortgage-payment',        // generated
];
for (const s of [...new Set(sample)]) {
  await test(`article:${s}`, `/blog/${s}/`);
}

// 4) Related-article cross-links: fetch one article, pull /blog/<slug>/ hrefs,
//    confirm each resolves 200.
const r = await get('/blog/what-is-a-mortgage/');
const related = [...new Set([...r.body.matchAll(/href="(\/blog\/[^"]+\/)"/g)].map((m) => m[1]))];
console.log(`\nFound ${related.length} /blog/* links on the what-is-a-mortgage article.`);
for (const link of related) {
  await test(`related:${link}`, link);
}

console.log(`\n=== PAGE CHECK SUMMARY ===`);
console.log(`Passed: ${pass}`);
console.log(`Failed: ${fail}`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log('  ' + f);
}
