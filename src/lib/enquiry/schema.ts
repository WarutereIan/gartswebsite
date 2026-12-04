import { ENQUIRY_INTENTS, type EnquiryIntent } from "@/lib/site";

export interface Enquiry {
  intent: EnquiryIntent;
  name: string;
  organisation: string;
  email: string;
  phone: string;
  country: string;
  message: string;
  topic: string;
  solution: string;
  consent: boolean;
}

export type FieldErrors = Partial<Record<keyof Enquiry, string>>;

const INTENTS = new Set(ENQUIRY_INTENTS.map((i) => i.value));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function parseEnquiry(input: Record<string, unknown>): { data: Enquiry; errors: FieldErrors } {
  const intent = str(input.intent, 20) as EnquiryIntent;
  const data: Enquiry = {
    intent: INTENTS.has(intent) ? intent : "general",
    name: str(input.name, 120),
    organisation: str(input.organisation, 160),
    email: str(input.email, 200),
    phone: str(input.phone, 40),
    country: str(input.country, 80),
    message: str(input.message, 5000),
    topic: str(input.topic, 120),
    solution: str(input.solution, 80),
    consent: input.consent === true || input.consent === "on" || input.consent === "true",
  };
  const errors: FieldErrors = {};
  if (data.name.length < 2) errors.name = "Please tell us your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.message.length < 10) errors.message = "Please tell us a little more (at least 10 characters).";
  if (!data.consent) errors.consent = "Please confirm we may use these details to reply to you.";
  return { data, errors };
}
