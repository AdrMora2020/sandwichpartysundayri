import { useEffect, useRef, useState } from 'react'
import { INTERESTS, LIMITS, MIN_FILL_MS, validate } from '../../shared/contact-rules.js'
import { CONTACT, formatPhone, handOff } from '../contact.js'
import { AlertIcon, CheckIcon, ExternalIcon, MailIcon, MessageIcon } from './Icons.jsx'

const EMPTY = { name: '', email: '', phone: '', message: '' }
const LABELS = { name: 'Name', email: 'Email', phone: 'Phone', interest: 'Interest', message: 'Message' }
const ORDER = ['name', 'email', 'phone', 'interest', 'message']

function Field({ id, label, hint, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={`f-${id}`}>{label}{hint && <span className="field__hint"> {hint}</span>}</label>
      {children}
      {error && <p className="field__error" id={`f-${id}-error`}><AlertIcon size={18} />{error}</p>}
    </div>
  )
}

// draft: a first line for the message, from "build your sandwich". It never replaces
// something the person typed themselves.
export default function ContactForm({ interest, setInterest, draft }) {
  const [data, setData] = useState(EMPTY)
  const [website, setWebsite] = useState('')
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | failed | sent
  const [attempt, setAttempt] = useState(0)
  const started = useRef(0)
  const summary = useRef(null)
  const failed = useRef(null)
  const done = useRef(null)
  const bad = ORDER.filter((k) => errors[k])
  const own = state === 'failed' && handOff(data, INTERESTS[interest])

  // Move focus to the result of a submit, whatever it was, and bring it on screen.
  // Safari focuses a message above the screen without scrolling to it, and it drops
  // a smooth scroll if the page changes height on the way, so this one is instant.
  useEffect(() => {
    if (!attempt) return
    const result = (state === 'sent' ? done : state === 'failed' ? failed : summary).current
    result?.focus({ preventScroll: true })
    result?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [attempt, state])

  const drafted = useRef('')
  useEffect(() => {
    if (!draft) return
    setData((d) => (d.message.trim() && d.message !== drafted.current ? d : { ...d, message: draft }))
    setErrors(({ message, ...rest }) => rest)
    drafted.current = draft
  }, [draft])

  const touch = () => { started.current ||= Date.now() }
  const clear = (k) => setErrors((e) => { if (!e[k]) return e; const { [k]: _, ...rest } = e; return rest })
  const bind = (k) => ({
    id: `f-${k}`, name: k, value: data[k], maxLength: LIMITS[k],
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `f-${k}-error` : undefined,
    onChange: (e) => { touch(); setData((d) => ({ ...d, [k]: e.target.value })); clear(k) },
  })

  async function submit(e) {
    e.preventDefault()
    if (state === 'sending') return
    const check = validate({ ...data, interest })
    setErrors(check.errors)
    if (!check.ok) { setState('idle'); setAttempt((n) => n + 1); return }

    setState('sending')
    const began = started.current || Date.now()
    // Autofill can beat the server's minimum time. Wait it out rather than fail a real person.
    const wait = MIN_FILL_MS + 200 - (Date.now() - began)
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    let next = 'failed'
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...check.values, website, elapsed: Date.now() - began }),
        signal: AbortSignal.timeout(15000),
      })
      const out = await res.json().catch(() => null)
      if (res.ok && out?.ok === true) next = 'sent'
      else if (res.status === 422 && out?.fields) { setErrors(out.fields); next = 'idle' }
    } catch { /* offline or timed out: shown as failed, nothing typed is lost */ }
    if (next === 'sent') { setData(EMPTY); setInterest(''); started.current = 0 }
    setState(next)
    setAttempt((n) => n + 1)
  }

  if (state === 'sent') {
    return (
      <div className="form form--sent" ref={done} tabIndex={-1} role="status">
        <span className="form__tick"><CheckIcon size={34} /></span>
        <h3>Your message was sent.</h3>
        <p>Thank you for reaching out. It is on its way to Lucas&rsquo;s inbox.</p>
        <button type="button" className="btn btn--line" onClick={() => { setState('idle'); setAttempt(0) }}>Send another message</button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate aria-labelledby="form-h">
      <h3 id="form-h">Tell us how you&rsquo;d like to help</h3>
      <p className="form__note">All fields are required unless marked optional. If you are under 13, please ask a parent or guardian to send this for you.</p>

      {bad.length > 0 && (
        <div className="notice" ref={summary} tabIndex={-1} role="alert">
          <p><strong>{bad.length === 1 ? 'One thing needs fixing' : `${bad.length} things need fixing`}</strong></p>
          <ul>{bad.map((k) => (
            <li key={k}><a href={`#f-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`f-${k}`).focus() }}>{LABELS[k]}: {errors[k]}</a></li>
          ))}</ul>
        </div>
      )}
      {state === 'failed' && (
        <div className="notice" ref={failed} tabIndex={-1} role="alert">
          <p><strong>Your message did not send from this page.</strong> Pick one of these and it opens with your message already written.</p>
          <div className="notice__ways">
            <a className="btn btn--grape" href={own.gmail} target="_blank" rel="noopener noreferrer"><ExternalIcon size={18} />Gmail<span className="sr-only"> (opens in a new tab)</span></a>
            <a className="btn btn--line" href={own.mail}><MailIcon size={18} />Mail app</a>
            <a className="btn btn--line" href={own.text}><MessageIcon size={18} />Text Lucas</a>
          </div>
          <p>Or reach Lucas directly:</p>
          <p className="notice__direct"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={`tel:+1${CONTACT.phone}`}>{formatPhone(CONTACT.phone)}</a></p>
        </div>
      )}

      <div className="form__pair">
        <Field id="name" label="Name" error={errors.name}><input type="text" autoComplete="name" autoCapitalize="words" enterKeyHint="next" required {...bind('name')} /></Field>
        <Field id="email" label="Email" error={errors.email}><input type="email" inputMode="email" autoComplete="email" enterKeyHint="next" required {...bind('email')} /></Field>
      </div>
      <div className="form__pair">
        <Field id="phone" label="Phone" hint="(optional)" error={errors.phone}><input type="tel" autoComplete="tel" enterKeyHint="next" {...bind('phone')} /></Field>
        <Field id="interest" label="I'm interested in" error={errors.interest}>
          <select id="f-interest" name="interest" required value={interest}
            aria-invalid={errors.interest ? true : undefined} aria-describedby={errors.interest ? 'f-interest-error' : undefined}
            onChange={(e) => { touch(); setInterest(e.target.value); clear('interest') }}>
            <option value="" disabled>Choose one</option>
            {Object.entries(INTERESTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      </div>
      <Field id="message" label="Message" error={errors.message}><textarea rows={5} required {...bind('message')} /></Field>

      {/* Honeypot: people never see or reach this, simple bots fill it in. */}
      <div className="form__trap" aria-hidden="true">
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="form__end">
        <button type="submit" className="btn btn--grape" aria-disabled={state === 'sending'}>
          {state === 'sending' && <span className="spinner" aria-hidden="true" />}
          {state === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p>We only use this to reply to you. See our <a href="/privacy">privacy policy</a>.</p>
      </div>
      <p className="sr-only" role="status">{state === 'sending' ? 'Sending your message' : ''}</p>
    </form>
  )
}
