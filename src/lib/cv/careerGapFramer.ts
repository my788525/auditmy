export interface GapFrameResult {
  score: number;
  hasDateRange: boolean;
  hasNeutralLabel: boolean;
  redFlags: string[];
  suggestions: string[];
  summary: string;
}

const NEUTRAL_LABELS = [
  "career break",
  "layoff",
  "restructuring",
  "reduction in force",
  "family caregiving",
  "caregiving",
  "professional development",
  "sabbatical",
  "relocation",
];

const RED_FLAG_TERMS = ["fired", "terminated", "toxic", "unfair", "lawsuit", "conflict", "hate"];
const PROTECTED_DISCLOSURE_TERMS = ["surgery", "diagnosis", "depression", "pregnancy", "divorce", "illness", "cancer"];

export function frameCareerGap(gapText: string): GapFrameResult {
  const text = gapText.trim();
  if (!text) {
    return {
      score: 0,
      hasDateRange: false,
      hasNeutralLabel: false,
      redFlags: [],
      suggestions: ["Paste your career-gap or layoff entry to check ATS continuity and framing."],
      summary: "No career-gap text provided.",
    };
  }

  const lower = text.toLowerCase();
  const hasDateRange = /\b(0?[1-9]|1[0-2])\/\d{4}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b|\b20\d{2}\s*[-–]\s*(20\d{2}|present)\b/i.test(text);
  const hasNeutralLabel = NEUTRAL_LABELS.some((label) => lower.includes(label));
  const redFlags = RED_FLAG_TERMS.filter((term) => new RegExp(`\\b${term}\\b`, "i").test(lower));
  const protectedDisclosures = PROTECTED_DISCLOSURE_TERMS.filter((term) => new RegExp(`\\b${term}\\b`, "i").test(lower));

  const suggestions: string[] = [];
  if (!hasDateRange) {
    suggestions.push("Include explicit Month/Year dates (e.g., '03/2025 – 09/2025') so ATS parsers do not flag an unexplained gap.");
  }
  if (!hasNeutralLabel) {
    suggestions.push("Use a concise, neutral label such as 'Career Break — Professional Development' or 'Role Eliminated (Company Restructuring)'.");
  }
  if (redFlags.length > 0) {
    suggestions.push(`Remove charged terms (${redFlags.join(", ")}) and replace with objective, forward-looking phrasing.`);
  }
  if (protectedDisclosures.length > 0) {
    suggestions.push(`Omit personal medical/family details (${protectedDisclosures.join(", ")}) under EEOC privacy best practices; use 'Family Caregiving' or 'Planned Sabbatical'.`);
  }
  if (suggestions.length === 0) {
    suggestions.push("Framing looks clean, neutral, and ATS-ready.");
  }

  let score = 100;
  if (!hasDateRange) score -= 35;
  if (!hasNeutralLabel) score -= 30;
  score -= redFlags.length * 25;
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    hasDateRange,
    hasNeutralLabel,
    redFlags,
    suggestions,
    summary: `Career-gap framing score: ${score}/100.`,
  };
}
