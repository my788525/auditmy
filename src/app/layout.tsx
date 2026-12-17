import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://auditmy.cv"),
  title: {
    default: "AuditMyCV — Zero-Upload Browser-Local ATS & Federal Resume Audit Tools",
    template: "%s | AuditMyCV",
  },
  description:
    "Free, zero-upload ATS resume formatting scanner, JD keyword matcher, USAJOBS federal resume checker, impact verb auditor, and career gap framer. 100% browser-local.",
  alternates: {
    canonical: "https://auditmy.cv/",
  },
  openGraph: {
    type: "website",
    siteName: "AuditMyCV",
    title: "AuditMyCV — Zero-Upload Browser-Local ATS Resume Tools",
    description:
      "Audit your resume for Workday, Greenhouse, and USAJOBS locally in your browser. Zero server uploads.",
    url: "https://auditmy.cv/",
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://auditmy.cv/#organization",
  name: "AuditMyCV",
  url: "https://auditmy.cv/",
  description:
    "100% browser-local ATS resume formatting, JD keyword matching, and USAJOBS federal compliance diagnostics.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Editorial & Corrections",
    email: "team@auditmy.cv",
    url: "https://auditmy.cv/contact/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script defer src="/_m/s.js"></script>
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col">
        <div className="bg-emerald-900 text-emerald-50 text-xs sm:text-sm py-2 px-4 text-center font-medium">
          Zero-Upload · 100% Browser-Local: Your resume text never leaves your device.
        </div>

        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
              AuditMy<span className="text-emerald-700">CV</span>
            </Link>
            <nav aria-label="Primary" className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
              <Link href="/ats-formatting-scanner/" className="hover:text-emerald-700 py-1">
                ATS Scanner
              </Link>
              <Link href="/jd-keyword-matcher/" className="hover:text-emerald-700 py-1">
                JD Matcher
              </Link>
              <Link href="/federal-resume-checker/" className="hover:text-emerald-700 py-1">
                Federal Checker
              </Link>
              <Link href="/impact-verb-auditor/" className="hover:text-emerald-700 py-1">
                Verb Auditor
              </Link>
              <Link href="/career-gap-framer/" className="hover:text-emerald-700 py-1">
                Gap Framer
              </Link>
              <Link href="/resources/" className="hover:text-emerald-700 py-1 font-semibold text-emerald-700">
                Free Kits
              </Link>
              <Link href="/methodology/" className="hover:text-emerald-700 py-1">
                Methodology
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">{children}</main>

        <footer className="bg-slate-900 text-slate-300 text-sm mt-12">
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold text-white">AuditMyCV</p>
                <p className="text-xs text-slate-400 mt-1">
                  Zero-Upload · 100% Browser-Local Resume Diagnostics. Authored by{" "}
                  <Link href="/about/#daniel-chen" className="underline hover:text-white">Daniel Chen</Link> &amp;
                  reviewed by{" "}
                  <Link href="/about/#rachel-holloway" className="underline hover:text-white">Rachel Holloway</Link>.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <Link href="/about/" className="hover:text-white">About</Link>
                <Link href="/methodology/" className="hover:text-white">Methodology</Link>
                <Link href="/editorial-policy/" className="hover:text-white">Editorial Policy</Link>
                <Link href="/privacy-policy/" className="hover:text-white">Privacy Policy</Link>
                <Link href="/disclaimer/" className="hover:text-white">Disclaimer</Link>
                <Link href="/affiliate-disclosure/" className="hover:text-white">Affiliate Disclosure</Link>
                <Link href="/contact/" className="hover:text-white">Contact</Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
