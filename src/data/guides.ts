export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  introTools: { href: string; label: string }[];
  introText: string;
  comparisonTitle: string;
  comparisonHeaders: [string, string, string];
  comparisonRows: [string, string, string][];
  beforeExample: string;
  afterExample: string;
  keyTakeaways: string[];
  sources: { label: string; url: string }[];
  dataPageLink: { href: string; label: string };
}

export const GUIDES: GuideArticle[] = [
  {
    slug: "how-to-pass-workday-ats-formatting",
    title: "How to Format a Resume for Workday & Greenhouse ATS (2026 Rules)",
    description:
      "Learn how Workday and Greenhouse parse DOCX and PDF resumes in 2026, why multi-column layouts fail, and how to fix formatting hazards locally.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/ats-formatting-scanner/", label: "ATS Formatting Scanner" },
      { href: "/jd-keyword-matcher/", label: "JD Keyword Matcher" },
    ],
    introText:
      "Workday and Greenhouse power hiring for thousands of U.S. employers, but their document parsers strip or scramble tables, text boxes, and multi-column sidebars. Before submitting your application, run your draft through our local ATS Formatting Scanner and JD Keyword Matcher to catch layout hazards and missing terms in seconds.",
    comparisonTitle: "2026 Workday vs. Greenhouse Formatting Rules",
    comparisonHeaders: ["Element", "Workday Parser", "Greenhouse Parser"],
    comparisonRows: [
      ["Layout", "Single-column only; sidebars scramble", "Single-column recommended"],
      ["Contact Info", "Must be in main body, not Word header", "Main body preferred"],
      ["File Type", "DOCX or text-based PDF", "Text-based PDF or DOCX"],
    ],
    beforeExample: "Contact info placed inside a Word top header + 2-column skills table.",
    afterExample: "Plain text contact block at top of page body + single-column bulleted skills list.",
    keyTakeaways: [
      "Use standard section headings: Experience, Education, Skills.",
      "Avoid pipe characters (|), star ratings, and non-ASCII icons.",
      "Use MM/YYYY date formatting consistently across all roles.",
    ],
    sources: [
      { label: "U.S. Department of Labor — Digital Hiring Accessibility", url: "https://www.dol.gov/agencies/odep" },
      { label: "EEOC — AI & Algorithmic Fairness in Hiring", url: "https://www.eeoc.gov/ai" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
  {
    slug: "usajobs-federal-resume-format-guide",
    title: "USAJOBS Federal Resume Format Guide: Hours, Grade & OPM Rules (2026)",
    description:
      "Complete 2026 guide to USAJOBS federal resume requirements: hours per week, salary/GS grade history, exact dates, and 3-5 page formatting.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/federal-resume-checker/", label: "Federal Resume Checker" },
      { href: "/impact-verb-auditor/", label: "Impact Verb Auditor" },
    ],
    introText:
      "Federal HR specialists on USAJOBS must verify 52 weeks of specialized experience before referring your application. A 1-page private-sector resume almost always results in automatic disqualification. Use our Federal Resume Checker and Impact Verb Auditor to verify mandatory OPM elements locally.",
    comparisonTitle: "2026 USAJOBS Mandatory vs. Optional Fields",
    comparisonHeaders: ["Field", "Requirement", "Why It Matters"],
    comparisonRows: [
      ["Hours/Week", "Mandatory (e.g., 40 hrs/week)", "Proves full-time equivalent credit"],
      ["Dates", "MM/DD/YYYY or MM/YYYY", "Calculates 52-week Time-in-Grade"],
      ["Salary / Grade", "Mandatory for federal roles", "Establishes GS-level equivalency"],
    ],
    beforeExample: "Project Manager | Acme Corp | 2022–2025. Managed IT projects.",
    afterExample: "Project Manager | Acme Corp | 03/2022–11/2025 | 40 hrs/week | $115,000/yr | Supervisor: J. Smith (555-0100). Directed 8-person IT modernization...",
    keyTakeaways: [
      "Target 3–5 pages with detailed duties and measurable outcomes.",
      "Mirror exact specialized-experience phrases from the USAJOBS announcement.",
      "Never omit hours per week, even for full-time roles.",
    ],
    sources: [
      { label: "USAJOBS — What to Include in a Federal Resume", url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" },
      { label: "OPM — General Schedule Qualification Standards", url: "https://www.opm.gov/policy-data-oversight/classification-qualifications/" },
    ],
    dataPageLink: { href: "/federal-vs-private-resume-rules/", label: "Federal vs. Private Resume Rules (2026)" },
  },
  {
    slug: "tailor-resume-keywords-without-stuffing",
    title: "How to Match Job Description Keywords Without ATS Stuffing",
    description:
      "Learn how to extract hard skills from a job description, place them naturally in your experience bullets, and avoid keyword-stuffing penalties.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/jd-keyword-matcher/", label: "JD Keyword Matcher" },
      { href: "/ats-formatting-scanner/", label: "ATS Formatting Scanner" },
    ],
    introText:
      "Recruiters and ATS search filters rank candidates by exact hard-skill matches, but pasting hidden white text or repeating buzzwords triggers manual rejection. Run your resume and target posting through our JD Keyword Matcher and ATS Formatting Scanner to identify genuine skill gaps.",
    comparisonTitle: "2026 Keyword Placement Impact",
    comparisonHeaders: ["Placement", "Recruiter Trust", "ATS Searchability"],
    comparisonRows: [
      ["Experience Bullets + Metrics", "High", "High"],
      ["Dedicated Skills Section", "Medium", "High"],
      ["Hidden White Text", "Rejected / Flagged", "Flagged"],
    ],
    beforeExample: "Skills: Python, SQL, Tableau, AWS, Kubernetes, Python, SQL.",
    afterExample: "Built automated ETL pipelines in Python and SQL on AWS, reducing reporting latency by 42% across 12 Tableau dashboards.",
    keyTakeaways: [
      "Include both acronyms and full terms (e.g., 'Search Engine Optimization (SEO)').",
      "Aim for 65%–80% hard-skill alignment on core requirements.",
      "Prioritize tools, certifications, and methodologies over generic soft skills.",
    ],
    sources: [
      { label: "Bureau of Labor Statistics — Occupational Outlook Handbook", url: "https://www.bls.gov/ooh/" },
      { label: "DOL — Competency Model Clearinghouse", url: "https://www.careeronestop.org/CompetencyModel/" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
  {
    slug: "quantify-resume-bullets-with-metrics",
    title: "How to Replace Weak Resume Verbs With Quantified Impact Bullets",
    description:
      "Turn passive 'Responsible for' bullets into quantified achievements using numbers, percentages, dollar amounts, and timeframes.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/impact-verb-auditor/", label: "Impact Verb Auditor" },
      { href: "/jd-keyword-matcher/", label: "JD Keyword Matcher" },
    ],
    introText:
      "Weak phrases like 'Responsible for' or 'Helped with' hide your actual contribution during a 6-second recruiter scan. Use our Impact Verb Auditor and JD Keyword Matcher to flag passive verbs and unquantified bullets locally before you apply.",
    comparisonTitle: "2026 Weak vs. Strong Bullet Structure",
    comparisonHeaders: ["Component", "Weak Bullet", "Quantified Impact Bullet"],
    comparisonRows: [
      ["Opening Verb", "Responsible for, Helped", "Engineered, Reduced, Negotiated"],
      ["Scope", "Vague ('many clients')", "Specific ('45 enterprise accounts')"],
      ["Outcome", "Missing", "Measurable ('$1.2M ARR', '30% faster')"],
    ],
    beforeExample: "Responsible for managing customer support tickets and helping the team.",
    afterExample: "Resolved 140+ Tier-2 support tickets weekly, cutting average response time by 28% and raising CSAT from 86% to 94%.",
    keyTakeaways: [
      "Every bullet should answer: What did you do, at what scale, and what changed?",
      "If exact revenue is confidential, use percentages, team size, or time saved.",
      "Start every bullet with a past-tense action verb for prior roles.",
    ],
    sources: [
      { label: "BLS — Skills & Employment Projections", url: "https://www.bls.gov/emp/" },
      { label: "USAJOBS — Writing Accomplishment Statements", url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" },
    ],
    dataPageLink: { href: "/federal-vs-private-resume-rules/", label: "Federal vs. Private Resume Rules (2026)" },
  },
  {
    slug: "explain-layoff-career-gap-on-resume",
    title: "How to Frame a Layoff or Career Gap on Your Resume (2026 Guide)",
    description:
      "Practical, ATS-safe ways to explain layoffs, caregiving, or health/study sabbaticals without triggering automated date-gap filters.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/career-gap-framer/", label: "Career Gap Framer" },
      { href: "/impact-verb-auditor/", label: "Impact Verb Auditor" },
    ],
    introText:
      "Employment gaps caused by company layoffs, restructuring, or caregiving are normal, but unexplained blank months can confuse ATS timeline calculators. Test your framing with our Career Gap Framer and Impact Verb Auditor to keep your chronology clean and recruiter-ready.",
    comparisonTitle: "2026 Career Gap Framing Options",
    comparisonHeaders: ["Situation", "Recommended Label", "What to Highlight"],
    comparisonRows: [
      ["Layoff / RIF", "Role ended due to company restructuring", "Delivered projects & severance-period upskilling"],
      ["Caregiving", "Planned Family Care Sabbatical", "Continuity & readiness to return full-time"],
      ["Consulting", "Independent Consultant (MM/YYYY–Present)", "Client deliverables & quantified outcomes"],
    ],
    beforeExample: "04/2025 – Present: Unemployed (laid off).",
    afterExample: "04/2025 – 11/2025: Career Sabbatical & Cloud Certification — Completed AWS Solutions Architect certification and open-source analytics projects.",
    keyTakeaways: [
      "Keep gap explanations brief, factual, and forward-looking.",
      "Never falsify dates; ATS background checks verify exact employment months.",
      "Include relevant freelance, volunteer, or certification work during the gap.",
    ],
    sources: [
      { label: "EEOC — Prohibited Employment Policies & Practices", url: "https://www.eeoc.gov/prohibited-employment-policiespractices" },
      { label: "DOL — Worker Adjustment & Retraining Resources", url: "https://www.dol.gov/agencies/eta/layoffs" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
  {
    slug: "two-column-resume-vs-single-column-ats",
    title: "Two-Column vs. Single-Column Resume: Which Passes Modern ATS?",
    description:
      "Why two-column design templates from Canva and Figma still fail legacy and enterprise ATS parsers in 2026.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/ats-formatting-scanner/", label: "ATS Formatting Scanner" },
      { href: "/federal-resume-checker/", label: "Federal Resume Checker" },
    ],
    introText:
      "Two-column resumes look clean to human eyes, but many enterprise ATS engines read text strictly left-to-right across the entire page width, merging your sidebar skills into your work history. Check your draft with our ATS Formatting Scanner and Federal Resume Checker before submitting.",
    comparisonTitle: "2026 Single-Column vs. Two-Column Outcomes",
    comparisonHeaders: ["Criterion", "Single-Column", "Two-Column"],
    comparisonRows: [
      ["Workday / Taleo Parsing", "99% accurate", "High risk of scrambled text"],
      ["Federal USAJOBS", "Compliant", "Often rejected by builder/parser"],
      ["Recruiter Skimmability", "Predictable top-to-bottom", "Eye-tracking split"],
    ],
    beforeExample: "Left sidebar with Skills + Certifications; Right column with Experience.",
    afterExample: "Full-width Summary, followed by Core Skills, then Experience in a single vertical flow.",
    keyTakeaways: [
      "Use single-column layouts for all online portal applications.",
      "Save two-column visual resumes only for direct email or portfolio handoffs.",
    ],
    sources: [
      { label: "DOL — Accessible Document Design", url: "https://www.dol.gov/agencies/odep" },
      { label: "USAJOBS — Document Formatting", url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
  {
    slug: "pdf-vs-docx-for-ats-applications",
    title: "PDF vs. DOCX for ATS Applications: When Each Format Fails",
    description:
      "Should you upload a PDF or Word DOCX to Workday, Greenhouse, or iCIMS? See 2026 parser compatibility rules and when PDFs fail.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/ats-formatting-scanner/", label: "ATS Formatting Scanner" },
      { href: "/jd-keyword-matcher/", label: "JD Keyword Matcher" },
    ],
    introText:
      "Choosing between PDF and DOCX depends on the employer's ATS. Image-based PDFs exported from design tools contain zero selectable text, causing instant 0% keyword matches. Validate your extracted text with our ATS Formatting Scanner and JD Keyword Matcher.",
    comparisonTitle: "2026 PDF vs. DOCX Parser Behavior",
    comparisonHeaders: ["Format", "Best Used For", "Common Failure Mode"],
    comparisonRows: [
      ["DOCX (.docx)", "Workday, Taleo, iCIMS", "Font substitution if opened on Mac/Linux"],
      ["Text-Based PDF", "Greenhouse, Lever, Email", "Fails if exported as flattened image"],
      ["Scanned / Image PDF", "Never use for ATS", "Zero text extracted by parser"],
    ],
    beforeExample: "Exported resume as 'Print to Image PDF' from Canva.",
    afterExample: "Exported as standard .docx or selectable-text PDF from Word/Google Docs.",
    keyTakeaways: [
      "Test your PDF by pressing Ctrl+A and Ctrl+C; if text doesn't copy cleanly, ATS cannot read it.",
      "When a portal lists DOCX first, upload DOCX.",
    ],
    sources: [
      { label: "DOL — Accessible Electronic Documents", url: "https://www.dol.gov/agencies/odep" },
      { label: "EEOC — Digital Hiring Fairness", url: "https://www.eeoc.gov/ai" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
  {
    slug: "federal-gs-grade-experience-requirements",
    title: "Understanding Federal GS Grade Experience & Specialized Qualifications",
    description:
      "How OPM evaluates 52 weeks of specialized experience for GS-9 through GS-15 roles and how to document it on your federal resume.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/federal-resume-checker/", label: "Federal Resume Checker" },
      { href: "/jd-keyword-matcher/", label: "JD Keyword Matcher" },
    ],
    introText:
      "To qualify for a GS-12 or GS-13 federal position, your resume must explicitly prove 52 weeks of specialized experience at the next lower grade level. Run your draft through our Federal Resume Checker and JD Keyword Matcher to verify every OPM requirement.",
    comparisonTitle: "2026 GS Grade Qualification Benchmarks",
    comparisonHeaders: ["Target Grade", "Experience Needed", "Equivalent Education"],
    comparisonRows: [
      ["GS-7", "1 yr at GS-5", "Bachelor's with Superior Academic Achievement"],
      ["GS-9", "1 yr at GS-7", "Master's degree or 2 yrs graduate study"],
      ["GS-11+", "1 yr at next lower grade", "Ph.D. (GS-11 only); experience required GS-12+"],
    ],
    beforeExample: "Worked as an analyst handling budgets.",
    afterExample: "GS-11 Equivalent (40 hrs/wk, 01/2023–06/2025): Formulated $14M annual operating budgets and conducted variance analyses per OMB Circular A-11.",
    keyTakeaways: [
      "HR specialists cannot assume duties you did not explicitly write down.",
      "Include hours/week and exact start/end dates for every qualifying role.",
    ],
    sources: [
      { label: "OPM — General Schedule Qualification Policies", url: "https://www.opm.gov/policy-data-oversight/classification-qualifications/general-schedule-qualification-policies/" },
      { label: "USAJOBS — How to Build a Federal Resume", url: "https://www.usajobs.gov/Help/faq/application/documents/resume/what-to-include/" },
    ],
    dataPageLink: { href: "/federal-vs-private-resume-rules/", label: "Federal vs. Private Resume Rules (2026)" },
  },
  {
    slug: "ats-resume-headers-footers-and-tables",
    title: "Why Resume Headers, Footers, and Tables Break ATS Parsers",
    description:
      "Discover why placing your name, email, or skills inside Word headers, footers, or tables causes ATS parsers to drop your contact info.",
    updatedAt: "2026-12-11",
    introTools: [
      { href: "/ats-formatting-scanner/", label: "ATS Formatting Scanner" },
      { href: "/career-gap-framer/", label: "Career Gap Framer" },
    ],
    introText:
      "Many candidates put their name and phone number in the Word document header to save space, only to have Workday or Taleo import a blank contact card. Scan your resume with our ATS Formatting Scanner and Career Gap Framer to ensure clean extraction.",
    comparisonTitle: "2026 Safe vs. Unsafe Document Containers",
    comparisonHeaders: ["Container", "ATS Behavior", "Safe Alternative"],
    comparisonRows: [
      ["Word Header / Footer", "Frequently skipped", "Top of main document body"],
      ["Invisible Layout Tables", "Cells read out of order", "Standard tab-free paragraphs"],
      ["Floating Text Boxes", "Completely ignored", "Inline headings & bullets"],
    ],
    beforeExample: "Email and phone placed in Word Footer; Work History inside a 2-column borderless table.",
    afterExample: "Name, phone, email, and LinkedIn on lines 1–2 of main body; Work History in standard paragraphs.",
    keyTakeaways: [
      "Never put contact details inside a header or footer.",
      "Replace borderless layout tables with clean section headings and bullet lists.",
    ],
    sources: [
      { label: "DOL — Accessible Word Documents", url: "https://www.dol.gov/agencies/odep" },
      { label: "EEOC — Algorithmic Hiring Guidance", url: "https://www.eeoc.gov/ai" },
    ],
    dataPageLink: { href: "/ats-parser-compatibility-matrix/", label: "ATS Parser Compatibility Matrix (2026)" },
  },
];
