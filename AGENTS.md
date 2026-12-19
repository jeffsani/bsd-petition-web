# Project notes for agents

- Cloudflare Worker + Hono + KV. Source in `src/`; `wrangler.toml` is the deploy config.
- The repo lives on the WSL filesystem (`/home/ubuntu-admin/projects/bsd-petition-web`); Windows-side `npm`/`node` fails on the UNC path — run all commands inside WSL: `wsl -d Ubuntu -- bash -c '…'`.
- Node: system WSL node is v20 (too old for Wrangler 4). Use nvm: `. /home/ubuntu-admin/.nvm/nvm.sh && nvm use 22` before node/npm/wrangler commands.
- Verify: `npx tsc --noEmit`; local server `npx wrangler dev --port 8787` (local KV works without auth).
- `styles.ts` is a template-literal CSS module (Workers can't read files at runtime) — avoid backticks/`${` inside it.
- Secrets: `ADMIN_KEY` via `wrangler secret put`; local dev uses `.dev.vars` (gitignored).
- KV key prefixes: `sig:` signatures (`status: pending|confirmed`), `cfm:` email-confirm tokens (7d TTL), `tst:` testimonials, `rl:`/`rl:share:` rate limits, `meta:count` public counter (confirmed signatures only).
- Email: Cloudflare Email Service `send_email` binding `EMAIL`, from `EMAIL_FROM` (noreply@bellinghampetitions.org). Requires the sending domain onboarded in Email Service (Workers Paid).
- Turnstile protects all public forms (sign, testimonial, share-by-email modal): `TURNSTILE_ENABLED`/`TURNSTILE_SITE_KEY` in vars, `TURNSTILE_SECRET_KEY` via `wrangler secret put`.
