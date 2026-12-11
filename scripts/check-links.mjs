// Comprehensive internal-link integrity check for RateFig articles.
// Extracts every markdown [text](/path) link from content/articles/*.md,
// then HTTP-checks each unique target against the running static server.
//
// Uses Node's native http module (not undici/fetch) to avoid an undici parser
// assertion that fires against Python http.server's connection-close behavior.
//
// Run: node scripts/check-links.mjs   (server must be up, e.g. on :8799)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = path.join(__dirname, '..', 'content', 'articles');
const BASE = process.env.BASE_URL || 'http://localhost:8799';

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'));

// Collect internal links (absolute path starting with /).
const linkMap = new Map(); // target -> Set of slugs that link to it
const mdLinkRe = /\[[^\]]*\]\(([^)]+)\)/g;

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
  let m;
  while ((m = mdLinkRe.exec(raw)) !== null) {
    const url = m[1];
    if (!url.startsWith('/')) continue; // skip external + relative anchors
    if (url.startsWith('/#') || url === '/') continue;
    if (!linkMap.has(url)) linkMap.set(url, new Set());
    linkMap.get(url).add(slug);
  }
}

const targets = [...linkMap.keys()].sort();
console.log(`Found ${targets.length} unique internal link targets across ${files.length} articles.`);

// Group by status
const results = { ok: [], redirect: [], broken: [] };

async function check(urlPath) {
  const u = new URL(BASE + urlPath);
  return new Promise((resolve) => {
    const req = http.get(
      { hostname: u.hostname, port: u.port, path: u.pathname, headers: { Connection: 'close' } },
      (res) => {
        res.resume(); // drain so the socket frees
        resolve({ url: urlPath, status: res.statusCode });
      },
    );
    req.on('error', (e) => resolve({ url: urlPath, status: 'ERR', error: String(e) }));
    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ url: urlPath, status: 'TIMEOUT' });
    });
  });
}

console.log('\nChecking each target...');
let idx = 0;
for (const t of targets) {
  const r = await check(t);
  const cat = r.status === 200 ? 'ok' : 'broken';
  results[cat].push({ ...r, usedBy: [...linkMap.get(t)] });
  idx++;
  if (idx % 5 === 0) process.stdout.write(`  ${idx}/${targets.length}\n`);
}

console.log(`\n=== SUMMARY ===`);
console.log(`OK (200):        ${results.ok.length}`);
console.log(`Redirects (3xx): ${results.redirect.length}`);
console.log(`Broken (4xx/5xx):${results.broken.length}`);

if (results.broken.length) {
  console.log(`\n--- BROKEN LINKS ---`);
  for (const b of results.broken) {
    console.log(`  [${b.status}] ${b.url}  <- used by ${b.usedBy.length} articles (e.g. ${b.usedBy.slice(0, 3).join(', ')})`);
  }
}
if (results.redirect.length) {
  console.log(`\n--- REDIRECTS (missing trailing slash — should be normalized) ---`);
  for (const r of results.redirect.slice(0, 20)) {
    console.log(`  [${r.status}] ${r.url} -> ${r.redirect}  (used by ${r.usedBy.length} articles)`);
  }
  if (results.redirect.length > 20) console.log(`  ... and ${results.redirect.length - 20} more`);
}
