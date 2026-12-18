# BPS Homework Petition

Cloudflare Worker site hosting the community petition to restore meaningful K–12 homework and accountability standards in Bellingham Public Schools (Procedure 2420), with legally-structured electronic signature collection (ESIGN Act / Washington UETA, RCW 1.80) and moderated community testimonials.

## Stack

- **Hono** on Cloudflare Workers (TypeScript)
- **Cloudflare KV** (`SIGNATURES`) — signature records (`sig:` keys), testimonials (`tst:` keys), rate limits (`rl:` keys), and the public counter (`meta:count`)
- Custom CSS, no build step — Wrangler bundles `src/index.ts` directly

## Prerequisites

- Node.js ≥ 22.19 (in WSL: `nvm use 22`)
- A Cloudflare account

## Setup

```bash
npm install

# Authenticate to your personal Cloudflare account (opens browser)
npx wrangler login
npx wrangler whoami   # confirm the right account, note the Account ID

# Create the KV namespace (production + preview for local dev)
npx wrangler kv namespace create SIGNATURES
npx wrangler kv namespace create SIGNATURES --preview
```

Then update `wrangler.toml`:

- `account_id` — your Account ID from `wrangler whoami`
- `[[kv_namespaces]]` `id` and `preview_id` — values printed by the commands above

Set secrets:

```bash
npx wrangler secret put ADMIN_KEY          # protects /admin/* endpoints
cp .dev.vars.example .dev.vars             # local dev secrets
```

## Develop

```bash
npx wrangler dev        # http://localhost:8787 (local KV simulation)
npm run typecheck
```

## Deploy

```bash
npx wrangler deploy     # publishes to https://bsd-petition-web.<subdomain>.workers.dev
```

## API

| Method | Route | Description |
|---|---|---|
| GET | `/` | Petition page (shows live count + approved testimonials) |
| GET | `/api/count` | `{ count }` — public signature count |
| POST | `/api/sign` | Submit signature (JSON: name, email, relationship, schools?, zip?, comment?, consent_petition, consent_esign) |
| POST | `/api/testimonial` | Submit testimonial for moderation (tname, trelationship?, ttext, temail?, tanonymous?, consent_publish) |
| GET | `/admin/export?key=ADMIN_KEY[&format=json]` | CSV (default) or JSON export of all signatures |
| GET | `/admin/testimonials?key=ADMIN_KEY[&status=pending]` | List testimonials for review |
| POST | `/admin/testimonials/moderate?key=ADMIN_KEY` | `{"id":"…","action":"approve"\|"reject"}` |

## E-signature audit trail

Each signature stores: full legal name, `/s/ Name` signature rendering, email (confidential), relationship, optional schools/zip/comment, UTC timestamp, IP, user agent, and the consent-text version — satisfying the intent, consent, association, and retention elements of ESIGN/UETA. One signature per email (SHA-256 keyed dedupe).

## Optional: Turnstile bot protection

Set `TURNSTILE_ENABLED = "true"` and `TURNSTILE_SITE_KEY` in `wrangler.toml`, then `npx wrangler secret put TURNSTILE_SECRET_KEY`. The widget renders automatically on the sign form.

## Notes

- KV is eventually consistent — the public counter may lag a few seconds.
- Testimonials are never shown until approved via the admin moderate endpoint; anonymous posts display as "Anonymous".
- Anti-abuse: honeypot field + per-IP rate limit (5 submissions / 10 min) + optional Turnstile.
