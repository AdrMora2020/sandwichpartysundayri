import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CONTACT, instagramUrl, gmailComposeUrl, formatPhone, copyText } from '../contact.js'
import {
  MailIcon, PhoneIcon, MessageIcon, InstagramIcon, CopyIcon, CheckIcon, XIcon, ArrowUpIcon, ExternalIcon,
} from './Icons.jsx'

/* Copy button that flips to a check + "Copied" for a moment */
export function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1800)
    return () => clearTimeout(t)
  }, [done])
  return (
    <button type="button" className={`chip${done ? ' is-done' : ''}`}
      onClick={async () => setDone(await copyText(text))}
      aria-label={done ? 'Copied' : `${label} ${text}`}>
      {done ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      <span aria-live="polite">{done ? 'Copied' : label}</span>
    </button>
  )
}

/* The contact cards, shared by the Connect section and the pop-up sheet */
export function ContactCards({ compact = false }) {
  const phone = CONTACT.phone && formatPhone(CONTACT.phone)
  return (
    <div className={`contact-cards${compact ? ' contact-cards--compact' : ''}`}>
      <div className="contact-card">
        <span className="contact-card__icon contact-card__icon--grape"><MailIcon /></span>
        <div className="contact-card__body">
          <span className="contact-card__label">Email</span>
          <span className="contact-card__value">{CONTACT.email}</span>
          <div className="contact-card__actions">
            <CopyButton text={CONTACT.email} />
            <a className="chip" href={gmailComposeUrl} target="_blank" rel="noopener noreferrer">
              <ExternalIcon size={16} /><span>Gmail</span>
            </a>
            <a className="chip" href={`mailto:${CONTACT.email}`}><MailIcon size={16} /><span>Mail app</span></a>
          </div>
        </div>
      </div>

      {phone && (
        <div className="contact-card">
          <span className="contact-card__icon contact-card__icon--pb"><PhoneIcon /></span>
          <div className="contact-card__body">
            <span className="contact-card__label">Phone</span>
            <span className="contact-card__value">{phone}</span>
            <div className="contact-card__actions">
              <a className="chip" href={`tel:+1${CONTACT.phone.replace(/\D/g, '').slice(-10)}`}><PhoneIcon size={16} /><span>Call</span></a>
              <a className="chip" href={`sms:+1${CONTACT.phone.replace(/\D/g, '').slice(-10)}`}><MessageIcon size={16} /><span>Text</span></a>
              <CopyButton text={phone} />
            </div>
          </div>
        </div>
      )}

      <a className="contact-card contact-card--link" href={instagramUrl} target="_blank" rel="noopener noreferrer">
        <span className="contact-card__icon contact-card__icon--punch"><InstagramIcon /></span>
        <div className="contact-card__body">
          <span className="contact-card__label">Instagram</span>
          <span className="contact-card__value">@{CONTACT.instagram}</span>
        </div>
        <ExternalIcon size={18} className="contact-card__go" />
      </a>
    </div>
  )
}

/* Pop-up: bottom sheet on phones, centred card on larger screens.
   Opened by any openContact() call (navbar, footer, corner heart). */
export default function ContactSheet() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const lastFocus = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const onOpen = () => { lastFocus.current = document.activeElement; setOpen(true) }
    window.addEventListener('sps:contact', onOpen)
    return () => window.removeEventListener('sps:contact', onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      lastFocus.current?.focus?.()
    }
  }, [open])

  const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 699px)').matches
  const panelMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : isPhone
      ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
      : { initial: { opacity: 0, y: 20, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12, scale: 0.98 } }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet-root" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}>
          <div className="sheet-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
          <motion.div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"
            {...panelMotion}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            drag={isPhone && !reduce ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 90 || info.velocity.y > 500) setOpen(false) }}>
            <span className="sheet__grab" aria-hidden="true" />
            <div className="sheet__head">
              <div>
                <span className="sheet__kicker">Say hello</span>
                <h2 id="sheet-title" className="sheet__title">Get in touch with SPS</h2>
              </div>
              <button ref={closeRef} type="button" className="sheet__close" onClick={() => setOpen(false)} aria-label="Close">
                <XIcon />
              </button>
            </div>
            <p className="sheet__lead">Want to volunteer, donate, or just say hi? Reach out any way you like.</p>
            <ContactCards compact />
            <button type="button" className="sheet__top"
              onClick={() => { setOpen(false); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) }}>
              <ArrowUpIcon size={16} /> Back to top
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
