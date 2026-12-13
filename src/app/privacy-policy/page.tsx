import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — AuditMyCV',
  description:
    'Learn how AuditMyCV processes resumes 100% locally in your browser, handles contact form inquiries, and complies with Google AdSense, GDPR, and CCPA.',
  alternates: { canonical: 'https://auditmy.cv/privacy-policy/' },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-800">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Privacy · Updated December 13, 2026
        </p>
        <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="text-base text-slate-600">
          AuditMyCV is engineered from the ground up for zero-upload, browser-local resume auditing.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">1. 100% Browser-Local Resume Processing</h2>
        <p className="leading-relaxed">
          When you drop a PDF or DOCX file or paste resume and job description text into any AuditMyCV tool, all
          parsing, coordinate inspection, keyword matching, and OPM checklist evaluation occur strictly inside your
          browser&apos;s local memory. Zero resume bytes, file contents, or personal career details are ever transmitted
          to our servers or third-party APIs. Active session text is stored only in your browser&apos;s{' '}
          <code>sessionStorage</code> and can be erased at any time using the Clear Local Data button.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">2. Contact Form &amp; Voluntary Inquiries</h2>
        <p className="leading-relaxed">
          If you submit a message through our{' '}
          <Link href="/contact/" className="text-emerald-700 underline font-medium">
            Contact page
          </Link>
          , we collect only the name, email address, and message you voluntarily provide for the sole purpose of
          responding to your inquiry. We do not sell, rent, or trade contact details, and you may request deletion
          of your correspondence at any time.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">
          3. Google AdSense &amp; Third-Party Advertising Disclosure
        </h2>
        <p className="leading-relaxed">
          AuditMyCV uses Google AdSense to support free access to our tools and guides. Third-party vendors, including
          Google, use cookies (such as the DART cookie) to serve ads based on a user&apos;s prior visits to this
          website or other websites on the internet. Google&apos;s use of advertising cookies enables it and its
          partners to serve ads to you based on your visit to AuditMyCV and/or other sites.
        </p>
        <p className="leading-relaxed">
          You may opt out of personalized advertising at any time by visiting{' '}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 underline font-medium"
          >
            Google Ads Settings
          </a>
          , or by visiting{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 underline font-medium"
          >
            aboutads.info/choices
          </a>{' '}
          to opt out of a third-party vendor&apos;s use of cookies for personalized advertising.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">4. Server Logs &amp; Analytics</h2>
        <p className="leading-relaxed">
          Our static hosting provider (Cloudflare Pages) may record standard, non-identifying HTTP request metadata
          (such as browser type, referring URL, and approximate region) to maintain security, prevent abuse, and
          measure aggregate page performance.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">5. GDPR (EEA/UK) &amp; CCPA/CPRA Rights</h2>
        <p className="leading-relaxed">
          If you are located in the European Economic Area, the United Kingdom, or California, you have the right to
          request access to, correction of, or deletion of any personal data we hold (such as contact form emails),
          as well as the right to opt out of personalized advertising cookies as described above.
        </p>
      </section>
    </main>
  );
}
