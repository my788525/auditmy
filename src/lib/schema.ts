const SITE_URL = 'https://auditmy.cv';

export const EDITORIAL_AUTHOR = {
  '@type': 'Person' as const,
  name: 'Daniel Chen',
  jobTitle: 'Senior Recruiting Systems & ATS Engineer',
  url: `${SITE_URL}/about/#daniel-chen`,
  knowsAbout: [
    'Applicant Tracking Systems',
    'PDF and DOCX Parser Architecture',
    'Workday, Greenhouse, and Taleo Screening',
    'Deterministic Resume Keyword Matching',
  ],
};

export const EDITORIAL_REVIEWER = {
  '@type': 'Person' as const,
  name: 'Rachel Holloway',
  jobTitle: 'Federal HR Classification & OPM Compliance Reviewer',
  url: `${SITE_URL}/about/#rachel-holloway`,
  knowsAbout: [
    'USAJOBS Federal Resume Standards',
    'OPM General Schedule Qualification Policies',
    '52-Week Time-in-Grade Verification',
    'EEOC Fair Hiring Guidance',
  ],
};

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'AuditMyCV',
    url: `${SITE_URL}/`,
    description:
      '100% browser-local ATS resume formatting, keyword matching, and Federal USAJOBS compliance audit platform.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Editorial & Corrections',
      email: 'team@auditmy.cv',
      url: `${SITE_URL}/contact/`,
    },
  };
}

export function buildWebApplicationSchema(params: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (Browser-Local)',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

export function buildDatasetSchema(params: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.path}`,
    isAccessibleForFree: true,
  };
}

export function buildArticleSchema(params: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  authorName?: string;
  authorUrl?: string;
  authorJobTitle?: string;
  reviewerName?: string;
  reviewerUrl?: string;
  reviewerJobTitle?: string;
  citations?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.headline,
    description: params.description,
    mainEntityOfPage: `${SITE_URL}${params.path}`,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    author: {
      '@type': 'Person',
      name: params.authorName || EDITORIAL_AUTHOR.name,
      jobTitle: params.authorJobTitle || EDITORIAL_AUTHOR.jobTitle,
      url: params.authorUrl || EDITORIAL_AUTHOR.url,
    },
    reviewedBy: {
      '@type': 'Person',
      name: params.reviewerName || EDITORIAL_REVIEWER.name,
      jobTitle: params.reviewerJobTitle || EDITORIAL_REVIEWER.jobTitle,
      url: params.reviewerUrl || EDITORIAL_REVIEWER.url,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'AuditMyCV',
      url: `${SITE_URL}/`,
    },
    ...(params.citations?.length ? { citation: params.citations } : {}),
  };
}

export function buildHowToSchema(params: {
  name: string;
  steps: { name: string; text: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: params.name,
    step: params.steps.map((s) => ({
      '@type': 'HowToStep',
      name: s.name,
      text: s.text,
    })),
  };
}
