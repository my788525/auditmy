export interface FederalCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface FederalResumeResult {
  score: number;
  wordCount: number;
  checks: FederalCheckItem[];
  summary: string;
}

export function checkFederalResume(resumeText: string): FederalResumeResult {
  const text = resumeText.trim();
  if (!text) {
    return {
      score: 0,
      wordCount: 0,
      checks: [],
      summary: "Paste your USAJOBS federal resume text to audit required elements.",
    };
  }

  const wordCount = text.split(/\s+/).length;
  const hasHours = /\b\d{1,2}\s*(hours?\s*\/\s*week|hrs?\s*\/\s*wk|hours\s+per\s+week)\b/i.test(text);
  const hasSalaryOrGrade = /(\$\s?\d{2,3},?\d{3}|\bGS-\d{1,2}\b|\bsalary\b)/i.test(text);
  const hasSupervisor = /\b(supervisor|may\s+contact|reference)\b/i.test(text);
  const hasFullDates = /\b(0?[1-9]|1[0-2])\/\d{4}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b/i.test(text);
  const hasFederalDepth = wordCount >= 600;
  const hasPiiRedFlag = /\b(\d{3}-\d{2}-\d{4}|ssn|social\s+security\s+number|date\s+of\s+birth|dob)\b/i.test(text);

  const checks: FederalCheckItem[] = [
    {
      id: "hours_per_week",
      label: "Hours Per Week Listed",
      passed: hasHours,
      detail: hasHours
        ? "Found hours/week notation."
        : "Missing hours per week (e.g., '40 hours/week'), required by USAJOBS.",
    },
    {
      id: "salary_grade",
      label: "Salary or GS-Grade History",
      passed: hasSalaryOrGrade,
      detail: hasSalaryOrGrade
        ? "Found salary or GS-grade reference."
        : "Missing salary or GS-grade level (e.g., 'GS-12' or '$85,000/yr').",
    },
    {
      id: "supervisor",
      label: "Supervisor / Contact Indicator",
      passed: hasSupervisor,
      detail: hasSupervisor
        ? "Found supervisor or reference indicator."
        : "Add supervisor name/phone or 'May contact: Yes/No' for each federal/private role.",
    },
    {
      id: "month_year_dates",
      label: "Month/Year Date Format",
      passed: hasFullDates,
      detail: hasFullDates
        ? "Found Month/Year employment dates."
        : "Use MM/YYYY or Month YYYY start and end dates for OPM creditability.",
    },
    {
      id: "federal_depth",
      label: "Federal Detail Depth (600+ words)",
      passed: hasFederalDepth,
      detail: hasFederalDepth
        ? `Word count is ${wordCount} words (verify announcement page cap under OPM 2-page vs. 5-page rules).`
        : `Only ${wordCount} words detected. Unless capped at 2 pages by the JOA, federal resumes typically require detailed duties and accomplishments.`,
    },
    {
      id: "no_pii_or_ssn",
      label: "No SSN / DOB / Prohibited PII",
      passed: !hasPiiRedFlag,
      detail: !hasPiiRedFlag
        ? "No SSN or date-of-birth PII detected."
        : "Remove SSN, Date of Birth, or photos—USAJOBS explicitly prohibits PII on federal resumes.",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    score,
    wordCount,
    checks,
    summary: `Passed ${passedCount} of ${checks.length} USAJOBS federal resume checks (${score}%).`,
  };
}
