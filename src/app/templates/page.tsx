'use client';

import Link from 'next/link';
import { TrustBar } from '@/components/TrustBar';

const TEMPLATES = [
  {
    id: 'classic-ats',
    name: 'Classic Single-Column ATS Template (2027)',
    target: 'Workday, Taleo, iCIMS, Greenhouse',
    desc: 'Zero tables, zero text boxes, standard ASCII bullets, and MM/YYYY dates.',
    content: `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\fs22
{\\b FULL NAME}\\par
City, State | email@example.com | (555) 555-5555 | linkedin.com/in/yourname\\par\\par
{\\b PROFESSIONAL SUMMARY}\\par
Results-driven professional with X+ years of experience delivering measurable outcomes.\\par\\par
{\\b EXPERIENCE}\\par
{\\b Job Title} | Company Name | 01/2023 - Present\\par
- Led [Project/Initiative], increasing [Metric] by [X]%.\\par
- Automated [Process], saving [X] hours per week.\\par\\par
{\\b SKILLS}\\par
Skill 1, Skill 2, Skill 3, Skill 4\\par\\par
{\\b EDUCATION}\\par
Degree, University Name | Graduation Year\\par}`,
  },
  {
    id: 'tech-swe',
    name: 'Software Engineering / Tech ATS Template',
    target: 'Greenhouse, Lever, Ashby',
    desc: 'Highlights technical stack, system scale metrics, and architecture impact.',
    content: `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\fs22
{\\b FULL NAME}\\par
San Francisco, CA | dev@example.com | github.com/username\\par\\par
{\\b TECHNICAL SKILLS}\\par
Languages: TypeScript, Python, Go, SQL | Cloud: AWS, Kubernetes, Terraform\\par\\par
{\\b EXPERIENCE}\\par
{\\b Senior Software Engineer} | Company | 03/2022 - Present\\par
- Architected distributed API gateway handling 12,000 req/sec with 99.99% uptime.\\par
- Reduced p95 latency by 38% and cloud compute spend by $140K/year.\\par}`,
  },
  {
    id: 'usajobs-federal',
    name: 'USAJOBS Federal OPM-Compliant Template',
    target: 'USAJOBS / OPM GS-Series',
    desc: 'Includes mandatory Hours/Week, GS Grade/Series, Citizenship, and Specialized Experience blocks.',
    content: `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\fs22
{\\b FULL NAME}\\par
Washington, DC | applicant@example.com | (202) 555-0100\\par
Citizenship: United States | Veterans Preference: None | Highest Grade Held: GS-0343-12\\par\\par
{\\b WORK EXPERIENCE}\\par
{\\b Management & Program Analyst (GS-0343-12)} | Agency Name | 01/2022 - Present | 40 hours/week\\par
Supervisor: Name (May Contact: Yes)\\par
- Specialized Experience: Led $4M program compliance audit across 14 offices.\\par}`,
  },
  {
    id: 'career-gap',
    name: 'Career-Gap / Return-to-Work Template',
    target: 'All Private & Public ATS',
    desc: 'Cleanly frames caregiving, sabbatical, or upskilling periods without triggering parser errors.',
    content: `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\fs22
{\\b FULL NAME}\\par
City, State | email@example.com | (555) 555-5555\\par\\par
{\\b EXPERIENCE & PROFESSIONAL DEVELOPMENT}\\par
{\\b Career Sabbatical & Continuing Education} | 06/2024 - 12/2025\\par
- Completed industry certification and independent consulting projects.\\par}`,
  },
];

function downloadRtf(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/rtf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.rtf`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function TemplatesPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <TrustBar />
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Free Verified 2027 ATS &amp; Federal Resume Templates
        </h1>
        <p className="text-base text-slate-600">
          100% ungated—no email required. Download clean, parser-safe RTF templates (opens in Microsoft Word,
          Google Docs, and LibreOffice) and test your finished draft in our{' '}
          <Link href="/" className="text-sky-700 font-semibold hover:underline">
            Local Audit Workspace
          </Link>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">{t.target}</p>
              <h2 className="text-lg font-bold text-slate-900">{t.name}</h2>
              <p className="text-sm text-slate-600">{t.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => downloadRtf(t.id, t.content)}
              className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 transition-colors cursor-pointer"
            >
              Download Free Template (.RTF)
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
