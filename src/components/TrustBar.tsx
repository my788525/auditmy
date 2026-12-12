import Link from 'next/link';

export function TrustBar() {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center rounded-md bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
          Updated for 2027 ATS &amp; OPM Rules
        </span>
        <span className="inline-flex items-center rounded-md bg-slate-200 px-2.5 py-0.5 font-medium text-slate-800">
          Zero-Upload Local Engine
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-4 font-medium">
        <Link href="/experts/" className="text-sky-700 hover:underline">
          Editorial Reviewers
        </Link>
        <Link href="/methodology/" className="text-sky-700 hover:underline">
          Audit Methodology
        </Link>
      </div>
    </div>
  );
}
