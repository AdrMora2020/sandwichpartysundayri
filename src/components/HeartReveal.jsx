import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform, useMotionValue, useMotionTemplate } from 'framer-motion'
import HeartHalf from './HeartHalf.jsx'

// Floating PB&J "crumbs" that fill the empty space — idle float (inner) + scroll parallax (outer).
const CRUMBS = [
  // --- left column ---
  { x: '8%',  y: '20%', s: 26, col: 'var(--pb)',    o: 0.5, drift: -120, dur: 6 },
  { x: '14%', y: '64%', s: 16, col: 'var(--grape)', o: 0.4, drift: -180, dur: 7 },
  { x: '6%',  y: '46%', s: 12, col: 'var(--crust)', o: 0.5, drift: -90,  dur: 5.5 },
  { x: '20%', y: '82%', s: 20, col: 'var(--pb-light)', o: 0.45, drift: -150, dur: 8 },
  { x: '24%', y: '12%', s: 14, col: 'var(--grape-light)', o: 0.4, drift: -110, dur: 6.5 },
  { x: '3%',  y: '32%', s: 10, col: 'var(--grape)', o: 0.4, drift: -100, dur: 6.7 },
  { x: '17%', y: '38%', s: 13, col: 'var(--pb)',    o: 0.42, drift: -130, dur: 7.3 },
  { x: '11%', y: '88%', s: 11, col: 'var(--crust)', o: 0.4, drift: -120, dur: 6.1 },
  { x: '4%',  y: '72%', s: 14, col: 'var(--pb-light)', o: 0.42, drift: -160, dur: 8.4 },
  { x: '22%', y: '54%', s: 9,  col: 'var(--grape-light)', o: 0.34, drift: -110, dur: 5.9 },
  { x: '2%',  y: '8%',  s: 12, col: 'var(--pb)',    o: 0.38, drift: -90,  dur: 7 },
  // --- right column ---
  { x: '88%', y: '24%', s: 24, col: 'var(--grape)', o: 0.5, drift: -140, dur: 6 },
  { x: '82%', y: '60%', s: 16, col: 'var(--pb)',    o: 0.45, drift: -170, dur: 7.5 },
  { x: '93%', y: '44%', s: 12, col: 'var(--crust)', o: 0.5, drift: -100, dur: 5 },
  { x: '78%', y: '82%', s: 20, col: 'var(--grape-light)', o: 0.4, drift: -160, dur: 8.5 },
  { x: '74%', y: '14%', s: 13, col: 'var(--pb-light)', o: 0.4, drift: -120, dur: 6.2 },
  { x: '96%', y: '64%', s: 11, col: 'var(--pb)',    o: 0.42, drift: -110, dur: 6.6 },
  { x: '84%', y: '38%', s: 14, col: 'var(--pb-light)', o: 0.4, drift: -140, dur: 7.8 },
  { x: '97%', y: '20%', s: 9,  col: 'var(--grape-light)', o: 0.36, drift: -100, dur: 6.3 },
  { x: '90%', y: '88%', s: 12, col: 'var(--crust)', o: 0.42, drift: -150, dur: 8.1 },
  { x: '79%', y: '46%', s: 10, col: 'var(--grape)', o: 0.34, drift: -120, dur: 5.7 },
  { x: '98%', y: '80%', s: 13, col: 'var(--pb)',    o: 0.4, drift: -130, dur: 7.2 },
  // --- top & bottom bands ---
  { x: '46%', y: '8%',  s: 14, col: 'var(--crust)', o: 0.35, drift: -130, dur: 7 },
  { x: '52%', y: '92%', s: 18, col: 'var(--pb)',    o: 0.4, drift: -150, dur: 6.8 },
  { x: '38%', y: '5%',  s: 10, col: 'var(--grape-light)', o: 0.32, drift: -110, dur: 7.4 },
  { x: '60%', y: '6%',  s: 12, col: 'var(--pb-light)', o: 0.34, drift: -120, dur: 6.9 },
  { x: '42%', y: '94%', s: 11, col: 'var(--crust)', o: 0.34, drift: -140, dur: 7.7 },
  { x: '62%', y: '90%', s: 13, col: 'var(--grape)', o: 0.34, drift: -130, dur: 8.3 },
  // --- flanking the heart (faint, close in) ---
  { x: '33%', y: '30%', s: 8,  col: 'var(--grape-light)', o: 0.26, drift: -100, dur: 7.6 },
  { x: '64%', y: '34%', s: 9,  col: 'var(--pb-light)', o: 0.28, drift: -120, dur: 6.4 },
  { x: '30%', y: '70%', s: 10, col: 'var(--crust)', o: 0.28, drift: -140, dur: 8.2 },
  { x: '68%', y: '74%', s: 8,  col: 'var(--grape)', o: 0.26, drift: -110, dur: 7.1 },
  { x: '28%', y: '50%', s: 7,  col: 'var(--pb)',    o: 0.24, drift: -90,  dur: 6.5 },
  { x: '70%', y: '52%', s: 7,  col: 'var(--grape-light)', o: 0.24, drift: -100, dur: 7.9 },
  { x: '36%', y: '84%', s: 8,  col: 'var(--pb-light)', o: 0.26, drift: -120, dur: 6.7 },
  { x: '66%', y: '20%', s: 8,  col: 'var(--crust)', o: 0.26, drift: -110, dur: 7.3 },
]

