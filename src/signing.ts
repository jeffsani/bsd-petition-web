import { translate, type Locale } from "./i18n";

export const CONSENT_TEXT_VERSION = "v1-2026-12";

const ALLOWED_RELATIONSHIPS = new Set([
  "Parent/Guardian",
  "Educator",
  "Student",
  "Community Member",
]);

export const BPS_SCHOOLS = [
  "Alderwood Elementary",
  "Birchwood Elementary",
  "Carl Cozier Elementary",
  "Columbia Elementary",
  "Cordata Elementary",
  "Geneva Elementary",
  "Happy Valley Elementary",
  "Lowell Elementary",
  "Northern Heights Elementary",
  "Parkview Elementary",
  "Roosevelt Elementary",
  "Silver Beach Elementary",
  "Sunnyland Elementary",
  "Wade King Elementary",
  "Fairhaven Middle",
  "Kulshan Middle",
  "Shuksan Middle",
  "Whatcom Middle",
  "Bellingham High",
  "Options High",
  "Sehome High",
  "Squalicum High",
  "Other / Not a BPS school",
];

export const GRADE_LEVELS = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

const ALLOWED_SCHOOLS = new Set(BPS_SCHOOLS);
const ALLOWED_GRADES = new Set(GRADE_LEVELS);

export interface SignatureRecord {
  name: string;
  signature: string; // "/s/ Name"
  email: string;
  relationship: string;
  schools: string;
  grades: string;
  zip: string;
  comment: string;
  signedAt: string; // ISO timestamp
  status: "pending" | "confirmed";
  confirmedAt?: string; // ISO timestamp
  ip: string;
  userAgent: string;
  consentPetition: true;
  consentEsign: true;
  consentTextVersion: string;
  consentLanguage?: Locale;
}

export interface SignInput {
  name?: unknown;
  email?: unknown;
  relationship?: unknown;
  schools?: unknown;
  grades?: unknown;
  zip?: unknown;
  comment?: unknown;
  consent_petition?: unknown;
  consent_esign?: unknown;
  website?: unknown; // honeypot
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

// Accepts a string or string[] (multi-select fields), keeps only whitelisted
// values, and joins with "; " so exported CSV cells are formatted evenly.
function strList(v: unknown, allowed: Set<string>, max = 30): string {
  const items = Array.isArray(v) ? v : [v];
  return items
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter((x) => x && allowed.has(x))
    .slice(0, max)
    .join("; ");
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignInput(body: SignInput, locale: Locale = "en"): { error?: string; record?: Omit<SignatureRecord, "signedAt" | "status" | "confirmedAt" | "ip" | "userAgent"> } {
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const relationship = str(body.relationship);
  const schools = strList(body.schools, ALLOWED_SCHOOLS);
  const grades = strList(body.grades, ALLOWED_GRADES);
  const zip = str(body.zip).slice(0, 10);
  const comment = str(body.comment).slice(0, 1000);

  if (name.length < 2 || name.length > 120) return { error: translate(locale, "Please enter your full legal name.", "Ingrese su nombre legal completo.") };
  if (!EMAIL_RE.test(email) || email.length > 200) return { error: translate(locale, "Please enter a valid email address.", "Ingrese un correo electrónico válido.") };
  if (!ALLOWED_RELATIONSHIPS.has(relationship)) return { error: translate(locale, "Please select your relationship to the district.", "Seleccione su relación con el distrito.") };
  if (body.consent_petition !== "on" && body.consent_petition !== true)
    return { error: translate(locale, "You must affirm your support for the petition to sign.", "Debe afirmar su apoyo a la petición para firmar.") };
  if (body.consent_esign !== "on" && body.consent_esign !== true)
    return { error: translate(locale, "You must consent to sign electronically.", "Debe consentir en firmar electrónicamente.") };

  return {
    record: {
      name,
      signature: `/s/ ${name}`,
      email,
      relationship,
      schools,
      grades,
      zip,
      comment,
      consentPetition: true,
      consentEsign: true,
      consentTextVersion: CONSENT_TEXT_VERSION,
      consentLanguage: locale,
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

export function validateTestimonialInput(body: TestimonialInput, locale: Locale = "en"): { error?: string; record?: Omit<TestimonialRecord, "id" | "status" | "submittedAt" | "ip" | "userAgent"> } {
  const name = str(body.tname);
  const relationship = str(body.trelationship);
  const text = str(body.ttext);
  const email = str(body.temail).toLowerCase();
  const anonymous = body.tanonymous === "on" || body.tanonymous === true;

  if (name.length < 2 || name.length > 120) return { error: translate(locale, "Please enter your name (it will not be shown if you choose anonymous).", "Ingrese su nombre (no se mostrará si elige el anonimato).") };
  if (relationship && !ALLOWED_RELATIONSHIPS.has(relationship)) return { error: translate(locale, "Please select a valid relationship to the district.", "Seleccione una relación válida con el distrito.") };
  if (text.length < 20 || text.length > 2000) return { error: translate(locale, "Please write a testimonial between 20 and 2,000 characters.", "Escriba un testimonio de entre 20 y 2,000 caracteres.") };
  if (email && (!EMAIL_RE.test(email) || email.length > 200)) return { error: translate(locale, "Please enter a valid email address, or leave it blank.", "Ingrese un correo electrónico válido o deje el campo vacío.") };
  if (body.consent_publish !== "on" && body.consent_publish !== true)
    return { error: translate(locale, "You must consent to having your testimonial reviewed and published.", "Debe consentir en que su testimonio se revise y publique.") };

  return { record: { name, anonymous, relationship, text, email } };
}

// Splits a free-form email list (commas, semicolons, whitespace/newlines),
// validates each address, lowercases, dedupes, and caps at `max` entries.
export function parseEmailList(input: unknown, max = 10): string[] {
  const raw = Array.isArray(input)
    ? input.filter((x): x is string => typeof x === "string")
    : typeof input === "string"
      ? input.split(/[\s,;]+/)
      : [];
  const seen = new Set<string>();
  for (const piece of raw) {
    const email = piece.trim().toLowerCase();
    if (!email) continue;
    if (!EMAIL_RE.test(email) || email.length > 200) return [];
    seen.add(email);
    if (seen.size > max) return [];
  }
  return [...seen];
}

export function testimonialDisplayName(t: Pick<TestimonialRecord, "name" | "anonymous">): string {
  return t.anonymous ? "Anonymous" : t.name;
}

export function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(records: SignatureRecord[]): string {
  const header = "Name,Signature,Email,Relationship,Schools,Grades,ZIP,Comment,Signed At (UTC),Status,Confirmed At (UTC),IP,User Agent,Consent Version";
  const rows = records.map((r) =>
    [r.name, r.signature, r.email, r.relationship, r.schools, r.grades ?? "", r.zip, r.comment, r.signedAt, r.status ?? "confirmed", r.confirmedAt ?? "", r.ip, r.userAgent, r.consentTextVersion]
      .map(csvEscape)
      .join(",")
  );
  return [header, ...rows].join("\n");
}
