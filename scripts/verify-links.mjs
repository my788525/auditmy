import fs from 'node:fs';
const raw = fs.readFileSync('d:/work/GitHub/ratefig/content/articles/what-is-a-mortgage.md', 'utf8');
const links = [...raw.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
console.log('Body links:', JSON.stringify(links));
const cta = raw.match(/cta:[\s\S]*?href:\s*"([^"]+)"/);
console.log('CTA href:', cta ? cta[1] : 'none');
const faq = raw.match(/at (\/[^\s.,)]+)/);
console.log('FAQ prose path:', faq ? faq[1] : 'none');
