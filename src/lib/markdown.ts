import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeStringify from 'rehype-stringify';

/**
 * Convert a markdown string into sanitized HTML used for static article
 * rendering. Headings receive stable slugs (so the auto-generated TOC can
 * link to them) and anchor autolinks for accessibility.
 */
const processor = unified()
  .use(remarkParse)
  // GFM adds tables (and strikethrough / autolinks). Without it, every markdown
  // table in content/articles silently renders as a single run-on paragraph.
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeSlug)
  .use(rehypeAutolinkHeadings, {
    behavior: 'wrap',
    properties: { className: ['heading-anchor'] },
  })
  .use(rehypeStringify);

export async function renderMarkdown(markdown: string): Promise<string> {
  const file = await processor.process(markdown);
  return String(file);
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

/**
 * Extract a flat list of headings (H2 and H3) from a markdown string for use
 * in the auto-generated table of contents. We keep the parser intentionally
 * lightweight — headings are identified by lines starting with `##` or `###`.
 */
export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split('\n');
  const toc: TocItem[] = [];
  for (const line of lines) {
    const match = /^(#{2,3})\s+(.*)$/.exec(line);
    if (!match) continue;
    const level = match[1].length;
    const text = match[2].replace(/[`*_]/g, '').trim();
    const id = slugifyHeading(text);
    toc.push({ id, text, level });
  }
  return toc;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
