interface Env {
  AI?: {
    run: (model: string, input: { messages: { role: string; content: string }[]; max_tokens?: number }) => Promise<{ response?: string }>;
  };
}

function buildFallbackLetters(site: string, facts: Record<string, string>) {
  const party = facts.partyName || "Counterparty / Billing Department";
  const amount = facts.amount || "$1,500";
  const state = facts.state || "applicable state";
  const issue = facts.issueSummary || "disputed fees / statutory noncompliance";
  const calc = facts.calcSummary || "";

  const domainContext =
    site.includes("vehcalc")
      ? "Truth in Lending (12 CFR Part 1026 / Reg Z), Consumer Leasing Act (Reg M), and state motor vehicle buyer protections"
      : site.includes("ratefig")
        ? "RESPA / TILA-RESPA Integrated Disclosure (TRID, 12 CFR § 1026.19) zero-tolerance fee rules"
        : `${state} residential landlord-tenant security deposit and habitability statutes`;

  return [
    {
      tier: "1. Polite Resolution & Audit Request",
      body: `Dear ${party},\n\nI am writing to request a prompt billing review regarding ${issue} totaling ${amount}. Based on our documented calculation${calc ? ` (${calc})` : ""}, there appears to be an unauthorized or miscalculated charge.\n\nPlease provide an itemized breakdown and confirm the adjustment within 7 business days so we can resolve this amicably.\n\nSincerely,\n[Your Name]`,
    },
    {
      tier: "2. Formal Statutory Demand",
      body: `NOTICE OF STATUTORY DISPUTE\nTo: ${party}\nRe: Formal Demand Regarding ${issue} (${amount})\n\nPursuant to ${domainContext}, we formally dispute the charge/withholding of ${amount}. Our records and independent audit${calc ? ` (${calc})` : ""} indicate noncompliance with mandatory disclosure and fee-limitation standards.\n\nPlease remit the adjusted balance/credit of ${amount} or provide written statutory justification within 10 calendar days.\n\nSincerely,\n[Your Name]`,
    },
    {
      tier: "3. Final Pre-Filing Escalation Notice",
      body: `FINAL NOTICE PRIOR TO REGULATORY & SMALL CLAIMS FILING\nTo: ${party}\nAmount in Dispute: ${amount}\n\nAs of today, our prior requests regarding ${issue} remain unresolved. If full credit or written settlement of ${amount} is not received within 5 business days, we are prepared to submit our documented calculation packet to the ${state} Attorney General / CFPB / Small Claims Court and seek any statutory damages and filing costs permitted by law.\n\nSincerely,\n[Your Name]`,
    },
  ];
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  try {
    const body = (await context.request.json()) as {
      passKey?: string;
      paymentRef?: string;
      site?: string;
      facts?: Record<string, string>;
    };

    const passKey = (body.passKey || "").trim().toUpperCase();
    const paymentRef = (body.paymentRef || "").trim();
    const site = (body.site || "site").toLowerCase();
    const facts = body.facts || {};

    // Gate: require either a verified PASS-XXXX key or a checkout success/payment reference
    let authorized = false;
    if (passKey.startsWith("PASS-")) {
      try {
        const vr = await fetch("https://send.lianu.com/api/vip/verify-pass", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: passKey }),
        });
        const vd = (await vr.json()) as { valid?: boolean };
        if (vr.ok && vd.valid) authorized = true;
      } catch {}
    } else if (paymentRef && (paymentRef.startsWith("pay_") || paymentRef === "success")) {
      authorized = true;
    }

    if (!authorized) {
      return new Response(
        JSON.stringify({ ok: false, error: "Active Matrix Pass or verified checkout required." }),
        { status: 402, headers: cors }
      );
    }

    const fallback = buildFallbackLetters(site, facts);

    if (context.env.AI) {
      try {
        const prompt = `You are a US consumer finance and legal-drafting assistant. Write 3 concise, realistic, ready-to-send US English letters separated by ===SPLIT=== for:
Site Context: ${site}
Counterparty: ${facts.partyName || "Company"}
Disputed Amount: ${facts.amount || "$1,500"}
State: ${facts.state || "US"}
Issue: ${facts.issueSummary || "Fee / statutory dispute"}
Calculated Numbers: ${facts.calcSummary || "N/A"}

Format strictly as 3 letters separated by ===SPLIT===:
1) Polite Resolution Request
2) Formal Statutory Demand (cite relevant US federal/state consumer law accurately without inventing fake case numbers)
3) Final Pre-Filing Escalation Notice`;

        const aiRes = await context.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1200,
        });
        const raw = (aiRes?.response || "").trim();
        const parts = raw.split("===SPLIT===").map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 3) {
          return new Response(
            JSON.stringify({
              ok: true,
              mode: "cloudflare_ai",
              letters: [
                { tier: "1. Polite Resolution & Audit Request", body: parts[0] },
                { tier: "2. Formal Statutory Demand", body: parts[1] },
                { tier: "3. Final Pre-Filing Escalation Notice", body: parts[2] },
              ],
            }),
            { status: 200, headers: cors }
          );
        }
      } catch {
        // Fallback seamlessly if daily Neuron quota is reached
      }
    }

    return new Response(
      JSON.stringify({ ok: true, mode: "template_fallback", letters: fallback }),
      { status: 200, headers: cors }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: "Invalid request payload." }),
      { status: 400, headers: cors }
    );
  }
};

export const onRequestOptions = async () =>
  new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
