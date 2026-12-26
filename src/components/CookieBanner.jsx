import { useEffect, useRef, useState } from 'react'
import { getConsent, onCookieSettings, setConsent } from '../consent.js'
import { returnFocus } from '../returnFocus.js'

// Not a modal: it never traps focus. On the home page it waits until the visitor
// has scrolled past the hero, so it can't sit on the hero buttons or message.
// Nothing is measured before a choice, so waiting is safe.
export default function CookieBanner({ home = true }) {
  const [choice, setChoice] = useState(getConsent)
  const [asked, setAsked] = useState(false)
  const [past, setPast] = useState(false)
  const box = useRef(null)
  const goBack = useRef(null)
  const show = asked || (!choice && past)

  useEffect(() => onCookieSettings(() => {
    goBack.current = returnFocus()
    setAsked(true)
    requestAnimationFrame(() => box.current?.focus())
  }), [])

  useEffect(() => {
    if (!home) setPast(true)
    if (!home || choice) return
    const hero = document.getElementById('top')
    const on = () => setPast(hero.getBoundingClientRect().bottom < window.innerHeight * 0.5)
    window.addEventListener('scroll', on, { passive: true })
    on()
    return () => window.removeEventListener('scroll', on)
  }, [home, choice])

  // Keeps focused controls from ending up underneath the banner.
  useEffect(() => {
    document.documentElement.classList.toggle('has-banner', show)
    return () => document.documentElement.classList.remove('has-banner')
  }, [show])

  if (!show) return null
  const pick = (v) => {
    setConsent(v); setChoice(v); setAsked(false)
    goBack.current?.()
    goBack.current = null
  }
  return (
    <section className="cookies" aria-labelledby="cookies-h" ref={box} tabIndex={-1}>
      <div>
        <h2 id="cookies-h">May we count visits?</h2>
        <p>We&rsquo;d like to use Vercel Web Analytics to see which pages get read. It doesn&rsquo;t use cookies. We save your answer in this browser. <a href="/privacy#analytics">Details</a></p>
        {choice && <p>Your current choice: {choice}.</p>}
      </div>
      <div className="cookies__row">
        <button type="button" className="btn btn--punch" onClick={() => pick('accepted')}>Accept</button>
        <button type="button" className="btn btn--punch" onClick={() => pick('declined')}>Decline</button>
      </div>
    </section>
  )
}
