export interface JdMatchResult {
  matchRate: number;
  totalKeywords: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
}

const STOP_WORDS = new Set([
  "about", "above", "across", "after", "against", "all", "almost", "alone", "along", "already", "also",
  "although", "always", "among", "and", "another", "any", "are", "around", "because", "been", "before",
  "being", "below", "between", "both", "but", "can", "could", "each", "either", "enough", "even", "every",
  "for", "from", "further", "have", "having", "here", "however", "into", "just", "more", "most", "much",
  "must", "need", "neither", "never", "not", "now", "only", "other", "our", "out", "over", "own", "same",
  "should", "since", "some", "such", "than", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "under", "until", "very", "want", "was", "were", "what", "when",
  "where", "which", "while", "who", "will", "with", "within", "without", "would", "you", "your", "role",
  "team", "work", "working", "experience", "years", "ability", "skills", "strong", "including", "using",
  "required", "preferred", "responsibilities", "qualifications", "company", "position", "job", "candidate",
]);

function extractKeywords(jdText: string): string[] {
  const tokens = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#./\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.\-/]+|[.\-/]+$/g, ""))
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 35)
    .map(([word]) => word);
}

export function matchJdKeywords(resumeText: string, jdText: string): JdMatchResult {
  const jdClean = jdText.trim();
  const resumeClean = resumeText.trim().toLowerCase();

  if (!jdClean || !resumeClean) {
    return {
      matchRate: 0,
      totalKeywords: 0,
      matchedKeywords: [],
      missingKeywords: [],
      summary: "Paste both your resume and the job description to compute keyword match.",
    };
  }

  const keywords = extractKeywords(jdClean);
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of keywords) {
    if (resumeClean.includes(kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const totalKeywords = keywords.length;
  const matchRate = totalKeywords === 0 ? 0 : Math.round((matchedKeywords.length / totalKeywords) * 100);

  return {
    matchRate,
    totalKeywords,
    matchedKeywords,
    missingKeywords,
    summary: `Matched ${matchedKeywords.length} of ${totalKeywords} extracted JD keywords (${matchRate}%).`,
  };
}
