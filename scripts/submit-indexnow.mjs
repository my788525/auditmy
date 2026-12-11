// scripts/submit-indexnow.mjs
// Submits every URL from the built sitemap (out/sitemap.xml) to IndexNow.
// Run once after `npm run build`. On the first submit IndexNow returns HTTP 202
// (accepted; key validated on next crawl). A subsequent, key-verified submit
// returns 200.
//
// Usage: node scripts/submit-indexnow.mjs
//
// The key file (public/<KEY>.txt) is copied into out/ during `next build`, so it
// is served at the keyLocation URL below. Keep the KEY in sync with that file.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const HOST = 'ratefig.com';
const KEY = 'f9dcafbb4af3655f9a1bad68e5cee53c';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

// output:export writes the Next.js sitemap to out/sitemap.xml.
const sitemapPath = resolve(ROOT, 'out', 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  console.error(`✗ Built sitemap not found at ${sitemapPath}. Run \`npm run build\` first.`);
  process.exit(1);
}

const xml = readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urls.length === 0) {
  console.error('✗ No <loc> URLs found in sitemap.');
  process.exit(1);
}

console.log(`→ Submitting ${urls.length} URLs to IndexNow for ${HOST}...`);

const body = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

try {
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  console.log(`→ HTTP ${res.status} ${res.statusText}`);
  if (text) console.log(text.trim());
  if (res.status === 200 || res.status === 202) {
    console.log('✓ IndexNow submission accepted.');
    process.exit(0);
  }
  console.error(`✗ IndexNow returned ${res.status}.`);
  process.exit(1);
} catch (err) {
  console.error('✗ Network error submitting to IndexNow:', err.message);
  process.exit(1);
}
