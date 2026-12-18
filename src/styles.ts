export default `:root {
  --navy: #0f2a4a;
  --navy-2: #1a3d66;
  --accent: #d97706;
  --accent-2: #b45309;
  --bg: #f7f6f2;
  --card: #ffffff;
  --text: #1f2937;
  --muted: #5b6472;
  --border: #e3e0d8;
  --radius: 14px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: Georgia, 'Times New Roman', serif;
  color: var(--text);
  background: var(--bg);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4, .nav, .btn, label, .counter-number {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
a { color: var(--navy-2); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:hover { color: var(--accent-2); }

/* Nav */
.nav {
  position: sticky; top: 0; z-index: 50;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0.7rem 1.5rem;
  background: rgba(15, 42, 74, 0.97);
  backdrop-filter: blur(6px);
}
.nav-brand { color: #fff; font-weight: 700; text-decoration: none; letter-spacing: 0.02em; }
.nav-links { display: flex; gap: 1.25rem; align-items: center; }
.nav-links a { color: #cbd5e1; text-decoration: none; font-size: 0.92rem; }
.nav-links a:hover { color: #fff; }
.nav-cta {
  background: var(--accent); color: #fff !important;
  padding: 0.35rem 0.9rem; border-radius: 999px; font-weight: 600;
}
.nav-cta:hover { background: var(--accent-2); }
@media (max-width: 640px) { .nav-links a:not(.nav-cta) { display: none; } }

/* Hero */
.hero {
  background:
    linear-gradient(180deg, rgba(15,42,74,0.80) 0%, rgba(15,42,74,0.76) 55%, rgba(15,42,74,0.94) 100%),
    url('/images/hero-school.jpg') center 35%/cover no-repeat;
  color: #fff;
  padding: 6.5rem 1.5rem 5.5rem;
  text-align: center;
}
.hero-inner { max-width: 780px; margin: 0 auto; }
.hero-kicker {
  text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.8rem;
  color: #f5c07a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  margin-bottom: 1.2rem; font-weight: 600;
}
.hero h1 { font-size: clamp(1.9rem, 4.5vw, 3.1rem); line-height: 1.15; margin-bottom: 1.1rem; }
.hero-sub { font-size: 1.1rem; color: #dbe4f0; max-width: 620px; margin: 0 auto 2rem; }
.hero-actions { display: flex; gap: 0.9rem; justify-content: center; flex-wrap: wrap; margin-bottom: 2.6rem; }

.btn {
  display: inline-block; padding: 0.8rem 1.8rem; border-radius: 999px;
  font-weight: 700; font-size: 1rem; text-decoration: none; cursor: pointer;
  border: none; transition: transform .12s ease, background .12s ease;
}
.btn:active { transform: scale(0.98); }
.btn-primary { background: var(--accent); color: #fff; }
.btn-primary:hover { background: var(--accent-2); color: #fff; }
.btn-ghost { background: transparent; color: #fff; border: 2px solid rgba(255,255,255,0.5); }
.btn-ghost:hover { border-color: #fff; color: #fff; }
.btn-large { font-size: 1.1rem; padding: 1rem 2.4rem; width: 100%; }
.btn[disabled] { opacity: 0.6; cursor: wait; }

.signature-counter { display: flex; flex-direction: column; align-items: center; gap: 0.15rem; }
.signature-counter.inline { margin-top: 1rem; }
.counter-number { font-size: 2.6rem; font-weight: 800; color: #f5c07a; line-height: 1; }
.signature-counter.inline .counter-number { color: var(--accent-2); }
.counter-label { font-size: 0.9rem; color: #b8c6d9; font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; }
.signature-counter.inline .counter-label { color: var(--muted); }

/* Sections */
.section {
  max-width: 860px; margin: 0 auto; padding: 5rem 1.5rem 1rem;
  scroll-margin-top: 4rem;
}
.section h2 {
  font-size: 1.55rem; color: var(--navy); margin-bottom: 1.1rem;
  display: flex; align-items: baseline; gap: 0.7rem;
}
.sec-num {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 2rem; height: 2rem; border-radius: 50%;
  background: var(--navy); color: #fff; font-size: 0.95rem; font-weight: 700;
}
.section h3 { font-size: 1.15rem; color: var(--navy-2); margin: 1.8rem 0 0.7rem; }
.section p { margin-bottom: 1rem; }
.section ul, .section ol { margin: 0 0 1rem 1.4rem; }
.section li { margin-bottom: 0.7rem; }
.note { font-size: 0.9rem; color: var(--muted); }

.callout {
  background: #fff8ec; border-left: 4px solid var(--accent);
  border-radius: 0 var(--radius) var(--radius) 0;
  padding: 1.1rem 1.3rem; margin: 1.4rem 0;
}
.callout p { margin-bottom: 0.6rem; }
.callout ul { margin-bottom: 0; }

/* Tables */
.table-wrap { overflow-x: auto; margin: 1.2rem 0 1.6rem; border-radius: var(--radius); box-shadow: 0 1px 4px rgba(15,42,74,0.08); }
table { width: 100%; border-collapse: collapse; background: var(--card); font-size: 0.92rem; }
th, td { padding: 0.75rem 0.9rem; text-align: left; border-bottom: 1px solid var(--border); vertical-align: top; }
thead th { background: var(--navy); color: #fff; font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.04em; }
tbody tr:hover { background: #f4f7fb; }
tr.group td {
  background: #eef2f7; font-weight: 700; color: var(--navy);
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; font-size: 0.85rem;
  text-transform: uppercase; letter-spacing: 0.05em;
}
tr.highlight td { background: #fff3de; }

/* Impact cards */
.impact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.1rem; margin-top: 1.2rem; }
.impact-card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.3rem 1.4rem; box-shadow: 0 1px 4px rgba(15,42,74,0.06);
}
.impact-card h4 { color: var(--navy); margin-bottom: 0.5rem; font-size: 1.02rem; }
.impact-card p { font-size: 0.95rem; margin: 0; }

ol.requests li { margin-bottom: 1rem; }

/* Sign form */
.sign-section { padding-bottom: 3.5rem; }
.sign-form {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.8rem; margin-top: 1.4rem; box-shadow: 0 2px 10px rgba(15,42,74,0.07);
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
}
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; }
@media (max-width: 620px) { .form-row { grid-template-columns: 1fr; } }
.field { margin-bottom: 1.1rem; }
.field label { display: block; font-weight: 600; font-size: 0.92rem; margin-bottom: 0.35rem; color: var(--navy); }
.req { color: #c2410c; }
.field input[type="text"], .field input[type="email"], .field select, .field textarea {
  width: 100%; padding: 0.65rem 0.8rem; border: 1.5px solid var(--border); border-radius: 9px;
  font-size: 1rem; font-family: inherit; background: #fdfdfb;
}
.field input:focus, .field select:focus, .field textarea:focus {
  outline: none; border-color: var(--navy-2); box-shadow: 0 0 0 3px rgba(26,61,102,0.12);
}
.hint { font-size: 0.8rem; color: var(--muted); margin-top: 0.3rem; }
.hint code, .sign-success code { background: #eef2f7; padding: 0.1rem 0.35rem; border-radius: 4px; font-size: 0.85em; }

.consent-box {
  border: 1.5px solid var(--border); border-radius: 9px; padding: 1rem 1.1rem;
  margin: 1.2rem 0; background: #fafaf7;
}
.checkbox { display: flex; gap: 0.7rem; align-items: flex-start; margin-bottom: 0.8rem; font-size: 0.92rem; cursor: pointer; }
.checkbox:last-child { margin-bottom: 0; }
.checkbox input { margin-top: 0.25rem; width: 1.05rem; height: 1.05rem; flex-shrink: 0; accent-color: var(--navy-2); }

.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

.form-msg { margin-top: 0.9rem; font-size: 0.95rem; text-align: center; }
.form-msg.error { color: #b91c1c; font-weight: 600; }

.sign-success {
  background: #ecfdf3; border: 1.5px solid #34d399; border-radius: var(--radius);
  padding: 2rem; text-align: center; margin-top: 1.4rem;
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
}
.sign-success h3 { color: #065f46; margin-bottom: 0.6rem; }

/* Footer */
.footer {
  background: var(--navy); color: #b8c6d9; text-align: center;
  padding: 2.5rem 1.5rem; font-size: 0.85rem;
}
.footer p { max-width: 700px; margin: 0 auto 0.7rem; }
.footer .legal { font-size: 0.78rem; color: #8ea3bd; }

/* Testimonials */
.tst-list { display: grid; gap: 1rem; margin: 1.2rem 0 2rem; }
.tst-card {
  background: var(--card); border: 1px solid var(--border);
  border-left: 4px solid var(--navy-2); border-radius: var(--radius);
  padding: 1.1rem 1.3rem; box-shadow: 0 1px 4px rgba(15,42,74,0.06);
}
.tst-card p { font-style: italic; margin-bottom: 0.5rem; }
.tst-card footer { font-size: 0.85rem; color: var(--muted); font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; }
.checkbox-inline { display: flex; align-items: flex-end; padding-bottom: 0.4rem; }
.form-msg.success { color: #065f46; font-weight: 600; }

/* Inline source citations */
.cite {
  font-size: 0.78em; font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
  white-space: nowrap; color: var(--accent-2); font-weight: 600;
}

/* Community voices / testimonials */
.voice-card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.2rem 1.4rem; box-shadow: 0 1px 4px rgba(15,42,74,0.06);
}
.voice-card blockquote { font-size: 0.97rem; font-style: italic; margin-bottom: 0.8rem; }
.voice-card figcaption {
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 0.85rem; font-weight: 600; color: var(--navy);
}
.voice-meta { display: block; font-weight: 400; color: var(--muted); font-size: 0.8rem; }

/* Sidebar layout */
.layout {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: minmax(0, 1fr) 300px;
  gap: 2rem; align-items: start;
}
.sidebar { padding-top: 5rem; position: sticky; top: 4rem; }
.sidebar-card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 1.3rem 1.4rem; box-shadow: 0 1px 4px rgba(15,42,74,0.06);
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
}
.sidebar-card h3 { font-size: 1rem; color: var(--navy); margin-bottom: 0.8rem; }
.related-links { list-style: none; }
.related-links li { margin-bottom: 0.8rem; }
.related-links a {
  display: block; font-size: 0.92rem; font-weight: 600; line-height: 1.4;
  text-decoration: none; color: var(--navy-2);
  padding: 0.6rem 0.75rem; border-radius: 8px; background: #f4f7fb;
  border: 1px solid var(--border);
}
.related-links a:hover { border-color: var(--accent); color: var(--accent-2); }
.related-links .src { display: block; font-size: 0.75rem; font-weight: 400; color: var(--muted); margin-top: 0.2rem; }
.sidebar-note { font-size: 0.78rem; color: var(--muted); margin-top: 0.9rem; }
.sidebar-card + .sidebar-card { margin-top: 1.2rem; }

/* Community voices sidebar panel */
.voices-panel {
  max-height: 22rem; overflow-y: auto; display: grid; gap: 0.8rem;
  padding-right: 0.3rem; margin-bottom: 1rem;
}
.voices-panel .voice-card {
  padding: 0.85rem 1rem; box-shadow: none;
}
.voices-panel .voice-card blockquote {
  font-size: 0.88rem; margin-bottom: 0.5rem;
  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical;
  overflow: hidden;
}
.sidebar-cta { display: block; text-align: center; font-size: 0.9rem; padding: 0.65rem 1rem; }
.sidebar-cta:hover { color: #fff; }

@media (max-width: 960px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; padding: 0 1.5rem 2rem; }
}
`;
