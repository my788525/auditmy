// scripts/ping-indexnow.mjs  (fail-safe: never breaks the build)
//
// FIX (2026-09-22): previously this fetched the LIVE sitemap over the network
// (fetch('https://ratefig.com/sitemap.xml')) with no timeout. On Cloudflare Pages the
// live site is unreachable during build, so that fetch hung until the 25-minute
// build limit killed the deploy. We now read the freshly-built sitemap from
// out/ (Next.js export) or dist/ (Astro) and every network call uses an
// AbortController-style timeout so the build can never hang.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SITE_HOST = 'ratefig.com';
const FETCH_TIMEOUT_MS = 20000;

function withTimeout(promise, ms = FETCH_TIMEOUT_MS) {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve({ timedOut: true }), ms);
    promise.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); resolve({ error: e && e.message }); }
    );
  });
}

function findKeyFile() {
  try { return readdirSync('public').find((f) => /^[a-f0-9]{32}\.txt$/.test(f)); } catch { return undefined; }
}

function collectUrlsLocal() {
  const urls = new Set();
  for (const dir of ['out', 'dist']) {
    if (!existsSync(join(dir, 'sitemap.xml'))) continue;
    const files = ['sitemap.xml'];
    try { for (const f of readdirSync(dir)) if (/^sitemap-.*\.xml$/.test(f)) files.push(f); } catch {}
    for (const f of files) {
      try {
        const xml = readFileSync(join(dir, f), 'utf8');
        const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
        for (const l of locs) {
          if (l.endsWith('.xml') && l.includes('/sitemap')) {
            const name = l.split('/').pop();
            try {
              const x2 = readFileSync(join(dir, name), 'utf8');
              [...x2.matchAll(/<loc>([^<]+)<\/loc>/g)].forEach((m) => urls.add(m[1].trim()));
            } catch {}
          } else urls.add(l);
        }
      } catch (e) { console.log('[indexnow] read', dir + '/' + f, 'failed:', e.message); }
    }
  }
  return urls;
}

async function main() {
  const keyFile = findKeyFile();
  if (!keyFile) { console.log('[indexnow] no key file, skip'); return; }
  const KEY = readFileSync(join('public', keyFile), 'utf8').trim();
  if (!KEY) { console.log('[indexnow] empty key, skip'); return; }
  const urlList = [...collectUrlsLocal()];
  if (!urlList.length) { console.log('[indexnow] no urls in out|dist sitemap, skip'); return; }
  const chunks = [];
  for (let i = 0; i < urlList.length; i += 10000) chunks.push(urlList.slice(i, i + 10000));
  for (const c of chunks) {
    const res = await withTimeout(
      fetch('https://api.indexnow.org/indexnow', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: SITE_HOST, key: KEY, keyLocation: `https://${SITE_HOST}/${keyFile}`, urlList: c }),
      })
    );
    if (res && res.error) console.log('[indexnow] submit failed (ignored):', res.error);
    else if (res && res.timedOut) console.log('[indexnow] submit timed out (ignored)');
    else console.log('[indexnow] submitted', res.status, await res.text(), `(${c.length} urls)`);
  }
}
main().catch((e) => console.log('[indexnow] error (ignored):', e.message)).finally(() => process.exit(0));
