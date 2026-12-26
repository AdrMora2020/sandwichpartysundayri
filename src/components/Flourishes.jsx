import { useEffect, useState } from 'react'
import { motion, useScroll, AnimatePresence } from 'framer-motion'
import { openContact } from '../contact.js'
import { HeartIcon } from './Icons.jsx'

// Reading-progress line, plus a heart button that opens the contact sheet once
// the hero is behind you. It steps aside near the form, contact and footer. Where the
// words run the full width it also stays away while you read down, and comes back with
// the menu bar when you scroll up, so it never sits on what you are reading.
export default function Flourishes() {
  const { scrollYProgress } = useScroll()
  const [show, setShow] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let up = false
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) >= 8) { up = y < last; last = y }
      const form = document.getElementById('form')?.getBoundingClientRect()
      const contact = document.getElementById('contact')?.getBoundingClientRect()
      const h = window.innerHeight
      const busy = (form && form.top < h && form.bottom > 0) || (contact && contact.top < h * 0.8)
      setShow(y > h * 2.4 && !busy && (up || window.innerWidth >= 1200))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <AnimatePresence>
        {show && (
          <motion.button type="button" className="heart-btn" onClick={openContact}
            aria-label="Contact Sandwich Party Sunday" aria-haspopup="dialog"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}>
            <HeartIcon size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
