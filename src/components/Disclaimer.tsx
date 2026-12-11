export function Disclaimer() {
  return (
    <div className="bg-warning/10 border-t border-warning/20 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-start space-x-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-warning flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <div className="text-sm">
            <p className="text-warning font-medium">Disclaimer:</p>
            <p className="text-text-muted mt-1">
              All calculations are approximate for planning purposes only. This tool does not provide official financial, legal, or tax advice. All financial decisions should be verified with a qualified mortgage lender or financial advisor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const DISCLAIMER_TEXT =
  'All calculations are approximate for planning purposes only. This tool does not provide official financial, legal, or tax advice. All financial decisions should be verified with a qualified mortgage lender or financial advisor.';
