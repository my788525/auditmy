'use client';

import { usePathname } from 'next/navigation';

// Dynamic breadcrumbs: generates BreadcrumbList JSON-LD for Search/AIO reference.
// Outputs JSON-LD schema without rendering visible UI to prevent style conflicts.
export default function Breadcrumbs({ domain }: { domain: string }) {
  const pathname = usePathname() || '/';
  const segs = pathname.split('/').filter(Boolean);
  const crumbs = [{ name: 'Home', url: '/' }];
  let acc = '';
  for (const s of segs) {
    acc += '/' + s;
    const label = s
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ name: label, url: acc });
  }
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `https://${domain}${c.url}`,
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
