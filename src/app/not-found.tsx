import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto py-16 text-center space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Page Not Found</h1>
      <p className="text-slate-600">
        The audit tool or page you requested does not exist. All AuditMyCV tools run 100% locally in your browser.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800"
      >
        Back to AuditMyCV Tools
      </Link>
    </div>
  );
}
