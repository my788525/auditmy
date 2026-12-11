// Effective property tax rates on owner-occupied housing, 2024.
// Source: Tax Foundation, "Property Taxes by State and County, 2026"
// (U.S. Census Bureau American Community Survey, tables B25082 / B25090).
// Retrieved 2026-08-18.
// https://taxfoundation.org/data/all/state/property-taxes-by-state-county/
//
// Rates are statewide AVERAGES of actual residential property taxes paid as a
// percentage of home value. Actual bills vary widely by county, city, and
// assessment practice — these figures set a defensible default for the
// per-state calculators, not a guarantee for any specific property.

export const propertyTaxRateByState: Record<string, number> = {
  alabama: 0.37,
  alaska: 0.94,
  arizona: 0.48,
  arkansas: 0.56,
  california: 0.7,
  colorado: 0.5,
  connecticut: 1.54,
  delaware: 0.54,
  'district-of-columbia': 0.6,
  florida: 0.78,
  georgia: 0.79,
  hawaii: 0.29,
  idaho: 0.5,
  illinois: 1.88,
  indiana: 0.76,
  iowa: 1.33,
  kansas: 1.21,
  kentucky: 0.74,
  louisiana: 0.55,
  maine: 0.98,
  maryland: 0.92,
  massachusetts: 1.0,
  michigan: 1.19,
  minnesota: 1.0,
  mississippi: 0.58,
  missouri: 0.89,
  montana: 0.61,
  nebraska: 1.44,
  nevada: 0.5,
  'new-hampshire': 1.5,
  'new-jersey': 1.88,
  'new-mexico': 0.63,
  'new-york': 1.3,
  'north-carolina': 0.66,
  'north-dakota': 0.92,
  ohio: 1.36,
  oklahoma: 0.79,
  oregon: 0.81,
  pennsylvania: 1.26,
  'rhode-island': 1.12,
  'south-carolina': 0.49,
  'south-dakota': 1.0,
  tennessee: 0.52,
  texas: 1.4,
  utah: 0.48,
  vermont: 1.51,
  virginia: 0.78,
  washington: 0.75,
  'west-virginia': 0.51,
  wisconsin: 1.32,
  wyoming: 0.53,
};

export const PROPERTY_TAX_RATE_SOURCE = {
  name: 'Tax Foundation — Property Taxes by State and County, 2026 (U.S. Census ACS 2024)',
  url: 'https://taxfoundation.org/data/all/state/property-taxes-by-state-county/',
};

/** Statewide average effective property tax rate (%), with a neutral fallback. */
export function getPropertyTaxRate(slug: string): number {
  return propertyTaxRateByState[slug] ?? 1.1;
}
