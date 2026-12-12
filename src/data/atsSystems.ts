import type { AtsSystemId } from '@/lib/auditEngine';

export interface AtsSystemData {
  slug: string;
  id: AtsSystemId;
  name: string;
  title: string;
  description: string;
  quirks: string[];
  checklist: string[];
}

export const ATS_SYSTEMS: AtsSystemData[] = [
  {
    slug: 'workday-resume-checker',
    id: 'workday',
    name: 'Workday',
    title: 'Workday Resume Checker & Parser Test (2027) | AuditMyCV',
    description: 'Test your PDF or DOCX resume against Workday 2027 parsing quirks—tables, multi-column layouts, and date formats.',
    quirks: [
      'Workday splits multi-column PDFs horizontally across columns, scrambling job titles and dates.',
      'Header/footer contact details are frequently dropped during Workday auto-fill.',
      'Non-standard date formats (e.g., "Summer 2024") fail Workday tenure calculation.',
    ],
    checklist: ['Single-column layout', 'MM/YYYY date format', 'Contact info in document body', 'Standard section headers'],
  },
  {
    slug: 'greenhouse-resume-checker',
    id: 'greenhouse',
    name: 'Greenhouse',
    title: 'Greenhouse Resume Checker & Keyword Audit (2027) | AuditMyCV',
    description: 'Audit your resume for Greenhouse ATS readability, exact keyword matching, and clean plain-text extraction.',
    quirks: [
      'Greenhouse renders a plain-text preview alongside your PDF; text boxes and icons disappear in plain-text view.',
      'Exact-match skill keywords in Experience bullets rank higher than isolated keyword stuffing.',
    ],
    checklist: ['Clean plain-text extraction', 'No Word text boxes', 'Exact-match JD skills in bullets'],
  },
  {
    slug: 'icims-resume-checker',
    id: 'icims',
    name: 'iCIMS',
    title: 'iCIMS Resume Checker & Formatting Audit (2027) | AuditMyCV',
    description: 'Verify your resume passes iCIMS 2027 parser rules without table or special-character corruption.',
    quirks: [
      'iCIMS struggles with nested Word tables (<w:tbl>) and custom Unicode bullet symbols.',
      'Acronyms without spelled-out equivalents can miss iCIMS boolean searches.',
    ],
    checklist: ['Zero layout tables', 'Standard ASCII bullets', 'Both acronym and full term included'],
  },
  {
    slug: 'lever-resume-checker',
    id: 'lever',
    name: 'Lever',
    title: 'Lever Resume Checker & Parser Audit (2027) | AuditMyCV',
    description: 'Check your resume against Lever ATS 2027 parsing and keyword indexing rules locally in your browser.',
    quirks: [
      'Lever indexes full-text resume content for recruiter boolean search; image-based PDFs return zero matches.',
      'Consistent company-title-date line ordering improves Lever profile auto-population.',
    ],
    checklist: ['Selectable text PDF or DOCX', 'Consistent Company | Title | Date lines', 'Quantified impact metrics'],
  },
  {
    slug: 'taleo-resume-checker',
    id: 'taleo',
    name: 'Oracle Taleo',
    title: 'Taleo Resume Checker & Legacy Parser Test (2027) | AuditMyCV',
    description: 'Ensure your resume survives Oracle Taleo’s strict legacy parser without scrambled columns or lost contact info.',
    quirks: [
      'Taleo is one of the strictest legacy parsers: tables, text boxes, and 2-column layouts routinely fail.',
      'Special characters (curly quotes, em-dashes, icons) can corrupt Taleo plain-text fields.',
    ],
    checklist: ['Strict single-column DOCX/PDF', 'No tables or text boxes', 'ASCII-safe punctuation'],
  },
  {
    slug: 'usajobs-resume-checker',
    id: 'usajobs',
    name: 'USAJOBS / OPM',
    title: 'USAJOBS Federal Resume Checker (2027 OPM Rules) | AuditMyCV',
    description: 'Audit your federal resume for mandatory USAJOBS / OPM fields: hours per week, GS grade/series, and specialized experience.',
    quirks: [
      'Missing "Hours per week" (e.g., 40 hours/week) can disqualify federal experience credit.',
      'Unlike private resumes, USAJOBS resumes require detailed, multi-page specialized experience alignment.',
    ],
    checklist: ['Hours per week on every job', 'GS Grade & Series listed', 'MM/DD/YYYY or MM/YYYY dates', 'Citizenship & Veterans Preference'],
  },
];
