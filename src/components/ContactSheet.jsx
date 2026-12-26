import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useReducedMotion } from 'framer-motion'
import { CONTACT, instagramUrl, gmailComposeUrl, formatPhone, copyText } from '../contact.js'
import {
  MailIcon, PhoneIcon, MessageIcon, InstagramIcon, CopyIcon, CheckIcon, XIcon, ArrowUpIcon, ExternalIcon,
} from './Icons.jsx'
import { goTo } from '../scrollTo.js'
import useDialog from './useDialog.js'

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
      aria-label={`${label} ${text}`}>
      {done ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      <span>{done ? 'Copied' : label}</span>
      <span className="sr-only" role="status">{done ? 'Copied' : ''}</span>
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
              <ExternalIcon size={16} /><span>Gmail</span><span className="sr-only"> (opens in a new tab)</span>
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
          <span className="contact-card__value">@{CONTACT.instagram}</span><span className="sr-only"> (opens in a new tab)</span>
        </div>
        <ExternalIcon size={18} className="contact-card__go" />
      </a>
    </div>
  )
}

// Leaving is quicker than arriving, and nothing invisible stays on top of the page.
const LEAVE = { duration: 0.2, ease: [0.22, 1, 0.36, 1] }

/* Pop-up: bottom sheet on phones, centred card on larger screens.
   Opened by any openContact() call (navbar, footer, corner heart). */
export default function ContactSheet() {
  const [open, setOpen] = useState(false)
  const { panel, skipReturn } = useDialog(open, () => setOpen(false))
  const reduce = useReducedMotion()
  const grip = useDragControls()
  const grabbed = useRef(0)
  const dim = useMotionValue(1) // the backdrop clears as the sheet is pulled down

  useEffect(() => {
    const onOpen = () => { dim.set(1); setOpen(true) }
    window.addEventListener('sps:contact', onOpen)
    return () => window.removeEventListener('sps:contact', onOpen)
  }, [dim])

  const toTop = () => {
    skipReturn.current = true
    setOpen(false)
    // wait for the scroll lock to lift
    requestAnimationFrame(() => requestAnimationFrame(() => goTo('top') || goTo('main')))
  }

  const isPhone = typeof window !== 'undefined' && window.matchMedia('(max-width: 699px)').matches
  const panelMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : isPhone
      ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%', transition: LEAVE } }
      : { initial: { opacity: 0, y: 20, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12, scale: 0.98, transition: LEAVE } }

  return (
    <AnimatePresence>
      {open && (
        <div className="sheet-root" key="sheet">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <motion.div className="scrim" style={{ opacity: dim }} onClick={() => setOpen(false)} aria-hidden="true" />
          </motion.div>
          <motion.div className="sheet" ref={panel} role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1}
            {...panelMotion}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }} // no bounce: with one, it can stop 2px short
            drag={isPhone ? 'y' : false} dragControls={grip} dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 1 }}
            onDrag={(_, info) => dim.set(1 - Math.min(0.8, Math.max(0, info.offset.y) / 500))}
            onDragEnd={(_, { offset, velocity }) => {
              // Quick flicks read too slow in the library, so the average speed counts as well.
              const average = (offset.y / (performance.now() - grabbed.current)) * 1000
              if (offset.y > 90 || Math.max(velocity.y, average) > 350) setOpen(false)
              else animate(dim, 1, { duration: 0.2 })
            }}>
            {/* Only this bar drags the sheet. The rest has to scroll on small phones. */}
            <div className="sheet__bar" onPointerDown={(e) => {
              if (e.target.closest('button')) return
              grabbed.current = performance.now()
              grip.start(e)
            }}>
              <span className="sheet__grab" aria-hidden="true" />
              <div className="sheet__head">
                <h2 id="sheet-title" className="sheet__title">Get in touch with SPS</h2>
                <button data-autofocus type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                  <XIcon />
                </button>
              </div>
            </div>
            <p className="sheet__lead">Want to volunteer, donate, or just say hi? Reach out any way you like.</p>
            <ContactCards compact />
            <button type="button" className="sheet__top" onClick={toTop}>
              <ArrowUpIcon size={16} /> Back to top
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
