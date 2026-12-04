import { NextResponse, type NextRequest } from "next/server";
import { parseEnquiry, type Enquiry } from "@/lib/enquiry/schema";
import { deliverEnquiry } from "@/lib/enquiry/deliver";

export const runtime = "nodejs";

/**
 * Accepts JSON (enhanced form) or form-encoded POSTs (no-JS fallback).
 * JSON callers get JSON; form posts are redirected back to /contact with a
 * status, using 303 so the browser follows with GET and never re-submits.
 */
export async function POST(req: NextRequest) {
  const isJson = (req.headers.get("content-type") || "").includes("application/json");
  let raw: unknown;
  try {
    raw = isJson ? await req.json() : Object.fromEntries((await req.formData()).entries());
  } catch {
    return respond(isJson, req, 400, { ok: false, error: "invalid_body" }, "error");
  }
  // Valid JSON that is not an object (null, an array, a string) is not an enquiry.
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return respond(isJson, req, 400, { ok: false, error: "invalid_body" }, "error");
  }
  const input = raw as Record<string, unknown>;

  // Honeypot: real people never fill the hidden "website" field.
  if (typeof input.website === "string" && input.website.trim() !== "") {
    return respond(isJson, req, 200, { ok: true }, "sent");
  }

  const { data, errors } = parseEnquiry(input);
  if (Object.keys(errors).length) {
    return respond(isJson, req, 422, { ok: false, error: "validation", errors }, "invalid", data, Object.keys(errors));
  }

  const { ok, configured } = await deliverEnquiry(data);
  if (!configured) return respond(isJson, req, 503, { ok: false, error: "not_configured" }, "unavailable", data);
  if (!ok) return respond(isJson, req, 502, { ok: false, error: "delivery_failed" }, "error", data);
  return respond(isJson, req, 200, { ok: true }, "sent", data);
}

/**
 * JSON callers get the body. Form posts go back to /contact with the status,
 * the route and its context (?solution=, ?topic=) and, when validation failed,
 * the keys of the invalid fields so the page can mark them. Typed values are
 * never put in the URL.
 */
function respond(
  isJson: boolean,
  req: NextRequest,
  status: number,
  body: Record<string, unknown>,
  state: string,
  data?: Enquiry,
  invalid?: string[],
) {
  if (isJson) return NextResponse.json(body, { status });
  const url = new URL("/contact", req.url);
  url.searchParams.set("status", state);
  if (data?.intent) url.searchParams.set("intent", data.intent);
  if (data?.solution) url.searchParams.set("solution", data.solution);
  if (data?.topic) url.searchParams.set("topic", data.topic);
  if (invalid?.length) url.searchParams.set("invalid", invalid.join(","));
  return NextResponse.redirect(url, 303);
}
