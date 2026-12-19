const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};

const { renderPage, renderSharePage } = require('./src/page.ts');
const { getLocale, publicUrl } = require('./src/i18n.ts');
const { validateSignInput, validateTestimonialInput, toCsv } = require('./src/signing.ts');
const app = require('./src/index.ts').default;

class MemoryKV {
  values = new Map([
    ['news:cache', JSON.stringify({ fetchedAt: new Date().toISOString(), items: [{ title: 'Original headline', source: 'Local paper', date: '2026-12-16', url: 'https://example.com/article' }] })],
  ]);
  async get(key, format) {
    const raw = this.values.get(key) ?? null;
    return format === 'json' && raw ? JSON.parse(raw) : raw;
  }
  async put(key, value) { this.values.set(key, value); }
  async delete(key) { this.values.delete(key); }
  async list({ prefix }) {
    return { keys: [...this.values.keys()].filter((key) => key.startsWith(prefix)).map((name) => ({ name })), list_complete: true };
  }
}

const valid = { name: 'María Test', email: 'maria@example.com', relationship: 'Parent/Guardian', schools: ['Wade King Elementary'], grades: ['K', '3'], consent_petition: true, consent_esign: true };
const story = { tname: 'Persona Test', tanonymous: true, trelationship: 'Educator', ttext: 'Esta experiencia permanece en su idioma original.', consent_publish: true };

function scriptsCompile(html) {
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
}

function section(html, id) {
  return html.match(new RegExp(`<section[^>]* id="${id}">([\\s\\S]*?)</section>`))[1];
}

