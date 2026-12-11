import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import readingTime from 'reading-time';

export interface ArticleFrontmatter {
  title: string;
  description: string;
  category: string;
  date: string;
  updated?: string;
  author?: string;
  keywords?: {
    primary?: string;
    secondary?: string[];
  };
  cta?: {
    label?: string;
    href: string;
  };
  related?: string[];
  /** Optional links to evergreen tool/guide pages (e.g. FHA loan limits) shown in the Continue Learning grid. */
  relatedGuides?: Array<{ label: string; href: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  directAnswer?: string;
}

export interface Article extends ArticleFrontmatter {
  slug: string;
  body: string;
  readTime: string;
}

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles');

let articleCache: Article[] | null = null;

/**
 * Load every article from content/articles/*.md, parse frontmatter, and return
 * a sorted (newest first) list with computed reading time. Results are cached
 * for the lifetime of the build to avoid re-reading the disk on every page.
 */
export function getAllArticles(): Article[] {
  if (articleCache) return articleCache;
  if (!fs.existsSync(ARTICLES_DIR)) {
    articleCache = [];
    return articleCache;
  }

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md'));
  const articles: Article[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = file.replace(/\.md$/, '');
    const stats = readingTime(content);
    return {
      slug,
      body: content,
      readTime: stats.text,
      ...(data as ArticleFrontmatter),
    };
  });

  articles.sort((a, b) => (a.date < b.date ? 1 : -1));
  articleCache = articles;
  return articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function getAllCategories(): string[] {
  const set = new Set<string>();
  for (const a of getAllArticles()) set.add(a.category);
  return Array.from(set).sort();
}

export function getArticlesByCategory(category: string): Article[] {
  return getAllArticles().filter(
    (a) => a.category.toLowerCase() === category.toLowerCase(),
  );
}

export function getRelatedArticles(slug: string, limit = 4): Article[] {
  const all = getAllArticles();
  const current = all.find((a) => a.slug === slug);
  if (!current) return [];

  // Prefer explicitly declared related slugs, then fall back to same-category
  // articles, then to any remaining article.
  const related: Article[] = [];
  if (current.related && current.related.length > 0) {
    for (const relSlug of current.related) {
      const found = all.find((a) => a.slug === relSlug && a.slug !== slug);
      if (found && !related.includes(found)) related.push(found);
    }
  }
  for (const a of all) {
    if (related.length >= limit) break;
    if (a.slug === slug) continue;
    if (a.category === current.category && !related.includes(a)) related.push(a);
  }
  for (const a of all) {
    if (related.length >= limit) break;
    if (a.slug === slug) continue;
    if (!related.includes(a)) related.push(a);
  }
  return related.slice(0, limit);
}

export function categorySlug(category: string): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
