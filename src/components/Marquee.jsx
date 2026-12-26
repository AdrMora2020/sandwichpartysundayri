import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { STEPS } from '../content.js'
import { HeartIcon } from './Icons.jsx'

// The four-step story on a ribbon. It moves only when the visitor scrolls, so
// there is nothing to pause and nothing running in the background.
const strip = [...STEPS, ...STEPS, ...STEPS, ...STEPS]
export default function Marquee() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-32%'])
  return (
    <div className="marquee" aria-hidden="true" ref={ref}>
      <motion.div className="marquee__track" style={{ x }}>
        {strip.map((s, i) => <span key={i}>{s.title}<HeartIcon size={18} /></span>)}
      </motion.div>
    </div>
  )
}