async function main() {
  assert.equal(getLocale(), 'en');
  assert.equal(getLocale('fr'), 'en');
  assert.equal(getLocale('es'), 'es');
  assert.equal(publicUrl('/#sign', 'es'), '/?lang=es#sign');
  const en = renderPage(false, '');
  const es = renderPage(true, 'test-key', [{ name: 'Anonymous', anonymous: true, relationship: 'Parent/Guardian', text: '<script>original story</script>', submittedAt: '2026-12-16' }], [], 'es');
  for (const html of [en, es, renderSharePage(false, ''), renderSharePage(true, 'test-key', 'es')]) scriptsCompile(html);
  assert.match(es, /<html lang="es">/);
  assert.match(es, /href="\/\?lang=es" lang="es" hreflang="es" aria-current="true"/);
  assert.match(es, /href="\/share\?lang=es"/);
  assert.match(es, /data-language="es"/);
  assert.match(es, /Anónimo\/a/);
  assert.match(es, /Madre, padre o tutor/);
  assert.match(es, /&lt;script&gt;original story&lt;\/script&gt;/);
  assert.match(es, /value="Parent\/Guardian"/);
  assert.match(es, /name="schools" value="Wade King Elementary"/);
  assert.match(es, /name="grades" value="K"/);
  assert.doesNotMatch(es, /Sign the Petition|Your typed name|Supporting Data|What the Research Says/);
  for (const id of ['petition', 'background', 'data', 'research', 'enrollment', 'impacts', 'requests']) {
    const english = section(en, id);
    const spanish = section(es, id);
    const links = (text) => [...text.matchAll(/href="([^"]+)"/g)].map((match) => match[1]).sort();
    assert.deepEqual(links(spanish), links(english), `${id}: citations`);
    const percentages = (text) => [...text.matchAll(/\d+(?:\.\d+)?%/g)].map((match) => match[0]).sort();
    assert.deepEqual(percentages(spanish), percentages(english), `${id}: percentages`);
  }
  assert.equal(validateSignInput(valid, 'es').record.consentLanguage, 'es');
  assert.equal(validateSignInput(valid).record.consentLanguage, 'en');
  for (const [field, bad] of [['name', ''], ['email', 'bad'], ['relationship', 'Educador'], ['consent_petition', false], ['consent_esign', false]]) {
    const input = { ...valid, [field]: bad };
    assert.ok(validateSignInput(input, 'es').error);
    assert.notEqual(validateSignInput(input, 'es').error, validateSignInput(input).error);
  }
  for (const [field, bad] of [['tname', ''], ['trelationship', 'bad'], ['ttext', 'short'], ['temail', 'bad'], ['consent_publish', false]]) {
    const input = { ...story, [field]: bad };
    assert.ok(validateTestimonialInput(input, 'es').error);
    assert.notEqual(validateTestimonialInput(input, 'es').error, validateTestimonialInput(input).error);
  }
  const csv = toCsv([{ ...validateSignInput(valid).record, signedAt: '', ip: '', userAgent: '' }]);
  assert.equal(csv.split('\n')[0], 'Name,Signature,Email,Relationship,Schools,Grades,ZIP,Comment,Signed At (UTC),Status,Confirmed At (UTC),IP,User Agent,Consent Version');

  const kv = new MemoryKV();
  const emails = [];
  const env = { SIGNATURES: kv, EMAIL: { async send(message) { emails.push(message); } } };
  const confirmLatest = async (lang) => {
    const url = emails.at(-1).text.match(/http:\/\/localhost\/confirm\?[^\s]+/)[0];
    const response = await app.request(url, {}, env);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    scriptsCompile(html);
    return url;
  };
  const request = (path, body) => app.request(`http://localhost${path}`, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, env);
  for (const [path, lang] of [['/', 'en'], ['/?lang=es', 'es'], ['/?lang=fr', 'en'], ['/share', 'en'], ['/share?lang=es', 'es']]) {
    const response = await request(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    scriptsCompile(html);
  }
  let response = await request('/api/sign?lang=es', {});
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /nombre legal/);
  response = await request('/api/sign?lang=es', valid);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).signature, '/s/ María Test');
  const stored = JSON.parse([...kv.values.entries()].find(([key]) => key.startsWith('sig:'))[1]);
  assert.equal(stored.relationship, 'Parent/Guardian');
  assert.equal(stored.consentLanguage, 'es');
  assert.equal(stored.grades, 'K; 3');
  assert.equal(stored.status, 'pending');
  assert.equal((await (await request('/api/count')).json()).count, 0);
  assert.match(emails.at(-1).subject, /Confirme/);
  const confirmUrl = await confirmLatest('es');
  assert.equal((await (await request('/api/count')).json()).count, 1);
  assert.equal((await app.request(confirmUrl, {}, env)).status, 400);
  assert.equal((await (await request('/api/count')).json()).count, 1);
  response = await request('/api/sign', valid);
  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /already signed/);
  response = await request('/api/sign?lang=es', valid);
  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /ya ha firmado/);
  assert.equal((await (await request('/api/count')).json()).count, 1);
  response = await request('/api/sign', { ...valid, email: 'english@example.com' });
  assert.equal(response.status, 200);
  assert.equal((await (await request('/api/count')).json()).count, 1);
  assert.match(emails.at(-1).subject, /Confirm your/);
  await confirmLatest('en');
  assert.equal((await (await request('/api/count')).json()).count, 2);
  response = await request('/api/testimonial?lang=es', story);
  assert.equal(response.status, 200);
  const testimonial = JSON.parse([...kv.values.entries()].find(([key]) => key.startsWith('tst:'))[1]);
  assert.equal(testimonial.status, 'pending');
  assert.equal(testimonial.text, story.ttext);
  assert.equal(testimonial.anonymous, true);
  assert.doesNotMatch(await (await request('/?lang=es')).text(), /Esta experiencia permanece/);
  testimonial.status = 'approved';
  kv.values.set(`tst:${testimonial.id}`, JSON.stringify(testimonial));
  const approved = await (await request('/?lang=es')).text();
  assert.match(approved, /Esta experiencia permanece/);
  assert.match(approved, /Anónimo\/a/);
  assert.doesNotMatch(approved, /Persona Test/);
  assert.match(approved, /Original headline/);
  for (const lang of ['en', 'es']) {
    response = await request(`/api/share-email?lang=${lang}`, { emails: 'friend@example.com' });
    assert.equal(response.status, 200);
    const shared = emails.at(-1);
    assert.match(shared.subject, lang === 'es' ? /Petición sobre tareas/ : /homework petition/);
    assert.match(shared.text, lang === 'es' ? /Quizá le interese/ : /I thought you might/);
    assert.match(shared.html, lang === 'es' ? /Quizá le interese/ : /I thought you might/);
    assert.match(shared.text, lang === 'es' ? /http:\/\/localhost\/\?lang=es/ : /http:\/\/localhost\/\s*$/);
    if (lang === 'es') assert.doesNotMatch(shared.text + shared.html, /I thought you might|homework petition/);
  }
  for (const path of ['/api/sign?lang=es', '/api/testimonial?lang=es']) {
    response = await app.request(`http://localhost${path}`, { method: 'POST', body: 'not json' }, env);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'Solicitud inválida.');
    response = await app.request(`http://localhost${path}`, { method: 'POST', body: JSON.stringify(valid) }, { ...env, TURNSTILE_ENABLED: 'true' });
    assert.equal(response.status, 403);
    assert.match((await response.json()).error, /verificación/);
    kv.values.set('rl:192.0.2.1', '5');
    response = await app.request(`http://localhost${path}`, { method: 'POST', headers: { 'cf-connecting-ip': '192.0.2.1' }, body: JSON.stringify(valid) }, env);
    assert.equal(response.status, 429);
    assert.match((await response.json()).error, /Demasiados/);
  }
  console.log('Bilingual rendering, citation/data parity, script syntax, validation, signing, deduplication, moderation, and API feedback checks passed.');
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
