import type { Metadata, Viewport } from 'next';

export const SITE_URL = 'https://ratefig.com';
export const SITE_NAME = 'RateFig';

export const SITE_VIEWPORT: Viewport = {
  themeColor: '#1e3a5f',
  width: 'device-width',
  initialScale: 1,
};

/** Social share image (generate a 1200x630 PNG and drop it in /public). */
export const DEFAULT_OG_IMAGE = '/og-image.png';

export function canonical(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

interface BuildMetadataArgs {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  /** Set true for thin/duplicate pages you want crawled but not indexed. */
  noIndex?: boolean;
  ogImage?: string;
}

/**
 * Central metadata builder. Every page should call this so canonical, robots,
 * Open Graph and Twitter cards stay consistent. Keyword-first titles + a large
 * Twitter card materially improve how the snippet renders in SERPs and shares.
 */
export function buildMetadata({
  title,
  description,
  path,
  type = 'website',
  publishedTime,
  modifiedTime,
  noIndex = false,
  ogImage = DEFAULT_OG_IMAGE,
}: BuildMetadataArgs): Metadata {
  const url = canonical(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      type,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export interface SeoCopy {
  title: string;
  description: string;
}

/**
 * CTR-oriented copy generator for calculator/tool pages.
 * Pattern that wins clicks: [Tool] + [primary keyword] + (free / no sign-up).
 * The benefit-led description answers "what do I get?" in the first ~155 chars.
 */
export function makeCalculatorSeo(opts: {
  tool: string;
  primaryKeyword: string;
  benefit: string;
}): SeoCopy {
  return {
    title: `${opts.tool}: ${opts.primaryKeyword} (Free, No Sign-Up)`,
    description: `${opts.benefit} Free ${opts.primaryKeyword.toLowerCase()} with instant, private results — no registration, no email. Try it now.`,
  };
}

/** Keep meta descriptions under ~155 chars so they aren't truncated in SERPs. */
export function truncateDescription(desc: string, max = 155): string {
  const clean = desc.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

export const SITE_METADATA: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // Plan-first default. Brand stays as the template suffix (%s | RateFig).
    default:
      'RateFig – Mortgage Calculator 2026 | Monthly Payment & Refinance',
    template: '%s | RateFig',
  },
  description:
    'Calculate your monthly mortgage payment, compare 30-year vs 15-year rates, and model refinance break-even. 2026 Freddie Mac rate benchmarks & CFPB guidelines.',
  keywords: [
    'mortgage action plan',
    'complete mortgage plan',
    'mortgage calculator',
    'refinance calculator',
    'home affordability calculator',
    'mortgage payment calculator',
    'rent vs buy calculator',
    'free mortgage calculator',
    'US mortgage calculator',
  ],
  authors: [{ name: 'RateFig' }],
  applicationName: 'RateFig',
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  openGraph: {
    title: 'RateFig - Complete Mortgage Plan & Free Calculators',
    description:
      'A guided, step-by-step mortgage action plan with a printable takeaway and affordability gap check — plus free calculators for payments, refinance, and home affordability.',
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RateFig - Complete Mortgage Plan & Free Calculators',
    description:
      'A guided, step-by-step mortgage action plan with a printable takeaway and affordability gap check — plus free calculators for payments, refinance, and home affordability.',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
  },
};
