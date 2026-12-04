import { NextResponse, type NextRequest } from "next/server";
import { parseEnquiry } from "@/lib/enquiry/schema";
import { deliverEnquiry } from "@/lib/enquiry/deliver";

export const runtime = "nodejs";

/**
 * Accepts JSON (enhanced form) or form-encoded POSTs (no-JS fallback).
 * JSON callers get JSON; form posts are redirected back to /contact with a
 * status, using 303 so the browser follows with GET and never re-submits.
 */
export async function POST(req: NextRequest) {
  const isJson = (req.headers.get("content-type") || "").includes("application/json");
  let raw: Record<string, unknown> = {};
  try {
    raw = isJson ? await req.json() : Object.fromEntries((await req.formData()).entries());
  } catch {
    return respond(isJson, req, 400, { ok: false, error: "invalid_body" }, "error");
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return respond(isJson, req, 200, { ok: true }, "sent");
  }

  const { data, errors } = parseEnquiry(raw);
  if (Object.keys(errors).length) {
    return respond(isJson, req, 422, { ok: false, error: "validation", errors }, "invalid", data.intent);
  }

  const { ok, configured } = await deliverEnquiry(data);
  if (!configured) return respond(isJson, req, 503, { ok: false, error: "not_configured" }, "unavailable", data.intent);
  if (!ok) return respond(isJson, req, 502, { ok: false, error: "delivery_failed" }, "error", data.intent);
  return respond(isJson, req, 200, { ok: true }, "sent", data.intent);
}

function respond(isJson: boolean, req: NextRequest, status: number, body: Record<string, unknown>, state: string, intent?: string) {
  if (isJson) return NextResponse.json(body, { status });
  const url = new URL("/contact", req.url);
  url.searchParams.set("status", state);
  if (intent) url.searchParams.set("intent", intent);
  return NextResponse.redirect(url, 303);
}
