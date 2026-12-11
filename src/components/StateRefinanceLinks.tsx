import Link from 'next/link';
import { refinanceByState } from '@/data/refinance-by-state';

/**
 * SEO-friendly grid of all 50 states linking to the by-state calculator page.
 * Server component; renders nothing if the state dataset is empty (pre-data).
 */
export function StateRefinanceLinks({
  basePath,
  heading = 'Refinance by State',
}: {
  basePath: string; // e.g. '/tools/refinance-calculator/by-state'
  heading?: string;
}) {
  if (refinanceByState.length === 0) return null;
  return (
    <section className="py-12 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-2">{heading}</h2>
        <p className="text-text-muted mb-6">
          State-specific closing costs, recording fees, and foreclosure rules for all 50 states +
          DC.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {refinanceByState.map((s) => (
            <Link
              key={s.slug}
              href={`${basePath}/${s.slug}/`}
              className="text-sm text-primary hover:underline py-1"
            >
              {s.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
