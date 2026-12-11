import type { StateRefinance } from '@/data/refinance-by-state';
import { SourcesGrid } from '@/components/SourcesGrid';

/**
 * Renders the verified state-level refinance facts shared across the
 * refinance / mortgage / affordability "by state" pages. Server component.
 */
export function StateMortgageFacts({
  state,
  mode = 'refinance',
}: {
  state: StateRefinance;
  mode?: 'mortgage' | 'affordability' | 'refinance';
}) {
  const cc =
    state.closingCostPctLow != null && state.closingCostPctHigh != null
      ? `${state.closingCostPctLow}% – ${state.closingCostPctHigh}%`
      : state.closingCostNote || 'Varies by lender and loan size';

  const heading =
    mode === 'mortgage'
      ? `Buying a Home in ${state.name}`
      : mode === 'affordability'
        ? `Home Affordability in ${state.name}`
        : `Refinancing in ${state.name}`;

  const intro =
    mode === 'mortgage'
      ? `State-specific rules shape what a mortgage costs and how long it takes to close in ${state.name}. The factors below are the ones that move the needle for homebuyers there.`
      : mode === 'affordability'
        ? `Your income sets the ceiling, but ${state.name}'s property taxes, insurance, and closing costs change how much house you can comfortably afford there. The figures below are the ones that move the real budget.`
        : `State-specific rules shape what a refinance costs and how long it takes to close in ${state.name}. The factors below are the ones that move the needle for homeowners refinancing a primary residence there.`;

  return (
    <section className="py-12 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-border prose-article">
          <h2>{heading}</h2>
          <p>{intro}</p>

          <h3>{state.name} at a Glance</h3>
          <div className="overflow-x-auto not-prose my-4">
            <table className="w-full text-sm border border-border rounded-lg">
              <thead className="bg-primary text-white">
                <tr>
                  <th className="text-left p-3 font-semibold">Factor</th>
                  <th className="text-left p-3 font-semibold">In {state.name}</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr className="border-t border-border">
                  <td className="p-3 font-medium">Typical closing costs</td>
                  <td className="p-3">{cc}</td>
                </tr>
                <tr className="border-t border-border bg-background/50">
                  <td className="p-3 font-medium">Recording / transfer tax</td>
                  <td className="p-3">{state.recordingFee || 'Set by county'}</td>
                </tr>
                <tr className="border-t border-border">
                  <td className="p-3 font-medium">Foreclosure process</td>
                  <td className="p-3">
                    {state.foreclosureType === 'judicial'
                      ? 'Judicial (court-supervised)'
                      : 'Non-judicial (power of sale)'}
                  </td>
                </tr>
                <tr className="border-t border-border bg-background/50">
                  <td className="p-3 font-medium">Community property state</td>
                  <td className="p-3">{state.communityProperty ? 'Yes' : 'No'}</td>
                </tr>
                {state.programs.length > 0 && (
                  <tr className="border-t border-border">
                    <td className="p-3 font-medium">State assistance programs</td>
                    <td className="p-3">{state.programs.join('; ')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {state.rateNote && (
            <p>
              <strong>2026 rate note:</strong> {state.rateNote}
            </p>
          )}

          <h3>
            {mode === 'refinance'
              ? 'Why State Rules Matter for Your Break-Even'
              : mode === 'mortgage'
                ? 'Why State Rules Matter When You Buy'
                : 'Why State Costs Matter for Affordability'}
          </h3>
          <p>
            {mode === 'refinance'
              ? `Closing costs and recording fees differ by state, which changes your break-even point. A refinance in a high-recording-fee state needs a slightly longer stay to pay back upfront costs. Use the calculator above with your actual loan balance and rates, then compare the result against the ${state.name} figures in the table.`
              : mode === 'mortgage'
                ? `Closing costs, recording fees, and property-tax rates differ by state, which changes the cash you need at signing and your all-in monthly payment. Use the calculator above with your price and rate, then compare the result against the ${state.name} figures in the table.`
                : `Property taxes and insurance vary sharply by state, which can shift the comfortable price by tens of thousands of dollars. Use the calculator above with your income, then compare the result against the ${state.name} figures in the table.`}
          </p>
          <p className="text-sm text-text-muted">
            <strong>Last updated:</strong> August 14, 2026 · <strong>Data sources:</strong>{' '}
            {state.sources.map((s) => s.name).join(', ')}. Figures reflect 2025-2026 published
            state studies and are for education only.
          </p>
        </div>
        <SourcesGrid
          sources={state.sources.map((s) => ({
            name: s.name,
            desc: s.url,
            url: s.url,
            link: s.url.replace(/^https?:\/\//, ''),
            color: 'primary' as const,
          }))}
        />
      </div>
    </section>
  );
}
