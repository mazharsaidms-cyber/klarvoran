import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

// Dedicated local production process. Empty provider settings prevent real mail
// or webhook delivery, even if a developer has configured local credentials.
const base = 'http://127.0.0.1:3092';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3092'], {
  env: { ...process.env, RESEND_API_KEY: '', FORM_WEBHOOK_URL: '', PORTAL_EMAIL_ENABLED: 'false', NODE_ENV: 'production' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverErrors = '';
server.stderr.on('data', data => { serverErrors += data.toString(); });

try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Local security test server did not start')), 15_000);
    server.once('error', error => { clearTimeout(timer); reject(error); });
    server.once('exit', code => { clearTimeout(timer); reject(new Error(`Server exited: ${code}`)); });
    server.stdout.on('data', data => {
      if (data.toString().includes('Ready')) { clearTimeout(timer); resolve(); }
    });
  });

  const home = await fetch(base);
  assert.equal(home.status, 200);
  for (const [name, value] of [
    ['x-content-type-options', 'nosniff'], ['x-frame-options', 'DENY'],
    ['referrer-policy', 'strict-origin-when-cross-origin'],
  ]) assert.equal(home.headers.get(name), value, name);
  const csp = home.headers.get('content-security-policy');
  for (const directive of ["form-action 'self'", "frame-ancestors 'none'", "object-src 'none'", "script-src-attr 'none'"]) {
    assert.ok(csp.includes(directive), directive);
  }
  assert.equal(home.headers.get('x-powered-by'), null);
  assert.ok(home.headers.get('strict-transport-security'));
  assert.ok(home.headers.get('permissions-policy'));
  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce, 'CSP has a per-request nonce');
  assert.ok(!csp.split(';').find(value => value.trim().startsWith('script-src ')).includes("'unsafe-inline'"));
  for (const script of new JSDOM(await home.text()).window.document.scripts) {
    assert.equal(script.nonce, nonce, 'every initial script carries the response nonce');
  }
  const second = await fetch(base, { headers: { 'x-nonce': 'caller-chosen-nonce', 'content-security-policy': "script-src 'unsafe-inline'" } });
  const secondNonce = second.headers.get('content-security-policy').match(/'nonce-([^']+)'/)?.[1];
  assert.ok(secondNonce && secondNonce !== nonce && secondNonce !== 'caller-chosen-nonce');
  assert.match(second.headers.get('cache-control') ?? '', /no-store/);


  const notFound = await fetch(`${base}/audit-nonexistent-page`);
  assert.equal(notFound.status, 404);
  assert.match(await notFound.text(), /noindex/);
  for (const [from, to] of [['/coaching-angebot', '/avgs'], ['/ablauf', '/avgs'], ['/ueber-den-coach', '/ueber-uns#gruender']]) {
    const response = await fetch(base + from, { redirect: 'manual' });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), to);
  }
  console.log('OK: security headers, 404/noindex and permanent redirects');

  for (const path of ['/teilnehmer', '/teilnehmer/datenschutz', '/coach']) {
    const response = await fetch(base + path, { redirect: 'manual' });
    assert.equal(response.status, 200, `${path}: available without ChatGPT redirect`);
    assert.match(response.headers.get('cache-control') ?? '', /private.*no-store/);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/);
    const html = await response.text();
    if (path === '/teilnehmer') {
      assert.match(html, /type="email"/, `${path}: email login field is rendered`);
      assert.match(html, /name="email"/, `${path}: email field has its submission name`);
      assert.match(html, /Code anfordern/, `${path}: one-time-code login is offered`);
    }
    if (path === '/teilnehmer/datenschutz') {
      assert.match(html, /Datenschutzinformation/, `${path}: privacy information is rendered`);
      assert.match(html, /sechsstelligen Code per E-Mail/, `${path}: email code use is explained`);
    }
  }
  for (const [path, init] of [
    ['/api/teilnehmer/me', {}],
    ['/api/teilnehmer/auth/sign-in/email-otp', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://www.klarvoran.de' }, body: JSON.stringify({ email: 'audit@example.invalid', otp: '123456' }) }],
    ['/api/teilnehmer/mail', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }],
  ]) {
    const response = await fetch(base + path, { ...init, redirect: 'manual' });
    assert.equal(response.status, 503, `${path}: incomplete setup stays closed`);
    assert.equal(response.headers.get('location'), null);
    assert.match(response.headers.get('cache-control') ?? '', /private.*no-store/);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(typeof (await response.json()).error, 'string');
  }
  console.log('OK: participant pages need no ChatGPT login; API and mail stay closed until connected');

  const manifest = JSON.parse(await readFile('.next/server/server-reference-manifest.json', 'utf8'));
  const samples = [
    { route: '/kontakt', action: 'submitContactForm', fields: { name: 'Audit Test', email: 'audit@example.test', message: 'Lokaler Test ohne Versand.', formality: 'informal' } },
    { route: '/termin', action: 'submitAppointmentRequest', fields: { name: 'Audit Test', email: 'audit@example.test', format: 'unsicher', hasAvgs: 'unsicher' } },
    { route: '/avgs', action: 'submitAvgsCheck', fields: { name: 'Audit Test', email: 'audit@example.test', status: 'unsicher', traeger: 'andere_unsicher', anliegen: 'anderes', format: 'unsicher' } },
  ];
  async function post(sample, fields, origin = base) {
    const entry = Object.entries(manifest.node).find(([, action]) => action.exportedName === sample.action);
    assert.ok(entry, `${sample.action}: compiled action exists`);
    const data = new FormData();
    for (const [key, value] of Object.entries(fields)) data.set(`_1_${key}`, value);
    // The streamed decoder resolves referenced fields as the root arrives.
    data.set('0', JSON.stringify([{ status: 'idle', message: '' }, '$K1']));
    const response = await fetch(base + sample.route, {
      method: 'POST',
      headers: { 'Next-Action': entry[0], Origin: origin, Accept: 'text/x-component' },
      body: data,
    });
    return { status: response.status, body: await response.text() };
  }
  for (const sample of samples) {
    const crossOrigin = await post(sample, sample.fields, 'https://untrusted.example');
    assert.ok(crossOrigin.status >= 400, `${sample.route}: foreign Origin rejected`);
    const bot = await post(sample, { ...sample.fields, website: 'bot.example' });
    assert.match(bot.body, /"status":"success"/, `${sample.route}: honeypot silently acknowledged`);
    const failedDelivery = await post(sample, sample.fields);
    assert.match(failedDelivery.body, /"status":"error"/, `${sample.route}: no fake production success`);
    const invalid = await post(sample, { ...sample.fields, email: 'invalid' });
    assert.match(invalid.body, /"fieldErrors":\{"email":/, `${sample.route}: server validation`);
    let blocked;
    for (let attempt = 0; attempt < 3; attempt++) blocked = await post(sample, { ...sample.fields, email: 'invalid' });
    assert.match(blocked.body, /"status":"rate-limited"/, `${sample.route}: repeated requests blocked`);
    console.log(`OK ${sample.route}: Origin rejection, honeypot, delivery failure, validation, rate limit`);
  }
  const oversized = await post(samples[0], { ...samples[0].fields, message: 'x'.repeat(128_000) });
  assert.ok(oversized.status >= 400, 'Oversized body rejected before processing');
  console.log('OK: oversized POST rejected; no email or webhook was sent');
} catch (error) {
  if (serverErrors) process.stderr.write(serverErrors);
  throw error;
} finally {
  server.kill('SIGTERM');
}

