import { useRef } from 'react'
import { motion, useReducedMotion, useMotionValue, useSpring } from 'framer-motion'

/* ------------------------------------------------------------------
   "Emotional contagion" network. A single warm interaction at the centre
   sends a wave of positivity outward — nodes (people) light up ring by ring,
   connection lines pulse, ripples expand. Reacts to the mouse with a soft 3D
   tilt so it feels alive. This literally diagrams the copy beside it.
------------------------------------------------------------------- */
const CX = 220, CY = 220

function ring(n, r, startDeg) {
  const out = []
  for (let i = 0; i < n; i++) {
    const a = ((startDeg + i * (360 / n)) * Math.PI) / 180
    out.push({ x: +(CX + r * Math.cos(a)).toFixed(1), y: +(CY + r * Math.sin(a)).toFixed(1) })
  }
  return out
}
const INNER = ring(6, 92, -90)
const OUTER = ring(6, 168, -60)
const LIT = ['#E0A82E', '#C0392B', '#74304A'] // honey, heart-red, grape

// build the node list with a wave delay that grows with distance from centre
const NODES = [
  ...INNER.map((p, i) => ({ ...p, lit: LIT[i % 3], r: 9, delay: 0.35 + i * 0.05 })),
  ...OUTER.map((p, i) => ({ ...p, lit: LIT[(i + 1) % 3], r: 7.5, delay: 0.85 + i * 0.05 })),
]

// connection lattice: centre → inner, and inner → two nearest outer nodes
const LINES = [
  ...INNER.map((p, i) => ({ x1: CX, y1: CY, x2: p.x, y2: p.y, delay: 0.35 + i * 0.05 })),
  ...INNER.map((p, i) => ({ x1: p.x, y1: p.y, x2: OUTER[i].x, y2: OUTER[i].y, delay: 0.85 + i * 0.05 })),
  ...INNER.map((p, i) => ({ x1: p.x, y1: p.y, x2: OUTER[(i + 1) % 6].x, y2: OUTER[(i + 1) % 6].y, delay: 0.9 + i * 0.05 })),
]

const HEART = 'M220 250 C 176 218, 176 178, 200 178 C 214 178, 220 190, 220 194 C 220 190, 226 178, 240 178 C 264 178, 264 218, 220 250 Z'

export default function ScienceArt() {
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)

  // mouse-follow tilt
  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 })
  const onMove = (e) => {
    if (reduce) return
    const r = wrapRef.current.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    ry.set(nx * 16); rx.set(ny * -16)
  }
  const reset = () => { rx.set(0); ry.set(0) }

  const loop = (extra) => (reduce ? { duration: 0.001 } : { repeat: Infinity, ease: 'easeInOut', ...extra })

  return (
    <div
      className="science-net" ref={wrapRef} onMouseMove={onMove} onMouseLeave={reset}
      role="img" aria-label="A single act of kindness lighting up an entire community, one person at a time"
    >
      <motion.svg viewBox="0 0 440 440" width="100%" height="100%"
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
        <defs>
          <filter id="sci-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="sci-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(224,168,46,0.16)" />
            <stop offset="70%" stopColor="rgba(224,168,46,0)" />
          </radialGradient>
        </defs>

        <circle cx={CX} cy={CY} r="200" fill="url(#sci-bg)" />

        {/* static orbit guides */}
        <circle cx={CX} cy={CY} r="92" fill="none" stroke="rgba(116,48,74,0.14)" strokeWidth="1.5" />
        <circle cx={CX} cy={CY} r="168" fill="none" stroke="rgba(116,48,74,0.10)" strokeWidth="1.5" />

        {/* slowly rotating dashed "scan" ring */}
        <motion.circle
          cx={CX} cy={CY} r="168" fill="none" stroke="rgba(224,168,46,0.45)" strokeWidth="1.5"
          strokeDasharray="2 12" style={{ transformOrigin: '220px 220px' }}
          animate={reduce ? {} : { rotate: 360 }} transition={loop({ duration: 48, ease: 'linear' })}
        />

        {/* expanding ripples of positivity */}
        {!reduce && [0, 1, 2].map((i) => (
          <motion.circle key={`r${i}`} cx={CX} cy={CY} r="44" fill="none"
            stroke="rgba(192,57,43,0.4)" strokeWidth="2" style={{ transformOrigin: '220px 220px' }}
            initial={{ scale: 0.5, opacity: 0.5 }}
            animate={{ scale: [0.5, 4.2], opacity: [0.45, 0] }}
            transition={loop({ duration: 3.6, ease: 'easeOut', delay: i * 1.2 })}
          />
        ))}

        {/* connection lines — energy flows outward */}
        {LINES.map((l, i) => (
          <motion.line key={`l${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
            stroke="var(--punch)" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 7"
            initial={{ opacity: 0.22 }}
            animate={reduce ? { opacity: 0.3 } : { opacity: [0.18, 0.7, 0.18], strokeDashoffset: [18, 0] }}
            transition={loop({ duration: 3, delay: l.delay })}
          />
        ))}

        {/* community nodes lighting up in an outward wave */}
        {NODES.map((n, i) => (
          <g key={`n${i}`}>
            <motion.circle cx={n.x} cy={n.y} r={n.r + 5} fill={n.lit} filter="url(#sci-glow)"
              initial={{ opacity: 0 }}
              animate={reduce ? { opacity: 0.35 } : { opacity: [0, 0.55, 0] }}
              transition={loop({ duration: 3, delay: n.delay })}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
            />
            <motion.circle cx={n.x} cy={n.y} r={n.r}
              initial={{ fill: '#C9A24B', scale: 0.86 }}
              animate={reduce ? { fill: n.lit, scale: 1 } : { fill: ['#C9A24B', n.lit, '#C9A24B'], scale: [0.86, 1.35, 0.86] }}
              transition={loop({ duration: 3, delay: n.delay })}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
            />
          </g>
        ))}

        {/* the warm heart at the centre — the original spark */}
        <motion.path d={HEART} fill="var(--heart-red)" filter="url(#sci-glow)"
          animate={reduce ? {} : { scale: [1, 1.07, 1.01, 1.04, 1] }}
          transition={loop({ duration: 1.3, times: [0, 0.12, 0.26, 0.4, 1], repeatDelay: 0.18 })}
          style={{ transformOrigin: '220px 214px' }}
        />
      </motion.svg>
    </div>
  )
}
