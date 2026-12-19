import { Hono, type Context } from "hono";
import { renderPage, renderSharePage, renderConfirmPage } from "./page";
import { getNews } from "./news";
import { renderAdmin } from "./admin";
import styles from "./styles";
import { getLocale, translate, type Locale } from "./i18n";
import {
  validateSignInput,
  emailKey,
  toCsv,
  parseEmailList,
  validateTestimonialInput,
  testimonialDisplayName,
  type SignatureRecord,
  type TestimonialRecord,
} from "./signing";

type Env = {
  Bindings: {
    SIGNATURES: KVNamespace;
    EMAIL: SendEmail;
    ADMIN_KEY?: string;
    TURNSTILE_ENABLED?: string;
    TURNSTILE_SITE_KEY?: string;
    TURNSTILE_SECRET_KEY?: string;
    EMAIL_FROM?: string;
    ACCESS_TEAM_DOMAIN?: string;
    ACCESS_AUD?: string;
  };
  Variables: {
    adminWho: string;
  };
};

const app = new Hono<Env>();

const COUNT_KEY = "meta:count";

async function listTestimonials(kv: KVNamespace, status?: TestimonialRecord["status"]): Promise<TestimonialRecord[]> {
  const records: TestimonialRecord[] = [];
  let cursor: string | undefined;
  do {
    const list = await kv.list({ prefix: "tst:", cursor });
    for (const k of list.keys) {
      const raw = await kv.get(k.name);
      if (raw) {
        try {
          const t = JSON.parse(raw) as TestimonialRecord;
          if (!status || t.status === status) records.push(t);
        } catch {
          // skip malformed records
        }
      }
    }
    cursor = list.list_complete ? undefined : list.cursor;
  } while (cursor);
  records.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  return records;
}

async function listSignatures(kv: KVNamespace): Promise<SignatureRecord[]> {
  const records: SignatureRecord[] = [];
  let cursor: string | undefined;
  do {
    const list = await kv.list({ prefix: "sig:", cursor });
    for (const k of list.keys) {
      const raw = await kv.get(k.name);
      if (raw) {
        try {
          records.push(JSON.parse(raw) as SignatureRecord);
        } catch {
          // skip malformed records
        }
      }
    }
    cursor = list.list_complete ? undefined : list.cursor;
  } while (cursor);
  records.sort((a, b) => a.signedAt.localeCompare(b.signedAt));
  return records;
}

/* ---------------- Admin sub-app (admin.bellinghampetitions.org) ---------------- */

function isAdminHost(hostname: string): boolean {
  return hostname === "admin" || hostname.startsWith("admin.");
}

// Identity: verified Cloudflare Access JWT first, then the Access email header
// (safe because workers.dev is disabled and admin.* sits behind Access), then
// ADMIN_KEY fallback for dev / pre-Access.
let accessKeysCache: { keys: JsonWebKey[]; fetchedAt: number } | null = null;

