'use client';
import { usePathname } from 'next/navigation';
import links from '@/data/related-links.json';

type RLink = { url: string; title: string };
const ALL = links as RLink[];

function sectionLabel(section: string): string {
  return section.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function RelatedContent() {
  const pathname = usePathname() || '/';
  const cur = pathname.replace(/\/+$/, '') || '/';
  const segs = cur.split('/').filter(Boolean);
  const section = segs[0] || '';
  let pool = ALL.filter((l) => l.url !== cur && section !== '' && l.url.startsWith('/' + section + '/'));
  if (pool.length < 4) pool = ALL.filter((l) => l.url !== cur);
  const picks = pool.slice(0, 8);
  if (picks.length === 0) return null;
  const heading = 'Related ' + (section ? sectionLabel(section) : 'resources');
  return (
    <section className="related-content" aria-label="Related pages" style={{ maxWidth: 860, margin: '2.5rem auto 0', padding: '0 1rem' }}>
      <h2 style={{ fontSize: '1.25rem', margin: '0 0 .75rem', fontWeight: 700 }}>{heading}</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220, 1fr))', gap: '.5rem' }}>
        {picks.map((l) => (
          <li key={l.url}>
            <a href={(l.url.endsWith("/") || l.url.includes(".")) ? l.url : (l.url + "/")} style={{ display: 'block', padding: '.6rem .8rem', border: '1px solid #e2e8f0', borderRadius: 8, textDecoration: 'none', color: '#1a202c', fontSize: '.95rem' }}>{l.title}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
