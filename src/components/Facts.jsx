import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Crumbs from './Crumbs.jsx'

// Small count-up that runs once when scrolled into view. Honors reduced-motion by
// snapping straight to the final value.
function CountUp({ to, suffix = '', duration = 1200 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const done = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done.current) return
      done.current = true
      if (reduce) { setVal(to); return }
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3) // ease-out cubic
        setVal(Math.round(eased * to))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [to, duration])
  return <span ref={ref}>{val}{suffix}</span>
}

// Every figure here is factual. Nothing invented about the nonprofit's reach.
export default function Facts() {
  return (
    <section className="section section--facts" aria-label="Sandwich Party Sunday by the numbers">
      <Crumbs variant={0} />
      <div className="wrap">
        <motion.div
          className="facts-grid"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="fact">
            <span className="fact__num"><CountUp to={2024} duration={1600} /></span>
            <span className="fact__label">Founded in the Summer of &rsquo;24</span>
          </div>
          <div className="fact">
            <span className="fact__num">501(c)(3)</span>
            <span className="fact__label">Registered nonprofit</span>
          </div>
          <div className="fact">
            <span className="fact__num"><CountUp to={6} suffix="+" /></span>
            <span className="fact__label">Local sponsors &amp; partners</span>
          </div>
          <div className="fact">
            <span className="fact__num">Every Sunday</span>
            <span className="fact__label">Rain or shine, 11 AM</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
