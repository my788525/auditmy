import { SITE_URL } from '@/lib/seo';

// Structured data components for RateFig.
// Renders JSON-LD <script> tags for BreadcrumbList, WebApplication, Article,
// and WebSite schemas to win SERP rich results and improve entity clarity.
//
// IMPORTANT: never ship a hard-coded aggregateRating. Google requires genuine
// ratings; fabricated values can trigger a manual action. The rating fields
// here are opt-in and OFF by default — only populate them from real review data.

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
  return <JsonLd data={jsonLd} />;
}

const DEFAULT_GOV_CITATIONS = [
  'https://www.consumerfinance.gov/',
  'https://www.consumerfinance.gov/rules-policy/regulations/1026/',
  'https://www.fhfa.gov/',
];

const AUTHOR_PERSON = {
  '@type': 'Person',
  name: 'Jordan Alvarez',
  jobTitle: 'Mortgage & Housing Economics Editor',
  knowsAbout: [
    'CFPB APR & Closing Costs',
    'FHFA Conforming Loan Limits',
    'Property Tax Assessment Appeals',
  ],
  url: `${SITE_URL}/about/#jordan-alvarez`,
};

const REVIEWER_PERSON = {
  '@type': 'Person',
  name: 'Patricia Reynolds, CMB',
  jobTitle: 'Certified Mortgage Banker & Underwriting Reviewer',
  knowsAbout: [
    'DTI Underwriting Standards',
    'Federal Reserve Rate Policy',
    'FHA/Conventional Loan Math',
  ],
  url: `${SITE_URL}/about/#patricia-reynolds`,
};

interface WebAppProps {
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
  operatingSystem?: string;
  datePublished?: string;
  dateModified?: string;
  citations?: string[];
  reviewedBy?: string;
}

// FAQPage schema — renders a FAQPage JSON-LD script from {question, answer}[].
export function FaqSchema({ faqs }: { faqs: { question: string; answer: string }[] }) {
  if (!faqs.length) return null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
  return <JsonLd data={jsonLd} />;
}

export function WebApplicationSchema({
  name,
  description,
  url,
  applicationCategory = 'FinanceApplication',
  operatingSystem = 'Web',
  datePublished,
  dateModified,
  citations,
  reviewedBy,
}: WebAppProps) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${url}#calculator`,
    name,
    description,
    url,
    applicationCategory,
    operatingSystem,
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'Instant calculation results',
      'No registration required',
      'No login required',
      'Free to use',
    ],
    citation: citations?.length ? citations : DEFAULT_GOV_CITATIONS,
    author: AUTHOR_PERSON,
    reviewedBy: REVIEWER_PERSON,
  };
  if (datePublished) {
    jsonLd.datePublished = datePublished;
    jsonLd.dateModified = dateModified ?? datePublished;
  }
  return <JsonLd data={jsonLd} />;
}

export interface DatasetVariable {
  name: string;
  value: string;
}

interface DatasetProps {
  name: string;
  description: string;
  url: string;
  variableMeasured: DatasetVariable[];
  measurementTechnique?: string;
  temporalCoverage?: string;
  /** @id of the WebApplication this dataset powers, for isBasedOn linking. */
  isBasedOnId?: string;
}

// Dataset schema — describes a structured dataset of reference values the page
// presents (e.g. closing-cost benchmarks, rate averages). Only ever pass
// variables the page ACTUALLY renders; never fabricate ranges.
export function DatasetSchema({
  name,
  description,
  url,
  variableMeasured,
  measurementTechnique,
  temporalCoverage,
  isBasedOnId,
}: DatasetProps) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name,
    description,
    url,
    variableMeasured: variableMeasured.map((v) => ({
      '@type': 'PropertyValue',
      name: v.name,
      value: v.value,
    })),
  };
  if (measurementTechnique) jsonLd.measurementTechnique = measurementTechnique;
  if (temporalCoverage) jsonLd.temporalCoverage = temporalCoverage;
  if (isBasedOnId) jsonLd.isBasedOn = { '@id': isBasedOnId };
  return <JsonLd data={jsonLd} />;
}

interface SoftwareAppProps {
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
  operatingSystem?: string;
  datePublished?: string;
  dateModified?: string;
  /** Only set these from REAL review data. Leave undefined to stay compliant. */
  ratingValue?: number;
  ratingCount?: number;
  citations?: string[];
  reviewedBy?: string;
}

// SoftwareApplication / Calculator schema. Google accepts this type for
// calculator rich results and it carries stronger support for datePublished
// than the generic WebApplication type.
export function SoftwareApplicationSchema({
  name,
  description,
  url,
  applicationCategory = 'FinanceApplication',
  operatingSystem = 'Web Browser',
  datePublished,
  dateModified,
  ratingValue,
  ratingCount,
  citations,
  reviewedBy,
}: SoftwareAppProps) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    applicationCategory,
    operatingSystem,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'Instant calculation results',
      'No registration required',
      'No login required',
      'Free to use',
      'Break-even analysis',
    ],
    citation: citations?.length ? citations : DEFAULT_GOV_CITATIONS,
    author: AUTHOR_PERSON,
    reviewedBy: REVIEWER_PERSON,
  };
  if (typeof ratingValue === 'number' && typeof ratingCount === 'number') {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue,
      ratingCount,
      bestRating: 5,
      worstRating: 1,
    };
  }
  if (datePublished) {
    jsonLd.datePublished = datePublished;
    jsonLd.dateModified = dateModified ?? datePublished;
  }
  return <JsonLd data={jsonLd} />;
}

interface ArticleProps {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  image?: string;
}

// Article schema improves entity clarity and can power rich results / the
// "highlight" clipping feature. Use on every blog post.
export function ArticleSchema({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  authorName = 'RateFig',
  image,
}: ArticleProps) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url,
    datePublished,
    dateModified: dateModified ?? datePublished,
    author: { '@type': 'Organization', name: authorName },
    publisher: {
      '@type': 'Organization',
      name: 'RateFig',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon-512.png`,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  if (image) jsonLd.image = [image];
  return <JsonLd data={jsonLd} />;
}

// WebSite schema helps Google generate branded sitelinks. The SearchAction
// points at the real /search page (reads ?q=) so the sitelinks search box works.
export function WebSiteSchema() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'RateFig',
    url: SITE_URL,
    description:
      'Free, private US mortgage calculators: payments, refinance savings, affordability, and rent vs buy.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
        queryTemplate: 'q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };
  return <JsonLd data={jsonLd} />;
}

export function OrganizationSchema() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'RateFig',
    url: 'https://ratefig.com',
    description:
      'Free US mortgage calculators with instant results. No registration required.',
    areaServed: 'US',
    sameAs: ['https://github.com/my788525/ratefig'],
  };
  return <JsonLd data={jsonLd} />;
}

export interface ProductSchemaProps {
  name: string;
  description: string;
  url: string;
  sku: string;
  price: string;
  priceCurrency?: string;
  image?: string;
  category?: string;
}

// Product schema for digital templates and toolkits.
// Never includes fabricated aggregateRating or review objects.
export function ProductSchema({
  name,
  description,
  url,
  sku,
  price,
  priceCurrency = 'USD',
  image,
  category = 'Digital Mortgage & Financial Templates',
}: ProductSchemaProps) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    url,
    sku,
    category,
    brand: {
      '@type': 'Brand',
      name: 'RateFig',
    },
    offers: {
      '@type': 'Offer',
      url,
      price,
      priceCurrency,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'RateFig',
      },
    },
  };
  if (image) {
    jsonLd.image = [image];
  }
  return <JsonLd data={jsonLd} />;
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
