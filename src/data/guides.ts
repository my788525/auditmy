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
  sections: { heading: string; paragraphs: string[] }[];
  faqs: { q: string; a: string }[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: "how-to-pass-workday-ats-formatting",
    title: "How to Format a Resume for Workday & Greenhouse ATS (2027 Rules)",
    description:
      "Learn how Workday and Greenhouse parse DOCX and PDF resumes in 2027, why multi-column layouts fail, and how to fix formatting hazards locally.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'Why Workday and Greenhouse Drop Layout Elements', paragraphs: ['Enterprise Applicant Tracking Systems such as Workday, Greenhouse, iCIMS, and Taleo do not read your resume the way a human recruiter does. Before a hiring manager ever sees your PDF or DOCX, the parser extracts raw text streams, maps coordinates, and attempts to bucket lines into structured fields: Contact Info, Work Experience, Education, and Skills.', 'When a resume uses multi-column sidebars, nested tables, or floating text boxes, the underlying XML or PDF content stream often interleaves left-column skills with right-column job dates. In Workday, this frequently causes your current job title to merge with an older employer or pushes your email address into an unindexed header.', 'A single-column layout with standard section headings (Experience, Education, Skills, Certifications) guarantees linear top-to-bottom extraction. Every line is read in the exact order you intended, preserving chronological accuracy and keyword proximity.'] },
      { heading: 'Header, Footer, and Contact Block Rules', paragraphs: ['One of the most common silent failures in 2027 ATS screening is placing your name, phone number, email, and LinkedIn URL inside the Word document header or footer. Many legacy and mid-market parsers skip header/footer XML nodes entirely to avoid repeating page numbers.', 'Always place your contact block in the main document body at the top of page one. Use a single line or two clean lines separated by pipes (|) or middots, and avoid clickable icon graphics that have no underlying alt-text.'] },
      { heading: 'Date Formatting and Employer-Title Hierarchy', paragraphs: ["Workday's experience parser relies on consistent date patterns to calculate total years of experience. Use 'Month YYYY – Month YYYY' (for example, 'March 2023 – Present') or 'MM/YYYY – MM/YYYY' across every role. Mixing '2023–25', 'Summer 2022', and '03/23' on the same resume confuses automated tenure calculations.", "Keep each role's header predictable: Job Title on line one, Company Name and Location on line two, and Dates right-aligned or on the same line separated by a pipe. Avoid putting job titles inside shaded banner bars or tables."] },
      { heading: 'Testing Your File Locally Before Applying', paragraphs: ["Never upload a newly exported resume without inspecting its extracted plain text. Using AuditMyCV's browser-local ATS Formatting Scanner, you can drop your PDF or DOCX and immediately see the exact plain-text order the parser extracts—without sending a single byte to any external server."] }
    ],
    faqs: [
      { q: 'Does Workday prefer PDF or DOCX in 2027?', a: 'Text-based DOCX is the safest default for Workday and older enterprise ATS platforms, while text-based PDF (exported from Word or Google Docs, not Canva or Photoshop) works reliably in Greenhouse and Lever.' },
      { q: 'Are two-column resumes ever safe for ATS?', a: 'Modern parsers like Greenhouse handle simple two-column layouts better than Taleo, but single-column resumes remain the gold standard with 99%+ extraction accuracy across all systems.' },
      { q: 'Why did my skills section disappear when I uploaded to Workday?', a: "If your skills were placed inside a sidebar table, text box, or graphic bar, Workday's parser likely skipped that container." },
      { q: 'Should I include a headshot or skill rating bars?', a: 'No. U.S. employers discourage headshots for EEOC compliance, and visual skill bars (e.g., 4/5 stars) cannot be read by ATS parsers.' }
    ],
  },
  {
    slug: "usajobs-federal-resume-format-guide",
    title: "USAJOBS Federal Resume Format Guide: Hours, Grade & OPM Rules (2026)",
    description:
      "Complete 2026 guide to USAJOBS federal resume requirements: hours per week, salary/GS grade history, exact dates, and 3-5 page formatting.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'How Federal USAJOBS Resumes Differ from Private-Sector Resumes', paragraphs: ['Unlike private-sector resumes—which reward concise 1-to-2 page summaries—Federal resumes submitted through USAJOBS are legal qualification documents evaluated by HR Specialists against Office of Personnel Management (OPM) Qualification Standards.', "If an HR Specialist cannot verify that you meet the 52-week specialized experience requirement at the next lower GS grade directly from your resume text, you will be rated 'Ineligible' before a hiring manager ever sees your application. Assumptions are never permitted in federal HR review."] },
      { heading: 'Mandatory OPM Fields for Every Federal Work Block', paragraphs: ['Every paid or unpaid experience entry on a USAJOBS resume must explicitly include: Job Title, Employer/Agency Name and Address, Start and End Dates (MM/YYYY), Hours Worked per Week (e.g., 40 hrs/week), and Salary or GS Grade/Step if applicable.', "Omitting 'Hours per week' is the single fastest way to lose credit for part-time, internship, or full-time experience, because OPM prorates experience that is not explicitly documented as 40 hours per week."] },
      { heading: 'Writing Accomplishment-Driven Federal Narratives', paragraphs: ["Federal resumes typically run 3 to 5 pages—not because of fluff, but because you must spell out the scope, authority, tools, and measurable outcomes of your work. Avoid copying and pasting the job announcement's specialized experience paragraph verbatim; instead, mirror its core competencies using concrete examples from your career."] },
      { heading: '2027 USAJOBS Resume Builder vs. Uploaded PDF', paragraphs: ['You can either use the built-in USAJOBS Resume Builder or upload a clean, single-column PDF. If you upload a PDF, ensure it contains every mandatory OPM field and has zero multi-column tables or graphics that could break agency HR review.'] }
    ],
    faqs: [
      { q: 'How long should a USAJOBS federal resume be in 2027?', a: 'Most competitive GS-9 through GS-14 federal resumes are 3 to 5 pages. SES (Senior Executive Service) applications have separate ECQ narrative limits.' },
      { q: "Do I need to include my supervisor's name and phone number?", a: "Yes, for current and recent roles, listing your supervisor's name and phone number (with 'May contact' or 'Contact me first') is standard federal practice." },
      { q: "What happens if I forget 'Hours per week'?", a: "HR Specialists may be unable to credit your full-time tenure, which can result in an 'Ineligible' rating for specialized experience." },
      { q: 'Can I use the same 1-page resume I use for tech companies?', a: 'No. A 1-page private-sector resume almost always lacks the detail required to prove 52 weeks of specialized experience under OPM rules.' }
    ],
  },
  {
    slug: "tailor-resume-keywords-without-stuffing",
    title: "How to Match Job Description Keywords Without ATS Stuffing",
    description:
      "Learn how to extract hard skills from a job description, place them naturally in your experience bullets, and avoid keyword-stuffing penalties.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'How ATS Keyword Matching Actually Works in 2027', paragraphs: ["Modern ATS platforms do not simply count how many times a word appears. Instead, recruiters search their candidate database using Boolean queries (e.g., 'Python AND (AWS OR GCP) AND Kubernetes') and filter by required skills, certifications, and job titles.", "If a job description asks for 'Cross-functional stakeholder management' and your resume only says 'worked with other teams,' you may miss exact-phrase filters. Tailoring means aligning your authentic experience with the exact terminology used in the posting."] },
      { heading: 'The 3-Bucket Keyword Prioritization Method', paragraphs: ['Before editing your resume, sort terms from the job description into three buckets: (1) Hard Skills & Tools (e.g., SQL, Terraform, GAAP, Salesforce), (2) Certifications & Compliance (e.g., PMP, CPA, Secret Clearance), and (3) Core Competencies (e.g., FP&A, CI/CD, incident response).', 'Aim to place your highest-priority Bucket 1 and Bucket 2 terms in both your Skills summary and at least one quantified Experience bullet so recruiters see context, not just a list.'] },
      { heading: 'Why Keyword Stuffing Backfires', paragraphs: ['Hiding white-text keywords in margins or pasting a 50-word comma-separated block at the bottom of your resume is immediately flagged by modern ATS spam detectors and turns off human reviewers. Keep keyword density natural and tied to real outcomes.'] }
    ],
    faqs: [
      { q: 'What is a good JD keyword match score?', a: "Aim for 65% to 80% coverage of the job description's core hard skills and requirements. 100% is rarely necessary and often looks unnatural." },
      { q: 'Should I include both acronyms and full terms?', a: "Yes. Write 'Search Engine Optimization (SEO)' or 'Continuous Integration / Continuous Deployment (CI/CD)' once so you match both search patterns." },
      { q: 'Does white-text keyword stuffing still work?', a: 'No. Modern ATS parsers display all extracted text in plain black-and-white, exposing hidden text to recruiters immediately.' },
      { q: 'How long should it take to tailor a resume?', a: 'Using a local JD Keyword Matcher, you can identify missing terms and update 3–5 bullets in under 10 minutes.' }
    ],
  },
  {
    slug: "quantify-resume-bullets-with-metrics",
    title: "How to Replace Weak Resume Verbs With Quantified Impact Bullets",
    description:
      "Turn passive 'Responsible for' bullets into quantified achievements using numbers, percentages, dollar amounts, and timeframes.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'Why Recruiters Skim for Numbers First', paragraphs: ['Eye-tracking studies consistently show that recruiters spend 6 to 10 seconds on an initial resume skim. During that window, digits ($, %, #, time saved) act as visual anchors that prove scope and business impact.', "Replacing passive duty statements ('Responsible for managing customer support') with action-plus-metric bullets ('Resolved 45+ tier-2 escalations weekly, cutting average response time by 32%') immediately separates top-decile candidates from the pile."] },
      { heading: 'The XYZ Formula for High-Impact Bullets', paragraphs: ["Use Google's classic XYZ structure: 'Accomplished [X] as measured by [Y], by doing [Z].' Even if your role isn't revenue-generating, you can quantify volume (tickets, users, endpoints), speed (hours saved, cycle time), quality (error rate, uptime), or scale (budget, team size)."] },
      { heading: 'Eliminating Weak Filler Verbs', paragraphs: ["Audit your bullets for weak openers like 'Helped with', 'Assisted in', 'Worked on', and 'Responsible for'. Replace them with precise ownership verbs: Architected, Automated, Consolidated, Negotiated, Reduced, or Spearheaded."] }
    ],
    faqs: [
      { q: "What if I don't have exact revenue numbers?", a: 'Use operational metrics: team size, weekly volume, percentage time saved, SLA compliance, or error reduction.' },
      { q: 'Can I use estimates or ranges?', a: "Yes, honest approximations like '~20%' or '15+ stakeholders' are standard when exact internal dashboards are unavailable." },
      { q: 'How many bullets should each role have?', a: '3 to 5 high-impact bullets for recent roles, and 1 to 3 bullets for older roles.' },
      { q: 'Should every bullet have a number?', a: 'Aim for at least 60–70% of your bullets to include a concrete metric or scope indicator.' }
    ],
  },
  {
    slug: "explain-layoff-career-gap-on-resume",
    title: "How to Frame a Layoff or Career Gap on Your Resume (2026 Guide)",
    description:
      "Practical, ATS-safe ways to explain layoffs, caregiving, or health/study sabbaticals without triggering automated date-gap filters.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'Normalizing Career Gaps in 2027 Hiring', paragraphs: ['Tech restructurings, caregiving, health recovery, and relocations have made employment gaps common across North America. Recruiters rarely reject a candidate solely for a gap; they reject unexplained ambiguity.', 'A concise, one-line neutral entry on your resume—paired with any relevant consulting, upskilling, or volunteer work—removes guesswork and keeps the interview focused on your qualifications.'] },
      { heading: 'EEOC-Safe Ways to Frame a Gap', paragraphs: ["You never need to disclose private medical, family, or personal details on a resume. Use clean, professional labels such as 'Career Sabbatical & Professional Development (2025–2026)' or 'Independent Consulting — Product Strategy'."] }
    ],
    faqs: [
      { q: 'Should I list a 3-month gap on my resume?', a: 'Gaps under 3–4 months rarely need an explicit entry; using years or clean Month/Year dates is sufficient.' },
      { q: 'Should I mention a company-wide layoff?', a: "A brief note like '(Position eliminated in company-wide restructuring)' is completely acceptable and removes stigma." },
      { q: 'Do I need to explain medical or caregiving details?', a: 'No. Keep your framing brief, professional, and focused on your readiness for the target role.' },
      { q: 'How does the Career Gap Framer tool help?', a: 'It generates neutral, ATS-safe timeline entries and interview talking points tailored to your gap type.' }
    ],
  },
  {
    slug: "two-column-resume-vs-single-column-ats",
    title: "Two-Column vs. Single-Column Resume: Which Passes Modern ATS?",
    description:
      "Why two-column design templates from Canva and Figma still fail legacy and enterprise ATS parsers in 2026.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'The Real Data on Two-Column Resume Parsing', paragraphs: ['Two-column resumes look appealing in Canva or Figma, but they remain the #1 cause of scrambled ATS profiles. When a PDF stores text in absolute X/Y coordinates, a parser reading left-to-right across the page can merge your sidebar skills directly into your job descriptions.'] },
      { heading: 'When Single-Column Wins Every Time', paragraphs: ['Single-column resumes with clear horizontal hierarchy parse cleanly in Workday, Taleo, iCIMS, Greenhouse, Lever, and USAJOBS. They also scale predictably on mobile screens where recruiters increasingly review applications.'] }
    ],
    faqs: [
      { q: 'Do any ATS systems support two-column resumes?', a: 'Greenhouse and Lever handle simple two-column PDFs reasonably well, but Workday and Taleo frequently scramble them.' },
      { q: 'Why do designers still use two-column templates?', a: 'Visual portfolios for design roles sometimes use two-column PDFs for direct human email, but a single-column version should always be used for online ATS portals.' },
      { q: 'Does single-column mean my resume has to be boring?', a: 'No. Clean typography, bold section headers, and crisp spacing look executive and modern without breaking parsers.' },
      { q: 'How can I check if my PDF is multi-column?', a: "Drop it into AuditMyCV's local ATS Formatting Scanner—our PDF coordinate inspector detects multi-column X-offsets automatically." }
    ],
  },
  {
    slug: "pdf-vs-docx-for-ats-applications",
    title: "PDF vs. DOCX for ATS Applications: When Each Format Fails",
    description:
      "Should you upload a PDF or Word DOCX to Workday, Greenhouse, or iCIMS? See 2026 parser compatibility rules and when PDFs fail.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'DOCX vs. PDF: Which Format Should You Upload?', paragraphs: ["If an application portal says 'DOCX or PDF accepted,' DOCX is the safest choice for legacy enterprise systems (Workday, Taleo, iCIMS), while text-based PDF is ideal for modern startup ATS platforms (Greenhouse, Lever, Ashby) and email submissions."] },
      { heading: "How to Spot a Broken 'Image PDF'", paragraphs: ['A PDF exported from Photoshop, Canva (flattened), or a physical scanner contains zero selectable text. To an ATS, it is a blank page. Always test by pressing Ctrl+A / Cmd+A in your PDF viewer—if you cannot highlight individual words, the ATS cannot read it.'] }
    ],
    faqs: [
      { q: 'Is DOCX always better than PDF?', a: 'For Workday and Taleo, yes. For Greenhouse, Lever, and direct recruiter emails, a clean text-based PDF is equally safe.' },
      { q: "What about Google Docs 'Download as PDF'?", a: 'Google Docs produces clean, text-based PDFs that parse reliably, provided you use a single-column layout.' },
      { q: 'Can an ATS read a scanned PDF?', a: 'Most standard ATS parsers do not run OCR on uploaded resumes; scanned PDFs usually fail.' },
      { q: 'Should I upload .pages or .odt files?', a: 'No. Always convert Apple Pages or LibreOffice files to .docx or .pdf before applying.' }
    ],
  },
  {
    slug: "federal-gs-grade-experience-requirements",
    title: "Understanding Federal GS Grade Experience & Specialized Qualifications",
    description:
      "How OPM evaluates 52 weeks of specialized experience for GS-9 through GS-15 roles and how to document it on your federal resume.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'Understanding the 52-Week Specialized Experience Rule', paragraphs: ['To qualify for a federal General Schedule (GS) position, you must demonstrate at least 52 weeks (1 full year) of specialized experience equivalent to the next lower grade level (e.g., GS-11 experience to qualify for GS-12).'] },
      { heading: 'Mapping Your Private-Sector Experience to GS Grades', paragraphs: ["Private-sector applicants often under-level or over-level themselves because they don't translate scope into federal terms. Focus on independence, policy impact, budget authority, and stakeholder level rather than private job titles."] }
    ],
    faqs: [
      { q: 'Can education substitute for specialized experience?', a: 'At lower grades (GS-5 through GS-9, and GS-11 for PhD), yes. Above GS-11, specialized experience is almost always required.' },
      { q: 'Do I need to be a current federal employee to apply?', a: "No, look for announcements open to 'The Public' (U.S. Citizens) rather than 'Internal to an Agency'." },
      { q: 'How many hours per week count as full-time?', a: 'OPM counts 40 hours per week (or 35+ in some cases) as full-time; part-time work is prorated.' },
      { q: 'Where can I check my GS readiness?', a: "Use AuditMyCV's Federal Resume Checker to verify all mandatory OPM fields." }
    ],
  },
  {
    slug: "ats-resume-headers-footers-and-tables",
    title: "Why Resume Headers, Footers, and Tables Break ATS Parsers",
    description:
      "Discover why placing your name, email, or skills inside Word headers, footers, or tables causes ATS parsers to drop your contact info.",
    updatedAt: "2026-12-13",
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
    sections: [
      { heading: 'Why Headers, Footers, and Tables Break Parsers', paragraphs: ['In Word (.docx) files, headers and footers live in separate XML files (`word/header1.xml`, `word/footer1.xml`) outside `word/document.xml`. Many ATS parsers only read `document.xml`, meaning anything in the header or footer—including your phone number and email—is silently dropped.'] },
      { heading: 'Safe Alternatives to Layout Tables', paragraphs: ['Instead of using a 2-column invisible table to align dates on the right, use standard right-aligned tab stops in Word or Google Docs. Visually it looks identical, but in the underlying XML it remains a clean, linear paragraph.'] }
    ],
    faqs: [
      { q: 'Can I put page numbers in the footer?', a: "Yes, page numbers in the footer are fine because losing a page number doesn't hurt your application—just never put contact info there." },
      { q: 'Are tables ever safe on a resume?', a: 'Avoid tables for layout, skills, or work history. Plain paragraphs with tab stops are 100% ATS-safe.' },
      { q: 'What about text boxes?', a: 'Text boxes (`w:txbxContent`) are frequently skipped by ATS parsers. Never place contact info or summaries inside a text box.' },
      { q: 'How do I detect hidden tables or text boxes in my DOCX?', a: "Drop your DOCX into AuditMyCV's local scanner—it inspects `word/document.xml` directly in your browser." }
    ],
  },
];
