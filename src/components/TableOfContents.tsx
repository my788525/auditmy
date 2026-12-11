import type { TocItem } from '@/lib/markdown';

interface TableOfContentsProps {
  items: TocItem[];
}

/**
 * Auto-generated table of contents rendered from the article's H2/H3 headings.
 * Pure HTML anchor links keep it server-rendered and SEO-friendly.
 */
export function TableOfContents({ items }: TableOfContentsProps) {
  if (items.length === 0) return null;
  return (
    <nav
      aria-label="Table of contents"
      className="not-prose my-8 rounded-xl border border-border bg-background/60 p-5"
    >
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-muted">
        On this page
      </p>
      <ul className="space-y-1.5 text-sm">
        {items.map((item) => (
          <li
            key={item.id}
            className={item.level === 3 ? 'ml-4' : ''}
          >
            <a
              href={`#${item.id}`}
              className="text-primary hover:text-primary-light hover:underline"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
