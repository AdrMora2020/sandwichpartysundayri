import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { openContact } from '../contact.js'
import { HeartIcon } from './Icons.jsx'

// Thin reading-progress bar pinned to the top + a heart button that opens the
// contact sheet once you've scrolled past the hero (the sheet has "Back to top").
export default function Flourishes() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 1.2)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
      <AnimatePresence>
        {showTop && (
          <motion.button
            className="to-top"
            onClick={openContact}
            aria-label="Contact Sandwich Party Sunday"
            aria-haspopup="dialog"
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 10 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          >
            <HeartIcon size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
