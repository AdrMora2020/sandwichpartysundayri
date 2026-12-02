import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { instagramUrl, openContact } from '../contact.js'

const LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'About SPS', href: '#about-sps' },
  { label: 'Meet the Founder', href: '#founder' },
  { label: 'The Science', href: '#science' },
  { label: 'Where & When', href: '#where' },
  { label: 'Our Vision', href: '#vision' },
  { label: 'Donate & Volunteer', href: '#donate' },
  { label: 'Connect', href: '#connect' },
]

const listVariants = {
  open: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
  closed: {},
}
const itemVariants = {
  open: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 320, damping: 26 } },
  closed: { opacity: 0, x: 24 },
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="nav__brand">
          <img src="/logo/heart-full.png" alt="" aria-hidden="true" />
          <span className="nav__full">Sandwich Party Sunday</span>
          <span className="nav__short" aria-hidden="true">SPS</span>
        </a>
        <button className="nav__toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--cream)" strokeWidth="2.4" strokeLinecap="round">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="drawer-backdrop"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.aside
              className="drawer"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              role="dialog"
              aria-label="Menu"
            >
              <div className="drawer__head">
                <div className="drawer__brand">
                  <img src="/logo/heart-full.png" alt="" aria-hidden="true" />
                  <span>Sandwich Party<br />Sunday</span>
                </div>
                <button className="drawer__close" aria-label="Close menu" onClick={() => setOpen(false)}>×</button>
              </div>

              <motion.ul className="drawer__nav" variants={listVariants} initial="closed" animate="open">
                {LINKS.map((l) => (
                  <motion.li key={l.href} variants={itemVariants}>
                    <a href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
                  </motion.li>
                ))}
              </motion.ul>

              <div className="drawer__foot">
                <a className="drawer__donate" href="https://buy.stripe.com/5kQbJ1axX3aa277bDm9sk04" target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Donate ♥</a>
                <div className="drawer__socials">
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
                  <a href="#connect" onClick={(e) => { e.preventDefault(); setOpen(false); openContact() }}>Email &amp; phone</a>
                </div>
              </div>

              <div className="drawer__watermark" aria-hidden="true" />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
