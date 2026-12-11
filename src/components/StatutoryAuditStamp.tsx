import { ShieldCheck } from 'lucide-react';

interface StatutoryAuditStampProps {
  variant?: 'bar' | 'card';
}

export function StatutoryAuditStamp({ variant = 'card' }: StatutoryAuditStampProps) {
  const content = (
    <>
      <ShieldCheck
        className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0"
        aria-hidden="true"
      />
      <span>
        Verified against{' '}
        <a
          href="https://www.consumerfinance.gov/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark"
        >
          CFPB TRID (12 CFR &sect;1026)
        </a>
        ,{' '}
        <a
          href="https://www.fhfa.gov/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark"
        >
          FHFA Conforming Limits
        </a>{' '}
        &amp; State Property Tax Rules &middot;{' '}
        <strong className="text-slate-900">Audited Nov 2026</strong>
      </span>
    </>
  );

  if (variant === 'bar') {
    return (
      <div
        className="statutory-audit-stamp no-print bg-emerald-50/90 border-t border-emerald-200/80 py-2.5 text-xs text-slate-700"
        role="region"
        aria-label="Statutory audit verification"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-2 text-center">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="statutory-audit-stamp not-prose flex items-start sm:items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-slate-700 my-4">
      {content}
    </div>
  );
}
