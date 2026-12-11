export function Footer() {
  return (
    <footer className="bg-primary-dark text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-secondary to-accent rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">R</span>
              </div>
              <span className="text-xl font-bold">RateFig</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Accurate US mortgage calculators for smart home financing decisions. Real-time calculations, comprehensive amortization schedules, and personalized affordability analysis.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Tools</h3>
            <ul className="space-y-2">
              <li><a href="/tools/mortgage-calculator/" className="text-gray-400 hover:text-white transition-colors">Mortgage Calculator</a></li>
              <li><a href="/tools/affordability-calculator/" className="text-gray-400 hover:text-white transition-colors">Affordability Calculator</a></li>
              <li><a href="/tools/refinance-calculator/" className="text-gray-400 hover:text-white transition-colors">Refinance Calculator</a></li>
              <li><a href="/property-tax-appeal/" className="text-gray-400 hover:text-white transition-colors">Property Tax Appeal</a></li>
              <li><a href="/average-mortgage-rate/" className="text-gray-400 hover:text-white transition-colors">Average Mortgage Rates</a></li>
              <li><a href="/templates/" className="text-gray-400 hover:text-white transition-colors">Templates &amp; Audit Kits</a></li>
              <li><a href="/templates/trid-closing-disclosure-audit-worksheet/" className="text-gray-400 hover:text-white transition-colors">TRID Audit Worksheet</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Trust &amp; Legal</h3>
            <ul className="space-y-2">
              <li><a href="/methodology/" className="text-gray-400 hover:text-white transition-colors">Methodology</a></li>
              <li><a href="/editorial-policy/" className="text-gray-400 hover:text-white transition-colors">Editorial Policy</a></li>
              <li><a href="/about/" className="text-gray-400 hover:text-white transition-colors">About RateFig</a></li>
              <li><a href="/privacy-policy/" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-of-service/" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="/disclaimer/" className="text-gray-400 hover:text-white transition-colors">Financial Disclaimer</a></li>
              <li><a href="/contact/" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>2026 RateFig. All rights reserved.</p>
          <p className="text-xs mt-3 text-slate-300 max-w-3xl mx-auto leading-relaxed">
            <strong>Non-Lender &amp; Educational Disclaimer:</strong> RateFig is an independent educational publisher—not a mortgage lender, broker, bank, or legal/financial advisor. All calculators, audit worksheets, and toolkits are for educational and estimation purposes only, not financial or legal advice.
          </p>
          <p className="text-xs mt-2 text-slate-400 max-w-3xl mx-auto leading-relaxed">
            <strong className="text-slate-300">Editorial Independence &amp; Data Corrections:</strong> RateFig is not affiliated with or sponsored by any lender, bank, or government agency. Calculations use public statutory and agency benchmarks. See our{' '}
            <a href="/methodology/" className="underline text-slate-300 hover:text-white">Methodology</a>,{' '}
            <a href="/editorial-policy/" className="underline text-slate-300 hover:text-white">Editorial Policy</a>, or{' '}
            <a href="/about/" className="underline text-slate-300 hover:text-white">About</a> pages, or submit a correction via our{' '}
            <a href="/contact/" className="underline text-slate-300 hover:text-white">Contact page</a>.
          </p>
        </div>
      </div>
    
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-6 border-t border-slate-800/60 mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-400">Regional Editions:</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href="/" className="hover:underline text-slate-400 hover:text-slate-200 transition">United States</a>
          <a href="/uk/" className="hover:underline text-slate-400 hover:text-slate-200 transition">United Kingdom</a>
          <a href="/ca/" className="hover:underline text-slate-400 hover:text-slate-200 transition">Canada</a>
          <a href="/au/" className="hover:underline text-slate-400 hover:text-slate-200 transition">Australia</a>
          <a href="/ie/" className="hover:underline text-slate-400 hover:text-slate-200 transition">Ireland</a>
          <a href="/nz/" className="hover:underline text-slate-400 hover:text-slate-200 transition">New Zealand</a>
          <a href="/sg/" className="hover:underline text-slate-400 hover:text-slate-200 transition">Singapore</a>
        </div>
      </div>
    </footer>
  );
}
