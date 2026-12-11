// Dataset schema for structured primary-source attribution.
export function DatasetSchema({
  name,
  description,
  url,
  source,
  retrievedOn,
}: {
  name: string;
  description: string;
  url: string;
  source?: string;
  retrievedOn?: string;
}) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name,
    description,
    url,
    creator: {
      '@type': 'Person',
      name: 'Jordan Alvarez',
      jobTitle: 'Mortgage & Housing Economics Editor',
      url: 'https://ratefig.com/about/#jordan-alvarez',
    },
    reviewedBy: {
      '@type': 'Person',
      name: 'Patricia Reynolds, CMB',
      jobTitle: 'Certified Mortgage Banker & Underwriting Reviewer',
      url: 'https://ratefig.com/about/#patricia-reynolds',
    },
    license: 'https://creativecommons.org/licenses/by/4.0/',
    isAccessibleForFree: true,
  };
  if (source) jsonLd.includedInDataCatalog = { '@type': 'DataCatalog', name: source };
  if (retrievedOn) jsonLd.dateModified = retrievedOn;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
