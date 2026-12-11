import { AFFILIATE_DISCLOSURE_SHORT, DISCLOSURE_PATH } from './affiliate-config';

/** Compact, above-the-fold affiliate disclosure for pages that carry affiliate links. */
export default function AffiliateDisclosure() {
  return (
    <p style={{ fontSize: '.85rem', fontStyle: 'italic', color: 'inherit', margin: '0 0 1rem' }}>
      {AFFILIATE_DISCLOSURE_SHORT}{' '}
      <a href={DISCLOSURE_PATH}>Learn more</a>.
    </p>
  );
}
