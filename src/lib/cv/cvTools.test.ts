import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { scanAtsFormatting } from "./atsFormatting.ts";
import { matchJdKeywords } from "./jdMatcher.ts";
import { checkFederalResume } from "./federalChecker.ts";
import { auditImpactVerbs } from "./impactVerbAuditor.ts";
import { frameCareerGap } from "./careerGapFramer.ts";

describe("AuditMyCV browser-local diagnostics", () => {
  it("scanAtsFormatting flags tables, tabs, and missing sections", () => {
    const dirty = "Name\t\tTitle\n| Col1 | Col2 |\nPage 1 of 2";
    const res = scanAtsFormatting(dirty);
    assert.ok(res.score < 70);
    assert.ok(res.issues.some((i) => i.code === "MULTI_COLUMN"));
    assert.ok(res.issues.some((i) => i.code === "TABLES"));
    assert.ok(res.issues.some((i) => i.code === "HEADER_FOOTER"));

    const clean = "Experience\nLed engineering.\nEducation\nBS CS\nSkills\nTypeScript, Python";
    const cleanRes = scanAtsFormatting(clean);
    assert.equal(cleanRes.score, 100);
  });

  it("matchJdKeywords computes match rate and missing terms", () => {
    const jd = "Seeking Python, Kubernetes, and Terraform engineer with AWS experience.";
    const resume = "Senior engineer skilled in Python and AWS.";
    const res = matchJdKeywords(resume, jd);
    assert.ok(res.matchedKeywords.includes("python"));
    assert.ok(res.matchedKeywords.includes("aws"));
    assert.ok(res.missingKeywords.includes("kubernetes"));
    assert.ok(res.matchRate > 0 && res.matchRate < 100);
  });

  it("checkFederalResume validates USAJOBS elements", () => {
    const shortResume = "Software Engineer at Agency. 01/2020 - 05/2024.";
    const res1 = checkFederalResume(shortResume);
    assert.ok(res1.score < 50);

    const fullFederal =
      "01/2020 - 05/2024 | 40 hours/week | GS-13 ($112,000/yr) | Supervisor: Jane Smith (May contact: Yes)\n" +
      Array(620).fill("word").join(" ");
    const res2 = checkFederalResume(fullFederal);
    assert.equal(res2.score, 100);
  });

  it("auditImpactVerbs flags weak verbs and unquantified bullets", () => {
    const text = [
      "- Responsible for managing customer tickets",
      "- Reduced API latency by 42% across 12 microservices",
    ].join("\n");
    const res = auditImpactVerbs(text);
    assert.equal(res.totalBullets, 2);
    assert.equal(res.weakVerbCount, 1);
    assert.equal(res.unquantifiedCount, 1);
    assert.equal(res.score, 50);
  });

  it("frameCareerGap detects red flags and validates neutral framing", () => {
    const bad = "Got fired from a toxic company.";
    const res1 = frameCareerGap(bad);
    assert.ok(res1.redFlags.includes("fired"));
    assert.ok(res1.score < 50);

    const good = "03/2025 - 09/2025: Career Break — Professional Development and Cloud Certification.";
    const res2 = frameCareerGap(good);
    assert.equal(res2.score, 100);
  });
});
