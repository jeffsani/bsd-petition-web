export const CONSENT_TEXT_VERSION = "v1-2026-12";

const ALLOWED_RELATIONSHIPS = new Set([
  "Parent/Guardian",
  "Educator",
  "Student",
  "Community Member",
]);

export interface SignatureRecord {
  name: string;
  signature: string; // "/s/ Name"
  email: string;
  relationship: string;
  schools: string;
  zip: string;
  comment: string;
  signedAt: string; // ISO timestamp
  ip: string;
  userAgent: string;
  consentPetition: true;
  consentEsign: true;
  consentTextVersion: string;
}

export interface SignInput {
  name?: unknown;
  email?: unknown;
  relationship?: unknown;
  schools?: unknown;
  zip?: unknown;
  comment?: unknown;
  consent_petition?: unknown;
  consent_esign?: unknown;
  website?: unknown; // honeypot
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignInput(body: SignInput): { error?: string; record?: Omit<SignatureRecord, "signedAt" | "ip" | "userAgent"> } {
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const relationship = str(body.relationship);
  const schools = str(body.schools).slice(0, 200);
  const zip = str(body.zip).slice(0, 10);
  const comment = str(body.comment).slice(0, 1000);

  if (name.length < 2 || name.length > 120) return { error: "Please enter your full legal name." };
  if (!EMAIL_RE.test(email) || email.length > 200) return { error: "Please enter a valid email address." };
  if (!ALLOWED_RELATIONSHIPS.has(relationship)) return { error: "Please select your relationship to the district." };
  if (body.consent_petition !== "on" && body.consent_petition !== true)
    return { error: "You must affirm your support for the petition to sign." };
  if (body.consent_esign !== "on" && body.consent_esign !== true)
    return { error: "You must consent to sign electronically." };

  return {
    record: {
      name,
      signature: `/s/ ${name}`,
      email,
      relationship,
      schools,
      zip,
      comment,
      consentPetition: true,
      consentEsign: true,
      consentTextVersion: CONSENT_TEXT_VERSION,
    },
  };
}

export async function emailKey(email: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email.toLowerCase()));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `sig:${hex}`;
}

export interface TestimonialRecord {
  id: string;
  name: string; // author's real name (never published when anonymous)
  anonymous: boolean;
  relationship: string;
  text: string;
  email: string; // optional contact
  status: "pending" | "approved" | "rejected";
  submittedAt: string; // ISO timestamp
  moderatedAt?: string;
  ip: string;
  userAgent: string;
}

export interface TestimonialInput {
  tname?: unknown;
  tanonymous?: unknown;
  trelationship?: unknown;
  ttext?: unknown;
  temail?: unknown;
  consent_publish?: unknown;
  website?: unknown; // honeypot
}

export function validateTestimonialInput(body: TestimonialInput): { error?: string; record?: Omit<TestimonialRecord, "id" | "status" | "submittedAt" | "ip" | "userAgent"> } {
  const name = str(body.tname);
  const relationship = str(body.trelationship);
  const text = str(body.ttext);
  const email = str(body.temail).toLowerCase();
  const anonymous = body.tanonymous === "on" || body.tanonymous === true;

  if (name.length < 2 || name.length > 120) return { error: "Please enter your name (it will not be shown if you choose anonymous)." };
  if (relationship && !ALLOWED_RELATIONSHIPS.has(relationship)) return { error: "Please select a valid relationship to the district." };
  if (text.length < 20 || text.length > 2000) return { error: "Please write a testimonial between 20 and 2,000 characters." };
  if (email && (!EMAIL_RE.test(email) || email.length > 200)) return { error: "Please enter a valid email address, or leave it blank." };
  if (body.consent_publish !== "on" && body.consent_publish !== true)
    return { error: "You must consent to having your testimonial reviewed and published." };

  return { record: { name, anonymous, relationship, text, email } };
}

export function testimonialDisplayName(t: Pick<TestimonialRecord, "name" | "anonymous">): string {
  return t.anonymous ? "Anonymous" : t.name;
}

export function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(records: SignatureRecord[]): string {
  const header = "Name,Signature,Email,Relationship,Schools,ZIP,Comment,Signed At (UTC),IP,User Agent,Consent Version";
  const rows = records.map((r) =>
    [r.name, r.signature, r.email, r.relationship, r.schools, r.zip, r.comment, r.signedAt, r.ip, r.userAgent, r.consentTextVersion]
      .map(csvEscape)
      .join(",")
  );
  return [header, ...rows].join("\n");
}
