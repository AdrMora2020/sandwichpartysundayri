// POST /api/contact: checks the "Get involved" form and emails it through Resend.
//
// Environment variables (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY  required
//   CONTACT_TO      optional, the inbox that receives messages. Without it they go
//                   to the address the site shows, in src/contact.js
//   CONTACT_FROM    optional, e.g. "SPS Website <hello@sandwichpartysundayri.com>".
//                   Needs a domain verified in Resend. The default sender only
//                   delivers to the Resend account's own email address.
//
// Rate limiting is a Vercel Firewall rule on this path, not code: serverless
// instances don't share memory, so a counter here would not hold. See README.
// Never log what people typed. Only status codes go to the logs.
import { INTERESTS, MIN_FILL_MS, validate } from '../shared/contact-rules.js'
import { CONTACT } from '../src/contact.js'

const MAX_BODY = 12_000
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const oneLine = (s) => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method' })
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).json({ error: 'type' })
  if (Number(req.headers['content-length'] || 0) > MAX_BODY) return res.status(413).json({ error: 'size' })

  // Browsers always send Origin on a cross-site POST. Only our own pages may use this.
  const { origin, host } = req.headers
  if (origin) {
    let from = ''
    try { from = new URL(origin).host } catch { /* opaque origin, rejected below */ }
    if (from !== host) return res.status(403).json({ error: 'origin' })
  }

  let body
  try { body = req.body } catch { body = null } // Vercel throws here on malformed JSON
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ error: 'body' })

  // Honeypot and minimum fill time. A real person who trips one sees an error with
  // Lucas's email and phone, never a false "sent".
  if (body.website) return res.status(400).json({ error: 'rejected' })
  if (!(Number(body.elapsed) >= MIN_FILL_MS)) return res.status(400).json({ error: 'too-fast' })

  const { values, errors, ok } = validate(body)
  if (!ok) return res.status(422).json({ error: 'fields', fields: errors })

  const key = process.env.RESEND_API_KEY?.trim()
  const to = process.env.CONTACT_TO?.trim() || CONTACT.email
  if (!key) {
    console.error('contact: RESEND_API_KEY is not set')
    return res.status(503).json({ error: 'unavailable' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    console.error('contact: CONTACT_TO is not a full email address')
    return res.status(503).json({ error: 'inbox' })
  }

  const interest = INTERESTS[values.interest]
  const rows = [['Name', oneLine(values.name)], ['Email', values.email], ['Phone', oneLine(values.phone) || 'Not given'], ['Interest', interest]]
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'sps-website/1.0' }, // Resend turns away requests without a User-Agent
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from: process.env.CONTACT_FROM?.trim() || 'SPS Website <onboarding@resend.dev>',
        to: [to],
        reply_to: values.email,
        subject: oneLine(`SPS website: ${interest}, from ${values.name}`),
        text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${values.message}\n`,
        html: `${rows.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('')}<p style="white-space:pre-wrap">${esc(values.message)}</p>`,
      }),
    })
    if (!r.ok) {
      // Resend's short name for the problem. Its longer message can hold an email address, so that stays out.
      const { name } = (await r.json().catch(() => null)) ?? {}
      const reason = /^[a-z_]+$/.test(name) ? name : ''
      console.error('contact: resend status', r.status, reason)
      return res.status(502).json({ error: 'send', code: r.status, reason })
    }
  } catch (e) {
    console.error('contact: resend request failed', e?.name)
    return res.status(502).json({ error: 'network' })
  }
  return res.status(200).json({ ok: true })
}
