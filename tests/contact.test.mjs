// npm test. No email is sent: fetch is replaced in every test.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/contact.js'
import { CONTACT, handOff } from '../src/contact.js'

const good = { name: 'Sam Rivera', email: 'sam@example.com', phone: '', interest: 'contribute', message: 'I can help on Sunday.', elapsed: 9000, website: '' }
let sent, logs
beforeEach(() => {
  sent = []; logs = []
  process.env.RESEND_API_KEY = 'test'; process.env.CONTACT_TO = 'inbox@example.com'; delete process.env.CONTACT_FROM
  globalThis.fetch = async (url, o) => { sent.push({ ...JSON.parse(o.body), agent: o.headers['User-Agent'] }); return { ok: true, status: 200 } }
  console.error = (...a) => logs.push(a.join(' '))
})
async function post(body, { method = 'POST', headers = {} } = {}) {
  const res = { code: 0, h: {}, setHeader(k, v) { this.h[k] = v }, status(c) { this.code = c; return this }, json(b) { this.body = b; return this } }
  await handler({ method, headers: { 'content-type': 'application/json', host: 'sps.test', origin: 'https://sps.test', ...headers }, body }, res)
  return res
}

test('sends a valid message with reply-to set', async () => {
  const r = await post(good)
  assert.equal(r.code, 200); assert.equal(sent.length, 1); assert.equal(sent[0].reply_to, 'sam@example.com')
})
test('only the key is needed: messages go to the address on the site, from the default sender', async () => {
  delete process.env.CONTACT_TO
  assert.equal((await post(good)).code, 200)
  assert.deepEqual(sent[0].to, [CONTACT.email]); assert.match(sent[0].from, /onboarding@resend\.dev/); assert.ok(sent[0].agent)
})
test('a refusal says why without saying who, and a half-typed inbox is caught', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 403, json: async () => ({ name: 'validation_error', message: 'only to sam@example.com' }) })
  assert.deepEqual((await post(good)).body, { error: 'send', code: 403, reason: 'validation_error' })
  process.env.CONTACT_TO = 'someone'
  const r = await post(good); assert.equal(r.code, 503); assert.equal(r.body.error, 'inbox')
})
test('the ready-made message carries everything typed, safely encoded', () => {
  const m = handOff({ name: ' Ana & Co ', phone: '', message: 'Hi?\n100% yes #1 & more' }, 'Donate supplies')
  assert.equal(new URL(m.gmail).searchParams.get('body'), 'Hi?\n100% yes #1 & more\n\nAna & Co')
  assert.equal(new URL(m.gmail).searchParams.get('to'), CONTACT.email)
  assert.equal(new URL(m.mail).searchParams.get('subject'), 'SPS website: Donate supplies')
  assert.equal(new URL(m.text).searchParams.get('body'), 'Hi?\n100% yes #1 & more\n\nAna & Co')
})
test('rejects wrong method, type, size, origin and body', async () => {
  assert.equal((await post(good, { method: 'GET' })).code, 405)
  assert.equal((await post(good, { headers: { 'content-type': 'text/plain' } })).code, 415)
  assert.equal((await post(good, { headers: { 'content-length': '999999' } })).code, 413)
  assert.equal((await post(good, { headers: { origin: 'https://evil.test' } })).code, 403)
  assert.equal((await post(good, { headers: { origin: 'null' } })).code, 403)
  for (const b of [null, 'x', []]) assert.equal((await post(b)).code, 400)
  assert.equal(sent.length, 0)
})
test('honeypot and fast fills never send and never report success', async () => {
  assert.equal((await post({ ...good, website: 'spam' })).code, 400)
  for (const elapsed of [10, undefined, 'x']) assert.equal((await post({ ...good, elapsed })).code, 400)
  assert.equal(sent.length, 0)
})
test('returns an error for each bad field', async () => {
  const r = await post({ ...good, name: ' ', email: 'nope', phone: '123', interest: 'toString', message: 'x'.repeat(2001) })
  assert.equal(r.code, 422); assert.deepEqual(Object.keys(r.body.fields).sort(), ['email', 'interest', 'message', 'name', 'phone'])
  assert.equal((await post({ ...good, name: { a: 1 } })).code, 422)
})
test('escapes html and strips newlines from the subject', async () => {
  await post({ ...good, name: 'A\r\nBcc: x@y.co', message: '<script>alert(1)</script>' })
  assert.ok(!sent[0].html.includes('<script>')); assert.ok(!/[\r\n]/.test(sent[0].subject))
})
test('provider failure, network failure and missing setup are errors, with nothing personal logged', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 403, json: async () => ({ name: 'validation_error', message: 'only to sam@example.com' }) }); assert.equal((await post(good)).code, 502)
  assert.match(logs[0], /403 validation_error/)
  globalThis.fetch = async () => { throw new Error('sam@example.com') }; assert.equal((await post(good)).code, 502)
  delete process.env.RESEND_API_KEY; assert.equal((await post(good)).code, 503)
  assert.equal(logs.length, 3); assert.ok(!/sam|Sunday|Rivera/i.test(logs.join()))
})
