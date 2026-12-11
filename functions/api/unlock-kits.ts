export interface Env {
  LEAD_WEBHOOK_URL?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json().catch(() => null)) as {
      email?: string;
      source?: string;
    } | null;

    const email = (body?.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return new Response(
        JSON.stringify({ ok: false, error: "Please enter a valid email address." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (context.env.LEAD_WEBHOOK_URL) {
      await fetch(context.env.LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: body?.source || "auditmy.cv/resources",
          site: "auditmy.cv",
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {});
    }

    return new Response(
      JSON.stringify({ ok: true, unlocked: true, email }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: "Unable to process request." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
