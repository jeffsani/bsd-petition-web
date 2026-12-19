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
.language-switch { display: flex; align-items: center; gap: 0.35rem; white-space: nowrap; color: #cbd5e1; }
.language-switch .language-option { padding: 0.35rem 0.2rem; }
.language-option[aria-current="true"] { color: #fff; font-weight: 700; text-decoration: underline; text-underline-offset: 0.3rem; }
.nav a:focus-visible { outline: 2px solid #f5c07a; outline-offset: 3px; border-radius: 4px; }
@media (max-width: 1200px) {
  .nav { flex-wrap: wrap; gap: 0.5rem 1rem; }
  .nav-links { flex-wrap: wrap; gap: 0.5rem 1rem; }
}
@media (max-width: 800px) { .nav-links > a:not(.nav-cta) { display: none; } }
@media (max-width: 480px) {
  .nav { padding: 0.6rem 1rem; }
  .nav-brand { width: 100%; font-size: 0.95rem; }
  .nav-links { width: 100%; justify-content: space-between; }
  html .section { scroll-margin-top: 6rem; }
}

/* Hero */
.hero {
  min-height: calc(100vh - 3.3rem);
  min-height: calc(100svh - 3.3rem);
  display: flex;
  align-items: center;
  background:
    linear-gradient(180deg, rgba(15,42,74,0.80) 0%, rgba(15,42,74,0.76) 55%, rgba(15,42,74,0.94) 100%),
    url('/images/hero-school.jpg') center 35%/cover no-repeat;
  color: #fff;
  padding: 5rem 1.5rem 4rem;
  text-align: center;
}
.hero-inner { width: 100%; max-width: 780px; margin: 0 auto; }
.hero-kicker {
  text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.8rem;
  color: #f5c07a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  margin-bottom: 1.2rem; font-weight: 600;
}
.hero h1 { font-size: clamp(1.9rem, 4.5vw, 3.1rem); line-height: 1.15; margin-bottom: 1.1rem; }
.hero-sub { font-size: 1.1rem; color: #dbe4f0; max-width: 620px; margin: 0 auto 2rem; }
.hero-actions { display: flex; gap: 0.9rem; justify-content: center; flex-wrap: wrap; margin-bottom: 2.6rem; }

/* Testimonials strip at the bottom of the hero */
.hero-voices { margin-top: 2.4rem; }
.hero-voices-title {
  text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.75rem;
  color: #f5c07a; font-weight: 600; margin-bottom: 0.9rem;
}
.voices-strip {
  display: flex; gap: 0.9rem; overflow-x: auto;
  padding: 0.2rem 0.2rem 0.9rem; scroll-snap-type: x proximity;
  -webkit-overflow-scrolling: touch;
}
.voices-strip .voice-card {
  flex: 0 0 16.5rem; scroll-snap-align: start;
  text-align: left; padding: 1rem 1.15rem;
}
.voices-strip .voice-card blockquote {
  font-size: 0.88rem;
  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical;
  overflow: hidden;
}
.voices-strip .voice-card figcaption { font-size: 0.8rem; }
.hero-voices-link { margin-top: 0.2rem; }
.hero-voices-link a { color: #f5c07a; font-size: 0.9rem; font-weight: 600; }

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
.impact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 1.1rem; margin-top: 1.2rem; }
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

.field .field-label { display: block; font-weight: 600; font-size: 0.92rem; margin-bottom: 0.35rem; color: var(--navy); }
.check-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.2rem 0.9rem; border: 1.5px solid var(--border); border-radius: 9px;
  padding: 0.65rem 0.8rem; background: #fdfdfb;
}
.check-grid-scroll { max-height: 10.5rem; overflow-y: auto; }
.check-grid .checkbox { display: flex; font-weight: 400; font-size: 0.88rem; margin-bottom: 0; align-items: center; }
.check-grid .checkbox input { margin-top: 0; }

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
.footer p { max-width: 1200px; margin: 0 auto 0.7rem; }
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

/* Page layout and section navigation */
.layout {
  max-width: 1400px; margin: 0 auto;
  display: grid; grid-template-columns: 190px minmax(0, 1fr) 300px;
  gap: 2rem; align-items: start;
}
main { min-width: 0; }
.left-rail {
  position: sticky; top: 4.5rem;
  max-height: calc(100vh - 4.5rem); overflow-y: auto;
  padding-bottom: 1rem;
}
.left-related { margin-left: 1.5rem; padding: 1rem; }
.left-related h3 { font-size: 0.9rem; }
.left-related .related-links a { font-size: 0.84rem; padding: 0.5rem 0.6rem; }
.section-nav {
  padding: 5rem 0 1rem 1.5rem;
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
}
.section-nav-title {
  margin-bottom: 0.7rem; color: var(--muted);
  font-size: 0.76rem; font-weight: 700;
  letter-spacing: 0.09em; text-transform: uppercase;
}
.section-nav a {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.48rem 0.65rem; margin-bottom: 0.25rem;
  border-radius: 8px; color: var(--muted);
  font-size: 0.88rem; font-weight: 600; text-decoration: none;
}
.section-nav a span {
  min-width: 1.75rem; color: #8b94a3;
  font-size: 0.72rem; font-weight: 800; letter-spacing: 0.04em;
}
.section-nav a:hover, .section-nav a:focus-visible, .section-nav a.active {
  background: #eef2f7; color: var(--navy);
}
.section-nav a.active span { color: var(--accent-2); }
.section-nav-top {
  margin-top: 0.9rem !important; border-top: 1px solid var(--border);
  border-radius: 0 !important; font-size: 0.8rem !important;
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

.sidebar-cta { display: block; text-align: center; font-size: 0.9rem; padding: 0.65rem 1rem; }
.sidebar-cta:hover { color: #fff; }

/* Floating share rail */
.share-rail {
  position: fixed; right: 0; top: 50%; transform: translateY(-50%);
  display: flex; flex-direction: column; gap: 0.35rem;
  padding: 0.5rem 0.45rem; z-index: 60;
  background: var(--card); border: 1px solid var(--border); border-right: none;
  border-radius: 12px 0 0 12px; box-shadow: 0 4px 16px rgba(15,42,74,0.15);
}
.share-rail a, .share-rail button {
  width: 2.5rem; height: 2.5rem; display: grid; place-items: center;
  border: 1px solid var(--border); border-radius: 8px;
  background: #f4f7fb; color: var(--navy-2); cursor: pointer; padding: 0;
}
.share-rail a:hover, .share-rail button:hover { border-color: var(--accent); color: var(--accent-2); }
.share-rail svg { width: 1.15rem; height: 1.15rem; fill: currentColor; }
.share-rail .copied { background: #ecfdf3; border-color: #34d399; color: #065f46; }

/* Email share modal */
.modal-overlay {
  position: fixed; inset: 0; z-index: 100;
  background: rgba(15, 42, 74, 0.55);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.modal-overlay[hidden] { display: none; }
.modal {
  position: relative; background: var(--card); color: var(--ink);
  border: 1px solid var(--border); border-radius: 14px;
  box-shadow: 0 18px 48px rgba(15, 42, 74, 0.3);
  padding: 1.6rem 1.6rem 1.3rem; width: 100%; max-width: 26rem;
  max-height: 90vh; overflow-y: auto;
}
.modal-sign { max-width: 46rem; text-align: left; }
.modal-lang { font-size: 0.85rem; margin-bottom: 0.6rem; }
@media (max-width: 620px) {
  .modal-overlay { padding: 0; }
  .modal {
    width: 100%; max-width: none; height: 100%; max-height: none;
    border: none; border-radius: 0;
  }
}
.modal h3 { margin: 0 2rem 1rem 0; font-size: 1.15rem; }
.modal-close {
  position: absolute; top: 0.6rem; right: 0.75rem;
  background: none; border: none; font-size: 1.6rem; line-height: 1;
  color: var(--muted); cursor: pointer; padding: 0.25rem;
}
.modal-close:hover { color: var(--ink); }
.modal .btn { width: 100%; margin-top: 0.75rem; }
.modal .cf-turnstile { margin-top: 0.75rem; }
@media (max-width: 900px) {
  .share-rail {
    top: auto; bottom: 0; left: 0; transform: none;
    flex-direction: row; justify-content: center;
    border-right: 1px solid var(--border); border-bottom: none;
    border-radius: 12px 12px 0 0;
  }
  .footer { padding-bottom: 4rem; }
}

/* Floating return to top */
.back-to-top {
  position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 60;
  display: flex; align-items: center; justify-content: center;
  width: 2.8rem; height: 2.8rem; border-radius: 50%;
  background: var(--navy); color: #fff; text-decoration: none;
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 1.3rem; font-weight: 700; line-height: 1;
  box-shadow: 0 4px 14px rgba(15,42,74,0.28);
  opacity: 0; visibility: hidden; transform: translateY(0.5rem);
  transition: opacity .18s ease, transform .18s ease, visibility .18s;
}
.back-to-top.is-visible { opacity: 1; visibility: visible; transform: translateY(0); }
.back-to-top:hover, .back-to-top:focus-visible { background: var(--accent-2); color: #fff; }

@media (max-width: 1120px) {
  .layout { grid-template-columns: 180px minmax(0, 1fr); }
  .sidebar { grid-column: 2; position: static; padding: 0 1.5rem 2rem 0; }
}

@media (max-width: 800px) {
  .layout { grid-template-columns: 1fr; }
  .left-rail { display: contents; }
  .left-related { order: 1; margin: 0 1.5rem 2rem; }
  .section-nav {
    position: static; display: flex; flex-wrap: wrap; gap: 0.35rem;
    padding: 1.25rem 1rem 0;
  }
  .section-nav-title { width: 100%; margin-bottom: 0.2rem; }
  .section-nav a { padding: 0.45rem 0.6rem; margin: 0; background: #fff; border: 1px solid var(--border); }
  .section-nav-top { border-top: 1px solid var(--border) !important; }
  .sidebar { grid-column: auto; padding: 0 1.5rem 2rem; }
}

/* Share links */
.share-links { list-style: none; margin-bottom: 0.4rem; }
.share-links li { margin-bottom: 0.5rem; }
.share-links a, .share-copy {
  display: block; width: 100%; text-align: center;
  font-family: -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 0.88rem; font-weight: 600;
  padding: 0.55rem 0.7rem; border-radius: 8px;
  background: #f4f7fb; border: 1px solid var(--border);
  color: var(--navy-2); text-decoration: none; cursor: pointer;
}
.share-links a:hover, .share-copy:hover { border-color: var(--accent); color: var(--accent-2); }
`;
