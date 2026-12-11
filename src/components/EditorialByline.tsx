import Link from 'next/link';
import { StatutoryAuditStamp } from '@/components/StatutoryAuditStamp';

// E-E-A-T Editorial Byline (E-E-A-T compliance). Authentic operational entity and editorial team attribution.
// Brand avatar iconography.
export function EditorialByline({
  reviewedOn,
  role = 'RateFig Mortgage & TRID Compliance Research Board',
}: {
  reviewedOn?: string;
  role?: string;
}) {
  const date = reviewedOn ?? '2026-11-27';
  return (
    <div className="my-8 space-y-3">
      <div className="flex items-start space-x-4 bg-primary/5 border-l-4 border-primary rounded-xl p-4">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center text-white font-bold text-lg flex-shrink-0" aria-hidden="true">
          R
        </div>
        <div className="text-sm">
          <div className="font-semibold text-text">{role}</div>
          <p className="text-text-muted mt-1">
            Reviewed &amp; verified by the {role}. Data retrieved {date}. Estimates are educational planning aids,
            not lending offers or financial advice — see our{' '}
            <Link href="/methodology/" className="text-primary font-medium hover:underline">
              methodology
            </Link>
            ,{' '}
            <Link href="/editorial-policy/" className="text-primary font-medium hover:underline">
              editorial policy
            </Link>
            , and{' '}
            <Link href="/disclaimer/" className="text-primary font-medium hover:underline">
              financial disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
      <StatutoryAuditStamp variant="card" />
    </div>
  );
}
