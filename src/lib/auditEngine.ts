import type { ParsedFileMeta } from './fileParser';

export type AtsSystemId =
  | 'workday'
  | 'greenhouse'
  | 'icims'
  | 'lever'
  | 'taleo'
  | 'usajobs'
  | 'general';

export interface DimensionAudit {
  id: 'atsFormatting' | 'jdMatch' | 'impactVerbs' | 'careerGaps' | 'federalOpm';
  label: string;
  score: number;
  status: 'pass' | 'warn' | 'fail';
  issues: string[];
  recommendations: string[];
}

export interface BeforeAfterSuggestion {
  originalLine: string;
  issue: string;
  rewrites: string[];
}

export interface FullAuditResult {
  overallScore: number;
  dimensions: DimensionAudit[];
  plainTextPreview: string;
  beforeAfterSuggestions: BeforeAfterSuggestion[];
}

const WEAK_VERBS = ['responsible for', 'helped with', 'worked on', 'assisted with', 'duties included', 'tasked with'];
const STRONG_VERBS = ['led', 'architected', 'delivered', 'reduced', 'increased', 'spearheaded', 'automated', 'launched'];

export function runFullAudit(input: {
  rawText: string;
  fileMeta?: ParsedFileMeta;
  jobDescription?: string;
  federalMode?: boolean;
  atsPreset?: AtsSystemId;
}): FullAuditResult {
  const text = input.rawText.trim();
  const lower = text.toLowerCase();
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // 1. ATS Formatting
  let atsScore = 95;
  const atsIssues: string[] = [];
  const atsRecs: string[] = [];

  if (input.fileMeta?.hasTables) {
    atsScore -= 20;
    atsIssues.push('Detected <w:tbl> layout tables in DOCX, which scramble reading order in Workday and Taleo.');
    atsRecs.push('Replace multi-cell layout tables with standard single-column paragraphs and tab stops.');
  }
  if (input.fileMeta?.hasMultiColumn) {
    atsScore -= 18;
    atsIssues.push('Detected multi-column layout; legacy ATS parsers often merge left and right columns.');
    atsRecs.push('Convert to a clean single-column layout.');
  }
  if (input.fileMeta?.hasTextBoxes) {
    atsScore -= 18;
    atsIssues.push('Detected Word text boxes (<w:txbxContent>), which are frequently skipped by ATS parsers.');
    atsRecs.push('Move all contact details and skills out of text boxes into the main document body.');
  }
  if (input.fileMeta?.hasHeadersFooters) {
    atsScore -= 10;
    atsIssues.push('Contact info or text detected in header/footer zones, which many parsers ignore.');
    atsRecs.push('Place your name, email, and phone number in the main document body.');
  }
  if ((input.fileMeta?.nonAsciiSymbols.length || 0) > 3) {
    atsScore -= 6;
    atsIssues.push(`Found non-ASCII symbols (${input.fileMeta?.nonAsciiSymbols.slice(0, 4).join(' ')}) that may render as .`);
    atsRecs.push('Use standard ASCII bullets (- or *) and straight quotes.');
  }
  if (!/@/.test(text)) {
    atsScore -= 10;
    atsIssues.push('No email address detected in parsed plain text.');
  }

  // 2. JD Keyword Match
  let jdScore = 85;
  const jdIssues: string[] = [];
  const jdRecs: string[] = [];
  if (input.jobDescription && input.jobDescription.trim().length > 20) {
    const jdWords = Array.from(
      new Set(
        input.jobDescription
          .toLowerCase()
          .replace(/[^a-z0-9+#.\s-]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 4)
      )
    ).slice(0, 35);
    const matched = jdWords.filter((w) => lower.includes(w));
    const missing = jdWords.filter((w) => !lower.includes(w)).slice(0, 8);
    jdScore = jdWords.length ? Math.min(100, Math.round((matched.length / jdWords.length) * 100)) : 80;
    if (missing.length > 0) {
      jdIssues.push(`Missing high-signal JD terms: ${missing.join(', ')}`);
      jdRecs.push('Integrate missing exact-match skills into your Experience bullets and Skills section.');
    }
  } else {
    jdIssues.push('No Job Description provided; showing baseline keyword density.');
    jdRecs.push('Paste a target Job Description to calculate exact keyword overlap.');
  }

  // 3. Impact Verbs & Metrics
  let verbScore = 82;
  const verbIssues: string[] = [];
  const verbRecs: string[] = [];
  const weakHits = WEAK_VERBS.filter((v) => lower.includes(v));
  const metricHits = (text.match(/(\d+%|\$\d+|\d+x|\d+\+)/g) || []).length;
  if (weakHits.length > 0) {
    verbScore -= weakHits.length * 8;
    verbIssues.push(`Found passive phrasing: "${weakHits.join('", "')}".`);
    verbRecs.push(`Replace passive phrases with strong action verbs (${STRONG_VERBS.slice(0, 5).join(', ')}).`);
  }
  if (metricHits < 3) {
    verbScore -= 15;
    verbIssues.push(`Only ${metricHits} quantified metrics (%, $, multipliers) detected.`);
    verbRecs.push('Add measurable outcomes (e.g., "Reduced latency by 32%", "Managed $1.4M budget").');
  }

  // 4. Career Gaps
  let gapScore = 90;
  const gapIssues: string[] = [];
  const gapRecs: string[] = [];
  const years = Array.from(new Set((text.match(/\b(199\d|20[0-2]\d)\b/g) || []).map(Number))).sort((a, b) => a - b);
  if (years.length >= 2) {
    for (let i = 1; i < years.length; i++) {
      if (years[i] - years[i - 1] >= 2) {
        gapScore -= 12;
        gapIssues.push(`Detected ${years[i] - years[i - 1]}-year gap between ${years[i - 1]} and ${years[i]}.`);
      }
    }
  }
  if (gapIssues.length > 0) {
    gapRecs.push('Frame career breaks concisely with upskilling, consulting, or caregiving context.');
  }

  // 5. Federal OPM Compliance
  let fedScore = input.federalMode || input.atsPreset === 'usajobs' ? 75 : 88;
  const fedIssues: string[] = [];
  const fedRecs: string[] = [];
  if (input.federalMode || input.atsPreset === 'usajobs') {
    if (!/hours\s*per\s*week|hrs\/wk|40\s*hours/i.test(text)) {
      fedScore -= 20;
      fedIssues.push('Missing "Hours per week" on work history entries (mandatory for USAJOBS/OPM).');
      fedRecs.push('Add "40 hours/week" to every federal and private employment block.');
    }
    if (!/gs-\d{1,2}|grade/i.test(text)) {
      fedScore -= 12;
      fedIssues.push('No GS Grade / Series reference detected.');
      fedRecs.push('Include target or prior GS grade/series (e.g., GS-0343-12) where applicable.');
    }
  } else {
    fedIssues.push('Private-sector mode active. Enable Federal / USAJOBS Mode to audit OPM rules.');
  }

  const clamp = (n: number) => Math.max(20, Math.min(100, n));
  const statusOf = (n: number): 'pass' | 'warn' | 'fail' => (n >= 80 ? 'pass' : n >= 60 ? 'warn' : 'fail');

  const dimensions: DimensionAudit[] = [
    { id: 'atsFormatting', label: 'ATS Formatting', score: clamp(atsScore), status: statusOf(clamp(atsScore)), issues: atsIssues, recommendations: atsRecs },
    { id: 'jdMatch', label: 'JD Keyword Match', score: clamp(jdScore), status: statusOf(clamp(jdScore)), issues: jdIssues, recommendations: jdRecs },
    { id: 'impactVerbs', label: 'Impact & Metrics', score: clamp(verbScore), status: statusOf(clamp(verbScore)), issues: verbIssues, recommendations: verbRecs },
    { id: 'careerGaps', label: 'Timeline & Gaps', score: clamp(gapScore), status: statusOf(clamp(gapScore)), issues: gapIssues, recommendations: gapRecs },
    { id: 'federalOpm', label: 'Federal / OPM', score: clamp(fedScore), status: statusOf(clamp(fedScore)), issues: fedIssues, recommendations: fedRecs },
  ];

  const overallScore = Math.round(dimensions.reduce((acc, d) => acc + d.score, 0) / dimensions.length);

  const beforeAfterSuggestions: BeforeAfterSuggestion[] = lines
    .filter((l) => WEAK_VERBS.some((v) => l.toLowerCase().includes(v)))
    .slice(0, 3)
    .map((line) => {
      const cleaned = line
        .replace(/^[-•*→\s]+/, '')
        .replace(/^(responsible for|helped with|worked on|assisted with)\s+/i, '')
        .replace(/[.。]+$/, '')
        .trim();
      return {
        originalLine: line,
        issue: 'Uses passive phrasing without a quantified outcome.',
        rewrites: [
          `Spearheaded ${cleaned}, reducing turnaround time by 25%.`,
          `Delivered ${cleaned} across 4 cross-functional teams, driving $180K in annual savings.`,
        ],
      };
    });

  return {
    overallScore,
    dimensions,
    plainTextPreview: text,
    beforeAfterSuggestions,
  };
}
