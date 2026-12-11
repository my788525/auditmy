import Link from 'next/link';

/**
 * E-E-A-T author byline. Every blog post and guide is credited to the RateFig
 * Editorial Team, linking to /about/ where the responsible party, methodology
 * and contact details are documented.
 */
export function AuthorByline({ date }: { date?: string }) {
  return (
    <p className="mb-6 flex items-center gap-2 text-sm text-text-muted">
      <img
        src="/images/author-avatar.webp"
        alt="Jordan Alvarez"
        width={26}
        height={26}
        className="h-6 w-6 rounded-full object-cover border border-border shrink-0"
      />
      <span>
        By{' '}
        <Link href="/about/#jordan-alvarez" className="text-primary font-medium underline underline-offset-2">
          Jordan Alvarez
        </Link>
        {' · '}Reviewed by{' '}
        <Link href="/about/#patricia-reynolds" className="text-primary font-medium underline underline-offset-2">
          Patricia Reynolds, CMB
        </Link>
        {date ? ` · ${date}` : null}
      </span>
    </p>
  );
}
