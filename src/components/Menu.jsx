import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { instagramUrl, openContact } from '../contact.js'
import { NAV, STRIPE_URL, SUNDAY } from '../content.js'
import Edge from './Edge.jsx'
import { HeartIcon, PinIcon, XIcon } from './Icons.jsx'

// The side of a sandwich: a soft, uneven edge running down, drawn at full size and never stretched.
function side(seed, out, sway, far = 80) {
  const x = (i) => (out - sway * (0.6 * Math.sin(i * 2.4 + seed) + 0.4 * Math.sin(i * 5.1 + seed * 3))).toFixed(1)
  let d = `M${far} 0H${x(0)}`
  for (let i = 1; i <= 44; i++) d += `C${x(i - 1)} ${i * 58 - 29} ${x(i)} ${i * 58 - 29} ${x(i)} ${i * 58}`
  return `${d}H${far}Z`
}
// Back to front. They sit behind the bread and squeeze out as it lands.
const FILLINGS = [
  { name: 'jelly', d: side(1.1, 16, 12), from: 34, spring: { type: 'spring', stiffness: 210, damping: 13, delay: 0.13 } },
  { name: 'pb', d: side(4.2, 34, 7), from: 22, spring: { type: 'spring', stiffness: 260, damping: 16, delay: 0.09 } },
]
const BREAD = `path("${side(2.6, 9, 5, 900)}")` // the panel is cut to this shape

const SMEAR = 'M5 16C22 4 48 11 76 7S142 3 168 8S199 13 195 28S200 50 178 53S126 50 98 55S44 52 24 54S1 48 6 36S-2 24 5 16Z'

function Item({ link, now, href, onFollow }) {
  return (
    <li>
      <a href={href(link.id)} className={now === link.id ? 'is-here' : undefined} aria-current={now === link.id ? 'location' : undefined} onClick={(e) => onFollow(e, link.id)}>
        <svg className="menu__smear" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d={SMEAR} /></svg>
        <span>{link.label}</span>
        {now === link.id && <HeartIcon size={18} />}
      </a>
    </li>
  )
}

// now: the section the visitor is reading, so the menu can show where they are.
export default function Menu({ panel, now, href, onFollow, onClose }) {
  const [finger] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const calm = useReducedMotion()
  const down = useRef(null)
  const part = { now, href, onFollow }
  // Only the backdrop fades. A panel that fades while it slides lets the page show through its words.
  const slide = calm
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } }
    : { initial: { x: '112%' }, animate: { x: 0 }, exit: { x: '112%', transition: { duration: 0.2, ease: [0.4, 0, 0.7, 0.4] } }, transition: { type: 'spring', stiffness: 380, damping: 40 } }
  // Android sometimes takes a quick sideways swipe for a scroll and cancels the drag. It still says
  // where the finger lifted, so the swipe closes the menu either way.
  const touch = {
    onTouchStart: ({ touches: [t, second] }) => { down.current = second ? null : t },
    onTouchEnd: ({ changedTouches: [t] }) => {
      const x = down.current ? t.clientX - down.current.clientX : 0
      if (x > 90 && x > 2 * Math.abs(t.clientY - down.current.clientY)) onClose()
    },
  }
  return (
    <div className="menu-root">
      <motion.div className="scrim" onClick={onClose} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.div className="menu" ref={panel} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} {...slide} {...touch}
        drag={finger ? 'x' : false} dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 1 }}
        onDragEnd={(_, { offset, velocity }) => { if (offset.x > 90 || (offset.x > 20 && velocity.x > 350)) onClose() }}>
        <svg className="menu__side" width="80" height="2560" viewBox="0 0 80 2560" aria-hidden="true">
          {FILLINGS.map((f) => <motion.path key={f.name} className={`menu__${f.name}`} d={f.d} initial={{ x: f.from }} animate={{ x: 0 }} transition={f.spring} />)}
        </svg>
        <div className="menu__page" style={{ clipPath: BREAD }}>
          <div className="menu__head">
            <a href={href('top')} className="menu__brand" onClick={(e) => onFollow(e, 'top')}><img src="/logo/heart-96.webp" alt="" width="96" height="90" />Sandwich Party Sunday</a>
            <button type="button" className="icon-btn" data-autofocus aria-label="Close menu" onClick={onClose}><XIcon /></button>
          </div>
          <nav aria-label="All sections">
            <ul className="menu__main" role="list">{NAV.filter((l) => l.bar).map((l) => <Item key={l.id} link={l} {...part} />)}</ul>
            <ul className="menu__more" role="list">{NAV.filter((l) => !l.bar).map((l) => <Item key={l.id} link={l} {...part} />)}</ul>
          </nav>
          <div className="menu__foot">
            <Edge seed={1.7} />
            <img className="menu__lunch" src="/logo/lunch-480.webp" width="480" height="408" alt="" draggable="false" />
            <p className="menu__when">{SUNDAY.when}</p>
            <p className="menu__where"><PinIcon size={20} />{SUNDAY.where}</p>
            <div className="menu__do">
              <a className="btn btn--punch" href={href('sunday')} onClick={(e) => onFollow(e, 'sunday')}>Join us Sunday</a>
              <a className="btn btn--line" href={STRIPE_URL} target="_blank" rel="noopener noreferrer">Donate<span className="sr-only"> (opens Stripe in a new tab)</span></a>
            </div>
            <div className="menu__reach">
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram<span className="sr-only"> (opens in a new tab)</span></a>
              <button type="button" onClick={() => { onClose(); setTimeout(openContact, 60) }}>Email or phone</button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
