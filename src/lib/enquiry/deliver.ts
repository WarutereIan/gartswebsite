import type { Enquiry } from "./schema";
import { ENQUIRY_INTENTS } from "@/lib/site";

/**
 * Delivers an enquiry. Configure at least one channel in the environment:
 *   ENQUIRY_WEBHOOK_URL   POST JSON to a webhook (Zapier, Make, Slack workflow, CRM, Supabase function...)
 *   RESEND_API_KEY + ENQUIRY_TO (+ ENQUIRY_FROM)   send an email through Resend
 * Returns false when nothing is configured or every channel failed, so the
 * page never shows a false success.
 */
export async function deliverEnquiry(e: Enquiry): Promise<{ ok: boolean; configured: boolean }> {
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO;
  const from = process.env.ENQUIRY_FROM || "GARTS website <website@gartsafrica.com>";
  const configured = Boolean(webhook || (resendKey && to));
  if (!configured) return { ok: false, configured };

  const intentLabel = ENQUIRY_INTENTS.find((i) => i.value === e.intent)?.label ?? e.intent;
  const payload = { ...e, intentLabel, receivedAt: new Date().toISOString(), source: "gartsafrica.com" };
  const results: boolean[] = [];

  if (webhook) {
    try {
      const r = await fetch(webhook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000) });
      results.push(r.ok);
    } catch {
      results.push(false);
    }
  }

  if (resendKey && to) {
    const meta: [string, string][] = [
      ["Route", intentLabel],
      ["Topic", e.topic],
      ["Solution", e.solution],
      ["Name", e.name],
      ["Organisation", e.organisation],
      ["Email", e.email],
      ["Phone", e.phone],
      ["Country", e.country],
    ];
    const lines = [...meta.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", e.message];
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), reply_to: e.email, subject: `[Website] ${intentLabel}: ${e.name}${e.organisation ? `, ${e.organisation}` : ""}`, text: lines.join("\n") }),
        signal: AbortSignal.timeout(8000),
      });
      results.push(r.ok);
    } catch {
      results.push(false);
    }
  }

  return { ok: results.some(Boolean), configured };
}
