export interface BulletAudit {
  line: string;
  hasWeakVerb: boolean;
  weakVerbMatch: string | null;
  hasMetric: boolean;
}

export interface ImpactVerbResult {
  totalBullets: number;
  weakVerbCount: number;
  unquantifiedCount: number;
  score: number;
  bullets: BulletAudit[];
  summary: string;
}

const WEAK_OPENERS = [
  "responsible for",
  "helped",
  "assisted",
  "worked on",
  "handled",
  "duties included",
  "tasked with",
  "participated in",
];

export function auditImpactVerbs(resumeText: string): ImpactVerbResult {
  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-•*]\s+/.test(l) || l.split(/\s+/).length >= 6);

  if (lines.length === 0) {
    return {
      totalBullets: 0,
      weakVerbCount: 0,
      unquantifiedCount: 0,
      score: 0,
      bullets: [],
      summary: "Paste bullet points to audit action verbs and quantification.",
    };
  }

  const bullets: BulletAudit[] = lines.map((raw) => {
    const clean = raw.replace(/^[-•*]\s+/, "");
    const lower = clean.toLowerCase();
    const weakVerbMatch = WEAK_OPENERS.find((w) => lower.startsWith(w) || lower.includes(` ${w} `)) ?? null;
    const hasMetric = /(\d+%|\$\d+|\b\d+\b)/.test(clean);
    return {
      line: clean,
      hasWeakVerb: weakVerbMatch !== null,
      weakVerbMatch,
      hasMetric,
    };
  });

  const weakVerbCount = bullets.filter((b) => b.hasWeakVerb).length;
  const unquantifiedCount = bullets.filter((b) => !b.hasMetric).length;
  const strongCount = bullets.filter((b) => !b.hasWeakVerb && b.hasMetric).length;
  const score = Math.round((strongCount / bullets.length) * 100);

  return {
    totalBullets: bullets.length,
    weakVerbCount,
    unquantifiedCount,
    score,
    bullets,
    summary: `Audited ${bullets.length} bullets: ${weakVerbCount} weak verb(s), ${unquantifiedCount} missing metrics.`,
  };
}
