export interface MatrixCalcSnapshot {
  site: string;
  tool: string;
  headline: string;
  statute: string;
  amount: string;
  rows: [string, string][];
  letterParagraph: string;
  updatedAt: number;
}

const SNAPSHOT_KEY = "matrix_calc_snapshot";

export function saveMatrixSnapshot(snapshot: Omit<MatrixCalcSnapshot, "updatedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: MatrixCalcSnapshot = {
      ...snapshot,
      updatedAt: Date.now(),
    };
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent("matrix:snapshot", { detail: payload }));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadMatrixSnapshot(expectedSite?: string): MatrixCalcSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MatrixCalcSnapshot;
    if (!parsed || typeof parsed.headline !== "string") return null;
    if (expectedSite && parsed.site && parsed.site.toLowerCase() !== expectedSite.toLowerCase()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

export type PaperSize = "letter" | "a4";

export function downloadPersonalizedDoc(
  snapshot: MatrixCalcSnapshot,
  filePrefix = "Personalized-Case-Dossier",
  paperSize: PaperSize = "letter"
): void {
  const dateStr = new Date().toISOString().slice(0, 10);
  const pageRule =
    paperSize === "a4"
      ? "@page Section1 { size: 210mm 297mm; margin: 18mm; } div.Section1 { page: Section1; }"
      : "@page Section1 { size: 8.5in 11.0in; margin: 0.75in; } div.Section1 { page: Section1; }";
  const rowsHtml = (snapshot.rows || [])
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;width:42%;">${escapeHtml(label)}</td><td style="padding:8px 10px;border:1px solid #cbd5e1;font-family:Consolas,monospace;">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(snapshot.headline)}</title>
<style>
  ${pageRule}
  body { font-family: Calibri, Arial, sans-serif; color: #0f172a; line-height: 1.5; margin: 36px; }
  h1 { font-size: 18pt; color: #0f172a; margin-bottom: 4px; }
  .meta { font-size: 10pt; color: #475569; margin-bottom: 18px; }
  .banner { background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 14px; margin-bottom: 18px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
  .letter-box { border: 1px solid #94a3b8; padding: 16px; background: #ffffff; }
  .sig { margin-top: 24px; font-size: 10.5pt; color: #334155; }
</style>
</head>
<body>
<div class="Section1">
  <h1>${escapeHtml(snapshot.headline)}</h1>
  <div class="meta">Generated: ${escapeHtml(dateStr)} | Source: ${escapeHtml(snapshot.site)} (${escapeHtml(snapshot.tool)}) | Governing Rule: ${escapeHtml(snapshot.statute)}</div>
  <div class="banner"><strong>Calculated Target / Variance:</strong> ${escapeHtml(snapshot.amount)}</div>
  <table>${rowsHtml}</table>
  <h3>Pre-Filled Written Notice / Demand Draft</h3>
  <div class="letter-box">
    <p>Date: ${escapeHtml(dateStr)}</p>
    <p>To: Lender Closing &amp; TRID Compliance Officer</p>
    <p>Re: Formal Written Cure &amp; Tolerance Audit Request (${escapeHtml(snapshot.statute)})</p>
    <p>${escapeHtml(snapshot.letterParagraph)}</p>
    <p>Please issue a corrected Closing Disclosure / Loan Estimate cure credit within 5 business days confirming all zero-tolerance and 10% cumulative tolerance adjustments above.</p>
    <div class="sig">
      Sincerely,<br /><br />
      ____________________________________<br />
      [Your Full Legal Name] | [Phone / Email] | [Loan File #]
    </div>
  </div>
</div>
</body>
</html>`;

  const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
  triggerBlobDownload(blob, `${filePrefix}-${dateStr}.doc`);
}

export function downloadPersonalizedCsv(snapshot: MatrixCalcSnapshot, filePrefix = "Personalized-Audit-Ledger"): void {
  const dateStr = new Date().toISOString().slice(0, 10);
  const escapeCsv = (val: string) => `"${String(val || "").replace(/"/g, '""')}"`;
  const lines: string[] = [
    ["Field", "Calculated Value"].map(escapeCsv).join(","),
    ["Site", snapshot.site].map(escapeCsv).join(","),
    ["Tool", snapshot.tool].map(escapeCsv).join(","),
    ["Headline", snapshot.headline].map(escapeCsv).join(","),
    ["Governing Statute / Rule", snapshot.statute].map(escapeCsv).join(","),
    ["Target / Excess Amount", snapshot.amount].map(escapeCsv).join(","),
    ...(snapshot.rows || []).map(([k, v]) => [k, v].map(escapeCsv).join(",")),
    ["Draft Notice Text", snapshot.letterParagraph].map(escapeCsv).join(","),
  ];

  const blob = new Blob(["\ufeff", lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  triggerBlobDownload(blob, `${filePrefix}-${dateStr}.csv`);
}
