export interface FormattingIssue {
  code: string;
  severity: "high" | "medium" | "low";
  message: string;
  count: number;
}

export interface AtsFormattingResult {
  score: number;
  issues: FormattingIssue[];
  detectedSections: string[];
  summary: string;
}

const STANDARD_SECTIONS = ["experience", "education", "skills"];

export function scanAtsFormatting(resumeText: string): AtsFormattingResult {
  const text = resumeText.trim();
  if (!text) {
    return {
      score: 0,
      issues: [{ code: "EMPTY", severity: "high", message: "Paste resume text to scan.", count: 1 }],
      detectedSections: [],
      summary: "No resume text provided.",
    };
  }

  const lines = text.split(/\r?\n/);
  const issues: FormattingIssue[] = [];

  // 1. Multi-column / tab-separated layout
  const multiColLines = lines.filter((l) => /\t|\s{4,}\S/.test(l.trim())).length;
  if (multiColLines > 0) {
    issues.push({
      code: "MULTI_COLUMN",
      severity: "high",
      message: "Detected tab or wide-space multi-column alignment (Workday/Greenhouse may scramble reading order).",
      count: multiColLines,
    });
  }

  // 2. Table borders / pipes
  const tableLines = lines.filter((l) => /\|.*\||^\s*\+[-+]+\+\s*$/.test(l)).length;
  if (tableLines > 0) {
    issues.push({
      code: "TABLES",
      severity: "high",
      message: "Detected pipe/ASCII table structures; flatten tables into single-column bullet lines.",
      count: tableLines,
    });
  }

  // 3. Header / Footer artifacts
  const headerFooterMatches = text.match(/\b(page\s+\d+\s+of\s+\d+|confidential|resume\s+of\s+.+\s+-\s+page)\b/gi) ?? [];
  if (headerFooterMatches.length > 0) {
    issues.push({
      code: "HEADER_FOOTER",
      severity: "medium",
      message: "Detected page header/footer artifacts; keep contact info in the main document body.",
      count: headerFooterMatches.length,
    });
  }

  // 4. Non-ASCII / decorative symbols / emojis / PDF ligatures
  const ligatureMatches = text.match(/[\uFB00-\uFB06]/g) ?? [];
  if (ligatureMatches.length > 0) {
    issues.push({
      code: "PDF_LIGATURES",
      severity: "medium",
      message: "Detected PDF ligature characters (ﬁ, ﬂ, ﬀ) that break keyword indexing in older parsers.",
      count: ligatureMatches.length,
    });
  }

  const nonAsciiMatches = text.match(/[^\x00-\x7F\u2013\u2014\u2018\u2019\u201C\u201D\u2022\uFB00-\uFB06]/g) ?? [];
  if (nonAsciiMatches.length > 0) {
    issues.push({
      code: "SPECIAL_CHARS",
      severity: "medium",
      message: "Detected non-standard Unicode symbols or icons that can render as garbled characters in legacy ATS.",
      count: nonAsciiMatches.length,
    });
  }

  // 5. Season-based dates (e.g., "Summer 2024") that fail tenure calculation
  const seasonDates = text.match(/\b(spring|summer|fall|autumn|winter)\s+\d{4}\b/gi) ?? [];
  if (seasonDates.length > 0) {
    issues.push({
      code: "SEASON_DATES",
      severity: "medium",
      message: "Detected season-based dates (e.g., 'Summer 2024'); use MM/YYYY so Workday/Taleo can compute tenure.",
      count: seasonDates.length,
    });
  }

  // 5. Standard section headings
  const lower = text.toLowerCase();
  const detectedSections = STANDARD_SECTIONS.filter((sec) =>
    new RegExp(`(^|\\n)\\s*${sec}\\b`, "i").test(lower)
  );
  if (detectedSections.length < STANDARD_SECTIONS.length) {
    const missing = STANDARD_SECTIONS.filter((s) => !detectedSections.includes(s));
    issues.push({
      code: "MISSING_SECTIONS",
      severity: "low",
      message: `Missing standard ATS headings: ${missing.join(", ")}.`,
      count: missing.length,
    });
  }

  let penalty = 0;
  for (const issue of issues) {
    if (issue.severity === "high") penalty += Math.min(30, 15 + issue.count * 2);
    else if (issue.severity === "medium") penalty += Math.min(20, 8 + issue.count);
    else penalty += 5 * issue.count;
  }

  const score = Math.max(0, Math.min(100, 100 - penalty));
  const summary =
    issues.length === 0
      ? "Clean single-column ATS structure detected."
      : `Found ${issues.length} formatting risk(s). Score: ${score}/100.`;

  return { score, issues, detectedSections, summary };
}
