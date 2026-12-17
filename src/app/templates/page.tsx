import type { Metadata } from 'next';
import { TemplatesClient } from './TemplatesClient';

export const metadata: Metadata = {
  title: 'Free Verified 2027 ATS & Federal Resume Templates',
  description:
    'Download ungated single-column ATS, Software Engineering, USAJOBS OPM federal, and career-gap RTF resume templates.',
  alternates: { canonical: 'https://auditmy.cv/templates/' },
};

export default function TemplatesPage() {
  return <TemplatesClient />;
}
