import type { SignatureRecord, TestimonialRecord } from "./signing";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function card(t: TestimonialRecord, key: string): string {
  const when = new Date(t.submittedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  const display = t.anonymous ? `Anonymous <em>(author: ${esc(t.name)})</em>` : esc(t.name);
  const actions =
    t.status === "pending"
      ? `<form method="post" action="/moderate?key=${encodeURIComponent(key)}" class="adm-actions">
          <input type="hidden" name="id" value="${esc(t.id)}">
          <button name="action" value="approve" class="adm-btn approve">Approve</button>
          <button name="action" value="reject" class="adm-btn reject">Reject</button>
        </form>`
      : `<span class="adm-status ${t.status}">${t.status}</span>`;
  return `<div class="adm-card">
  <div class="adm-head"><strong>${display}</strong><span>${esc(t.relationship || "—")} · ${esc(when)}${t.email ? ` · ${esc(t.email)}` : ""}</span></div>
  <p class="adm-text">${esc(t.text)}</p>
  ${actions}
</div>`;
}

function sigTable(records: SignatureRecord[]): string {
  if (!records.length) return `<p class="adm-empty">No signatures yet.</p>`;
  const rows = records.map((r) => {
    const when = new Date(r.signedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    return `<tr>
      <td>${esc(r.name)}</td>
      <td>${esc(r.email)}</td>
      <td>${esc(r.relationship)}</td>
      <td>${esc(r.schools || "—")}</td>
      <td>${esc(r.grades || "—")}</td>
      <td>${esc(r.zip || "—")}</td>
      <td>${esc(r.comment || "—")}</td>
      <td>${esc(when)}</td>
      <td><span class="adm-status ${r.status === "pending" ? "rejected" : "approved"}">${esc(r.status ?? "confirmed")}</span></td>
      <td>${esc(r.ip)}</td>
    </tr>`;
  });
  return `<div class="adm-table-wrap"><table class="adm-table">
    <thead><tr><th>Name</th><th>Email</th><th>Relationship</th><th>Schools</th><th>Grades</th><th>ZIP</th><th>Comment</th><th>Signed</th><th>Status</th><th>IP</th></tr></thead>
    <tbody>${rows.join("\n")}</tbody>
  </table></div>`;
}

export function renderAdmin(opts: {
  key: string;
  authedAs: string;
  accessTeamDomain?: string;
  signatureCount: number;
  signatures: SignatureRecord[];
  pending: TestimonialRecord[];
  approved: TestimonialRecord[];
  rejected: TestimonialRecord[];
  flash?: string;
}): string {
  const { key, authedAs, accessTeamDomain, signatureCount, signatures, pending, approved, rejected, flash } = opts;
  // Access sessions end at the team-domain logout endpoint; key-auth just drops the key.
  const logoutHref = authedAs === "admin-key"
    ? "/"
    : `${(accessTeamDomain ?? "").replace(/\/$/, "")}/cdn-cgi/access/logout`;
  const section = (title: string, items: TestimonialRecord[], empty: string) => `
  <section class="adm-section">
    <h2>${title} <span class="adm-count">${items.length}</span></h2>
    ${items.length ? items.map((t) => card(t, key)).join("\n") : `<p class="adm-empty">${empty}</p>`}
  </section>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Petition Admin — bellinghampetitions.org</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; background: #f7f6f2; color: #1f2937; margin: 0; }
  .adm-top { background: #0f2a4a; color: #fff; padding: 1rem 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
  .adm-top a { color: #f5c07a; text-decoration: none; font-size: 0.9rem; margin-left: 1rem; }
  .adm-wrap { max-width: 900px; margin: 0 auto; padding: 1.5rem; }
  .adm-stats { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
  .adm-stat { background: #fff; border: 1px solid #e3e0d8; border-radius: 10px; padding: 1rem 1.4rem; }
  .adm-stat b { display: block; font-size: 1.6rem; color: #0f2a4a; }
  .adm-stat span { font-size: 0.82rem; color: #5b6472; }
  .adm-flash { background: #ecfdf3; border: 1px solid #34d399; border-radius: 8px; padding: 0.7rem 1rem; margin-bottom: 1.2rem; }
  .adm-section h2 { font-size: 1.1rem; color: #0f2a4a; margin: 1.6rem 0 0.8rem; }
  .adm-count { background: #eef2f7; border-radius: 999px; padding: 0.1rem 0.6rem; font-size: 0.8rem; color: #5b6472; }
  .adm-card { background: #fff; border: 1px solid #e3e0d8; border-radius: 10px; padding: 1rem 1.2rem; margin-bottom: 0.9rem; }
  .adm-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 0.4rem; font-size: 0.9rem; margin-bottom: 0.5rem; }
  .adm-head span { color: #5b6472; font-size: 0.82rem; }
  .adm-text { font-size: 0.95rem; margin-bottom: 0.8rem; white-space: pre-wrap; }
  .adm-actions { display: flex; gap: 0.6rem; }
  .adm-btn { border: none; border-radius: 8px; padding: 0.5rem 1.1rem; font-weight: 700; font-size: 0.85rem; cursor: pointer; }
  .adm-btn.approve { background: #0f2a4a; color: #fff; }
  .adm-btn.reject { background: #fee2e2; color: #b91c1c; }
  .adm-status { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
  .adm-status.approved { color: #065f46; }
  .adm-status.rejected { color: #b91c1c; }
  .adm-table-wrap { overflow-x: auto; background: #fff; border: 1px solid #e3e0d8; border-radius: 10px; }
  .adm-table { border-collapse: collapse; font-size: 0.82rem; min-width: 60rem; width: 100%; }
  .adm-table th, .adm-table td { text-align: left; padding: 0.5rem 0.7rem; border-bottom: 1px solid #eee; vertical-align: top; }
  .adm-table thead th { background: #eef2f7; color: #0f2a4a; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; }
  .adm-table tbody tr:last-child td { border-bottom: none; }
  .adm-actions-row { display: flex; gap: 0.8rem; margin: 0.6rem 0 0; }
  .adm-actions-row a { font-size: 0.85rem; color: #1a4a80; }
  .adm-empty { color: #5b6472; font-size: 0.9rem; }
  .adm-user { font-size: 0.8rem; color: #b8c6d9; }
</style>
</head>
<body>
<div class="adm-top">
  <strong>Petition Admin</strong>
  <div>
    <span class="adm-user">${esc(authedAs)}</span>
    <a href="/export?key=${encodeURIComponent(key)}">Export CSV</a>
    <a href="/export?key=${encodeURIComponent(key)}&format=json">Export JSON</a>
    <a href="https://homeworkmatters.bellinghampetitions.org" target="_blank" rel="noopener">View site &rarr;</a>
    <a href="${esc(logoutHref)}">Log out</a>
  </div>
</div>
<div class="adm-wrap">
  ${flash ? `<p class="adm-flash">${esc(flash)}</p>` : ""}
  <div class="adm-stats">
    <div class="adm-stat"><b>${signatureCount}</b><span>signatures</span></div>
    <div class="adm-stat"><b>${pending.length}</b><span>pending testimonials</span></div>
    <div class="adm-stat"><b>${approved.length}</b><span>published</span></div>
  </div>
  <section class="adm-section">
    <h2>Signatures <span class="adm-count">${signatures.length}</span></h2>
    ${sigTable(signatures)}
  </section>
  ${section("Pending review", pending, "Nothing awaiting review.")}
  ${section("Published", approved, "No published testimonials yet.")}
  ${section("Rejected", rejected, "None.")}
</div>
</body>
</html>`;
}