async function getAccessKeys(env: Env["Bindings"]): Promise<JsonWebKey[]> {
  if (accessKeysCache && Date.now() - accessKeysCache.fetchedAt < 3600_000) {
    return accessKeysCache.keys;
  }
  const res = await fetch(`${env.ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
  const data = (await res.json()) as { keys?: JsonWebKey[] };
  accessKeysCache = { keys: data.keys ?? [], fetchedAt: Date.now() };
  return accessKeysCache.keys;
}

function b64urlDecode(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
}

async function verifyAccessJwt(env: Env["Bindings"], token: string): Promise<string | null> {
  if (!env.ACCESS_AUD || !env.ACCESS_TEAM_DOMAIN) return null;
  try {
    const [h, p, s] = token.split(".");
    const header = JSON.parse(new TextDecoder().decode(b64urlDecode(h))) as { kid?: string };
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(p))) as {
      aud?: string | string[];
      exp?: number;
      email?: string;
    };
    const jwk = (await getAccessKeys(env)).find(
      (k) => (k as JsonWebKey & { kid?: string }).kid === header.kid
    );
    if (!jwk) return null;
    const key = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const ok = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5", key, b64urlDecode(s) as BufferSource, new TextEncoder().encode(`${h}.${p}`)
    );
    if (!ok) return null;
    const aud = payload.aud;
    const audOk = Array.isArray(aud) ? aud.includes(env.ACCESS_AUD) : aud === env.ACCESS_AUD;
    if (!audOk) return null;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null;
    return payload.email ?? "access-user";
  } catch {
    return null;
  }
}

async function adminIdentity(c: Context<Env>): Promise<string | null> {
  const jwt =
    c.req.header("cf-access-jwt-assertion") ??
    (c.req.header("cookie")?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1] ?? "");
  if (jwt) {
    const email = await verifyAccessJwt(c.env, jwt);
    if (email) return email;
  }
  const email = c.req.header("cf-access-authenticated-user-email");
  if (email) return email;
  const key = c.req.query("key");
  if (c.env.ADMIN_KEY && key === c.env.ADMIN_KEY) return "admin-key";
  return null;
}

const adminApp = new Hono<Env>();

adminApp.use("*", async (c, next) => {
  const who = await adminIdentity(c);
  if (!who) return c.text("Unauthorized", 401);
  c.set("adminWho", who);
  return next();
});

adminApp.get("/", async (c) => {
  const kv = c.env.SIGNATURES;
  const [countRaw, testimonials, signatures] = await Promise.all([
    kv.get(COUNT_KEY),
    listTestimonials(kv),
    listSignatures(kv),
  ]);
  return c.html(
    renderAdmin({
      key: c.req.query("key") ?? "",
      authedAs: c.get("adminWho"),
      accessTeamDomain: c.env.ACCESS_TEAM_DOMAIN,
      signatureCount: parseInt(countRaw ?? "0", 10) || 0,
      signatures,
      pending: testimonials.filter((t) => t.status === "pending"),
      approved: testimonials.filter((t) => t.status === "approved"),
      rejected: testimonials.filter((t) => t.status === "rejected"),
      flash: c.req.query("flash"),
    })
  );
});

adminApp.post("/moderate", async (c) => {
  const body = (await c.req.parseBody()) as Record<string, unknown>;
  const key = c.req.query("key") ?? "";
  const id = typeof body.id === "string" ? body.id : "";
  const action = body.action === "approve" ? "approved" : body.action === "reject" ? "rejected" : null;
  if (!id || !action) return c.redirect(`/?key=${encodeURIComponent(key)}&flash=${encodeURIComponent("Invalid moderation request.")}`);

  const kvKey = `tst:${id}`;
  const raw = await c.env.SIGNATURES.get(kvKey);
  if (!raw) return c.redirect(`/?key=${encodeURIComponent(key)}&flash=${encodeURIComponent("Testimonial not found.")}`);

  const t = JSON.parse(raw) as TestimonialRecord;
  t.status = action;
  t.moderatedAt = new Date().toISOString();
  await c.env.SIGNATURES.put(kvKey, JSON.stringify(t));
  return c.redirect(`/?key=${encodeURIComponent(key)}&flash=${encodeURIComponent(`Testimonial ${action}.`)}`);
});

adminApp.get("/export", async (c) => {
  const records = await listSignatures(c.env.SIGNATURES);
  if (c.req.query("format") === "json") {
    return c.json({ count: records.length, signatures: records });
  }
  c.header("Content-Type", "text/csv; charset=utf-8");
  c.header("Content-Disposition", 'attachment; filename="petition-signatures.csv"');
  return c.body(toCsv(records));
});

// Route admin.* hosts to the admin app before any public route.
app.use("*", async (c, next) => {
  if (!isAdminHost(new URL(c.req.url).hostname)) return next();
  return adminApp.fetch(c.req.raw, c.env, c.executionCtx);
});

function isMobileUa(ua: string): boolean {
  return /Mobi|Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

app.get("/", async (c) => {
  const [approved, news] = await Promise.all([
    listTestimonials(c.env.SIGNATURES, "approved"),
    getNews(c.env.SIGNATURES),
  ]);
  return c.html(
    renderPage(
      c.env.TURNSTILE_ENABLED === "true",
      c.env.TURNSTILE_SITE_KEY ?? "",
      approved.slice(0, 50).map((t) => ({
        name: testimonialDisplayName(t),
        anonymous: t.anonymous,
        relationship: t.relationship,
        text: t.text,
        submittedAt: t.submittedAt,
      })),
      news,
      getLocale(c.req.query("lang")),
      isMobileUa(c.req.header("user-agent") ?? "")
    )
  );
});

app.get("/share", (c) => {
  return c.html(
    renderSharePage(
      c.env.TURNSTILE_ENABLED === "true",
      c.env.TURNSTILE_SITE_KEY ?? "",
      getLocale(c.req.query("lang"))
    )
  );
});

app.get("/styles.css", (c) => {
  c.header("Content-Type", "text/css; charset=utf-8");
  c.header("Cache-Control", "public, max-age=3600");
  return c.body(styles);
});

app.get("/api/count", async (c) => {
  const raw = await c.env.SIGNATURES.get(COUNT_KEY);
  return c.json({ count: raw ? parseInt(raw, 10) || 0 : 0 });
});

async function verifyTurnstile(env: Env["Bindings"], token: string, ip: string): Promise<boolean> {
  if (env.TURNSTILE_ENABLED !== "true") return true;
  if (!token || !env.TURNSTILE_SECRET_KEY) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: ip,
    }),
  });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

/* ---------------- Email sending (Cloudflare Email Service) ---------------- */

async function sendEmail(
  env: Env["Bindings"],
  msg: { to: string; subject: string; text: string; html?: string }
): Promise<boolean> {
  try {
    await env.EMAIL.send({
      from: env.EMAIL_FROM ?? "noreply@bellinghampetitions.org",
      to: msg.to,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
    });
    return true;
  } catch (e) {
    console.error("Email send failed", { to: msg.to, error: String(e) });
    return false;
  }
}

const CONFIRM_TTL = 60 * 60 * 24 * 7; // 7 days to click the confirmation link

function confirmationEmail(locale: Locale, confirmUrl: string): { subject: string; text: string; html: string } {
  const t = (en: string, es: string) => translate(locale, en, es);
  const subject = t("Confirm your petition signature", "Confirme su firma de la petición");
  const text = t(
    `Thank you for signing the Bellingham Public Schools homework petition.\n\nPlease confirm your signature by clicking this link:\n\n${confirmUrl}\n\nIf you did not sign this petition, you can ignore this email — your signature will not be counted.`,
    `Gracias por firmar la petición sobre tareas de Bellingham Public Schools.\n\nConfirme su firma haciendo clic en este enlace:\n\n${confirmUrl}\n\nSi usted no firmó esta petición, puede ignorar este correo — su firma no será contada.`
  );
  const html = `<p>${t("Thank you for signing the Bellingham Public Schools homework petition.", "Gracias por firmar la petición sobre tareas de Bellingham Public Schools.")}</p>
<p><a href="${confirmUrl}">${t("Confirm my signature", "Confirmar mi firma")}</a></p>
<p style="color:#666;font-size:0.9em">${t("If you did not sign this petition, you can ignore this email — your signature will not be counted.", "Si usted no firmó esta petición, puede ignorar este correo — su firma no será contada.")}</p>`;
  return { subject, text, html };
}

async function issueConfirmation(
  c: Context<Env>,
  sigKey: string,
  email: string,
  locale: Locale
): Promise<void> {
  const token = crypto.randomUUID();
  await c.env.SIGNATURES.put(`cfm:${token}`, sigKey, { expirationTtl: CONFIRM_TTL });
  const origin = new URL(c.req.url).origin;
  const confirmUrl = `${origin}/confirm?token=${token}&lang=${locale}`;
  const msg = confirmationEmail(locale, confirmUrl);
  const ok = await sendEmail(c.env, { to: email, ...msg });
  if (!ok) console.error("Confirmation email failed", { email });
}

app.post("/api/sign", async (c) => {
  const locale = getLocale(c.req.query("lang"));
  const t = (en: string, es: string) => translate(locale, en, es);
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: t("Invalid request.", "Solicitud inválida.") }, 400);
  }

  // Honeypot: bots fill hidden "website" field; accept silently to avoid feedback.
  if (typeof body.website === "string" && body.website.length > 0) {
    return c.json({ ok: true, signature: "/s/ signer" });
  }

  const ip = c.req.header("cf-connecting-ip") ?? "";
  const ua = (c.req.header("user-agent") ?? "").slice(0, 300);

  // Per-IP rate limit: max 5 submissions / 10 minutes.
  if (ip) {
    const rlKey = `rl:${ip}`;
    const hits = parseInt((await c.env.SIGNATURES.get(rlKey)) ?? "0", 10);
    if (hits >= 5) {
      return c.json({ error: t("Too many submissions. Please try again later.", "Demasiados envíos. Inténtelo de nuevo más tarde.") }, 429);
    }
    await c.env.SIGNATURES.put(rlKey, String(hits + 1), { expirationTtl: 600 });
  }

  const token = typeof body["cf-turnstile-response"] === "string" ? (body["cf-turnstile-response"] as string) : "";
  if (!(await verifyTurnstile(c.env, token, ip))) {
    return c.json({ error: t("Verification failed. Please try again.", "La verificación falló. Inténtelo de nuevo.") }, 403);
  }

  const { error, record } = validateSignInput(body, locale);
  if (error || !record) return c.json({ error: error ?? t("Invalid submission.", "Envío inválido.") }, 400);

  const key = await emailKey(record.email);
  const existingRaw = await c.env.SIGNATURES.get(key);
  if (existingRaw) {
    try {
      const existing = JSON.parse(existingRaw) as SignatureRecord;
      if (existing.status === "confirmed") {
        return c.json(
          { error: t("This email address has already signed the petition. Each person may sign once.", "Este correo electrónico ya ha firmado la petición. Cada persona puede firmar una sola vez.") },
          409
        );
      }
    } catch {
      // malformed record — treat as new
    }
    // Pending (or malformed): overwrite with the new submission and resend.
    const full: SignatureRecord = {
      ...record,
      signedAt: new Date().toISOString(),
      status: "pending",
      ip,
      userAgent: ua,
    };
    await c.env.SIGNATURES.put(key, JSON.stringify(full));
    await issueConfirmation(c, key, full.email, record.consentLanguage ?? locale);
    return c.json({
      ok: true,
      resend: true,
      signature: full.signature,
      message: t("You previously submitted a signature that was not confirmed. A new confirmation email is on its way — please check your inbox.", "Ya había enviado una firma que no fue confirmada. Le hemos enviado un nuevo correo de confirmación — revise su bandeja de entrada."),
    });
  }

  const full: SignatureRecord = {
    ...record,
    signedAt: new Date().toISOString(),
    status: "pending",
    ip,
    userAgent: ua,
  };

  await c.env.SIGNATURES.put(key, JSON.stringify(full));
  await issueConfirmation(c, key, full.email, record.consentLanguage ?? locale);

  return c.json({ ok: true, signature: full.signature });
});

// Email confirmation link: marks a pending signature confirmed and counts it.
app.get("/confirm", async (c) => {
  const locale = getLocale(c.req.query("lang"));
  const t = (en: string, es: string) => translate(locale, en, es);
  const token = c.req.query("token") ?? "";
  const fail = (msg: string) => c.html(renderConfirmPage(locale, false, msg), 400);

  if (!token) return fail(t("Invalid confirmation link.", "Enlace de confirmación inválido."));

  const cfmKey = `cfm:${token}`;
  const sigKey = await c.env.SIGNATURES.get(cfmKey);
  if (!sigKey) {
    return fail(t("This confirmation link has expired or was already used. If your signature was not confirmed, please sign again.", "Este enlace de confirmación ha caducado o ya fue utilizado. Si su firma no fue confirmada, firme de nuevo."));
  }

  const raw = await c.env.SIGNATURES.get(sigKey);
  if (!raw) {
    await c.env.SIGNATURES.delete(cfmKey);
    return fail(t("We could not find your signature record. Please sign again.", "No pudimos encontrar su registro de firma. Firme de nuevo."));
  }

  const record = JSON.parse(raw) as SignatureRecord;
  if (record.status !== "confirmed") {
    record.status = "confirmed";
    record.confirmedAt = new Date().toISOString();
    await c.env.SIGNATURES.put(sigKey, JSON.stringify(record));
    const current = parseInt((await c.env.SIGNATURES.get(COUNT_KEY)) ?? "0", 10) || 0;
    await c.env.SIGNATURES.put(COUNT_KEY, String(current + 1));
  }
  await c.env.SIGNATURES.delete(cfmKey);

  return c.html(
    renderConfirmPage(locale, true, t("Your signature is confirmed — thank you for supporting the petition!", "Su firma está confirmada — ¡gracias por apoyar la petición!"))
  );
});

// Share-by-email modal: sends a preformatted petition link to up to 10 addresses.
app.post("/api/share-email", async (c) => {
  const locale = getLocale(c.req.query("lang"));
  const t = (en: string, es: string) => translate(locale, en, es);
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: t("Invalid request.", "Solicitud inválida.") }, 400);
  }

  if (typeof body.website === "string" && body.website.length > 0) {
    return c.json({ ok: true, sent: 0 });
  }

  const ip = c.req.header("cf-connecting-ip") ?? "";
  if (ip) {
    const rlKey = `rl:share:${ip}`;
    const hits = parseInt((await c.env.SIGNATURES.get(rlKey)) ?? "0", 10);
    if (hits >= 5) {
      return c.json({ error: t("Too many submissions. Please try again later.", "Demasiados envíos. Inténtelo de nuevo más tarde.") }, 429);
    }
    await c.env.SIGNATURES.put(rlKey, String(hits + 1), { expirationTtl: 600 });
  }

  const token = typeof body["cf-turnstile-response"] === "string" ? (body["cf-turnstile-response"] as string) : "";
  if (!(await verifyTurnstile(c.env, token, ip))) {
    return c.json({ error: t("Verification failed. Please try again.", "La verificación falló. Inténtelo de nuevo.") }, 403);
  }

  const recipients = parseEmailList(body.emails, 10);
  if (recipients.length === 0) {
    return c.json({ error: t("Please enter at least one valid email address (up to 10).", "Ingrese al menos un correo electrónico válido (hasta 10).") }, 400);
  }

  const origin = new URL(c.req.url).origin;
  const pageUrl = `${origin}/${locale === "es" ? "?lang=es" : ""}`;
  const subject = t("Bellingham schools homework petition", "Petición sobre tareas en las escuelas de Bellingham");
  const intro = t(
    "I thought you might want to see this community petition on restoring meaningful homework in Bellingham Public Schools:",
    "Quizá le interese esta petición comunitaria para restablecer tareas significativas en Bellingham Public Schools:"
  );
  const text = `${intro}\n\n${pageUrl}`;
  const html = `<p>${intro}</p><p><a href="${pageUrl}">${pageUrl}</a></p>`;

  const results = await Promise.all(
    recipients.map((to) => sendEmail(c.env, { to, subject, text, html }))
  );
  const sent = results.filter(Boolean).length;
  if (sent === 0) {
    return c.json({ error: t("We could not send the email right now. Please try again later.", "No pudimos enviar el correo en este momento. Inténtelo de nuevo más tarde.") }, 502);
  }
  return c.json({ ok: true, sent });
});

app.post("/api/testimonial", async (c) => {
  const locale = getLocale(c.req.query("lang"));
  const t = (en: string, es: string) => translate(locale, en, es);
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: t("Invalid request.", "Solicitud inválida.") }, 400);
  }

  if (typeof body.website === "string" && body.website.length > 0) {
    return c.json({ ok: true });
  }

  const ip = c.req.header("cf-connecting-ip") ?? "";
  const ua = (c.req.header("user-agent") ?? "").slice(0, 300);

  if (ip) {
    const rlKey = `rl:${ip}`;
    const hits = parseInt((await c.env.SIGNATURES.get(rlKey)) ?? "0", 10);
    if (hits >= 5) {
      return c.json({ error: t("Too many submissions. Please try again later.", "Demasiados envíos. Inténtelo de nuevo más tarde.") }, 429);
    }
    await c.env.SIGNATURES.put(rlKey, String(hits + 1), { expirationTtl: 600 });
  }

  const token = typeof body["cf-turnstile-response"] === "string" ? (body["cf-turnstile-response"] as string) : "";
  if (!(await verifyTurnstile(c.env, token, ip))) {
    return c.json({ error: t("Verification failed. Please try again.", "La verificación falló. Inténtelo de nuevo.") }, 403);
  }

  const { error, record } = validateTestimonialInput(body, locale);
  if (error || !record) return c.json({ error: error ?? t("Invalid submission.", "Envío inválido.") }, 400);

  const full: TestimonialRecord = {
    ...record,
    id: crypto.randomUUID(),
    status: "pending",
    submittedAt: new Date().toISOString(),
    ip,
    userAgent: ua,
  };

  await c.env.SIGNATURES.put(`tst:${full.id}`, JSON.stringify(full));
  return c.json({ ok: true });
});

// List testimonials for review: GET /admin/testimonials?key=ADMIN_KEY[&status=pending]
app.get("/admin/testimonials", async (c) => {
  const key = c.req.query("key");
  if (!c.env.ADMIN_KEY || key !== c.env.ADMIN_KEY) {
    return c.text("Unauthorized", 401);
  }
  const status = c.req.query("status");
  const filter = status === "approved" || status === "rejected" || status === "pending" ? status : undefined;
  const records = await listTestimonials(c.env.SIGNATURES, filter);
  return c.json({ count: records.length, testimonials: records });
});

// Moderate a testimonial: POST /admin/testimonials/moderate?key=ADMIN_KEY  {"id":"...","action":"approve"|"reject"}
app.post("/admin/testimonials/moderate", async (c) => {
  const key = c.req.query("key");
  if (!c.env.ADMIN_KEY || key !== c.env.ADMIN_KEY) {
    return c.text("Unauthorized", 401);
  }
  let body: Record<string, unknown>;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid request." }, 400);
  }
  const id = typeof body.id === "string" ? body.id : "";
  const action = body.action === "approve" ? "approved" : body.action === "reject" ? "rejected" : null;
  if (!id || !action) return c.json({ error: "Provide id and action ('approve' or 'reject')." }, 400);

  const kvKey = `tst:${id}`;
  const raw = await c.env.SIGNATURES.get(kvKey);
  if (!raw) return c.json({ error: "Testimonial not found." }, 404);

  const t = JSON.parse(raw) as TestimonialRecord;
  t.status = action;
  t.moderatedAt = new Date().toISOString();
  await c.env.SIGNATURES.put(kvKey, JSON.stringify(t));
  return c.json({ ok: true, id, status: action });
});

app.get("/admin/export", async (c) => {
  const key = c.req.query("key");
  if (!c.env.ADMIN_KEY || key !== c.env.ADMIN_KEY) {
    return c.text("Unauthorized", 401);
  }

  const records = await listSignatures(c.env.SIGNATURES);

  if (c.req.query("format") === "json") {
    return c.json({ count: records.length, signatures: records });
  }

  c.header("Content-Type", "text/csv; charset=utf-8");
  c.header("Content-Disposition", 'attachment; filename="petition-signatures.csv"');
  return c.body(toCsv(records));
});

export default app;