function Crumb({ p, c }) {
  const y = useTransform(p, [0, 1], [0, c.drift])
  const opacity = useTransform(p, [0, 0.55, 1], [c.o, c.o * 0.5, 0])
  return (
    <motion.div className="crumb-wrap" style={{ left: c.x, top: c.y, y, opacity }}>
      <motion.span
        className="crumb"
        style={{ width: c.s, height: c.s, background: c.col }}
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: c.dur, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

export default function HeartReveal() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 })

  // ---- mouse-follow 3D tilt (the "alive" feel) ----
  const tiltX = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 })
  const tiltY = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 })
  const onMove = (e) => {
    const nx = e.clientX / window.innerWidth - 0.5
    const ny = e.clientY / window.innerHeight - 0.5
    tiltY.set(nx * 14)   // rotateY follows horizontal mouse
    tiltX.set(ny * -10)  // rotateX follows vertical mouse
  }
  const onLeave = () => { tiltX.set(0); tiltY.set(0) }

  // ---- scroll-driven tear-open ----
  const leftX = useTransform(p, [0, 0.55], [0, -94])
  const rightX = useTransform(p, [0, 0.55], [0, 94])
  const leftRot = useTransform(p, [0, 0.55], [0, -14])
  const rightRot = useTransform(p, [0, 0.55], [0, 14])
  const halfOpacity = useTransform(p, [0.42, 0.68], [1, 0])
  const halfBlurPx = useTransform(p, [0.42, 0.68], [0, 6])
  const halfBlur = useMotionTemplate`blur(${halfBlurPx}px)`
  const leftTransform = useMotionTemplate`translateX(${leftX}%) rotate(${leftRot}deg)`
  const rightTransform = useMotionTemplate`translateX(${rightX}%) rotate(${rightRot}deg)`

  const titleOpacity = useTransform(p, [0.26, 0.5], [0, 1])
  const titleScale = useTransform(p, [0.26, 0.7], [0.55, 1])
  const titleY = useTransform(p, [0.26, 0.7], [40, 0])
  const titleBlurPx = useTransform(p, [0.26, 0.5], [10, 0])
  const titleBlur = useMotionTemplate`blur(${titleBlurPx}px)`

  const glowOpacity = useTransform(p, [0, 0.4, 0.85], [0.25, 0.9, 0]) // gentle aura even at rest
  const glowScale = useTransform(p, [0, 0.6], [0.7, 1.5])
  const stageScale = useTransform(p, [0, 0.6], [1, 1.06])
  const scrollOpacity = useTransform(p, [0, 0.12], [1, 0])

  const railFill = useTransform(p, [0, 1], [0, 1])
  const railOpacity = useTransform(p, [0, 0.05, 0.9, 1], [0, 1, 1, 0])
  const railCount = useTransform(p, (v) => `${String(Math.round(v * 100)).padStart(2, '0')} / 100`)

  return (
    <section className="hero" ref={ref} aria-label="Intro" onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="hero__sticky">
        <div className="hero__crumbs" aria-hidden="true">
          {CRUMBS.map((c, i) => <Crumb key={i} p={p} c={c} />)}
        </div>

        <motion.div
          className="hero__stage"
          style={{ scale: stageScale, rotateX: tiltX, rotateY: tiltY, transformPerspective: 1200 }}
        >
          <motion.div className="hero__glow" style={{ opacity: glowOpacity, scale: glowScale }} />

          <motion.div className="hero__title" style={{ opacity: titleOpacity, scale: titleScale, y: titleY, filter: titleBlur }}>
            <span className="head">Nourishing spirits,<br />one sandwich at a time.</span>
            <span className="sub">
              Sharing bagged lunches &amp; genuine human connection across Rhode Island's communities.
            </span>
          </motion.div>

          {/* heartbeat wrapper — calm lub-dub, ~44 bpm so it feels alive but unhurried */}
          <motion.div
            className="hero__heart"
            animate={{ scale: [1, 1.055, 1.005, 1.03, 1] }}
            transition={{ duration: 1.3, times: [0, 0.12, 0.26, 0.4, 1], repeat: Infinity, repeatDelay: 0.18, ease: 'easeInOut' }}
          >
            <motion.div className="heart-half left" style={{ transform: leftTransform, opacity: halfOpacity, filter: halfBlur }}>
              <HeartHalf side="left" />
            </motion.div>
            <motion.div className="heart-half right" style={{ transform: rightTransform, opacity: halfOpacity, filter: halfBlur }}>
              <HeartHalf side="right" />
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div className="hero__scroll" style={{ opacity: scrollOpacity }}>
          <span className="word">Scroll</span>
          <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.div>
      </div>

      <motion.div className="hero__rail" style={{ opacity: railOpacity }} aria-hidden="true">
        <span className="label">Scroll to open</span>
        <div className="track"><motion.div className="fill" style={{ height: '100%', scaleY: railFill }} /></div>
        <motion.span className="count">{railCount}</motion.span>
      </motion.div>
    </section>
  )
}
