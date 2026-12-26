import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

// Jelly runs down from a grape section onto whatever is below it, and gets
// longer as you scroll. Drawn at 2880 wide from the centre out, never stretched.
// [centre, width, length]
const DROPS = [
  [-1400, 40, 50], [-1310, 28, 84], [-1215, 50, 34], [-1100, 30, 66], [-1010, 24, 28], [-905, 44, 78], [-800, 30, 42],
  [-690, 26, 96], [-600, 52, 36], [-492, 30, 60], [-400, 24, 24], [-310, 40, 72], [-215, 28, 38], [-128, 34, 58], [-52, 24, 92],
  [30, 46, 34], [118, 28, 70], [196, 36, 30], [290, 26, 86], [385, 48, 44], [480, 28, 62], [590, 34, 26], [680, 26, 90],
  [790, 46, 40], [900, 30, 74], [1010, 24, 34], [1110, 42, 60], [1220, 28, 94], [1325, 38, 38], [1410, 30, 64],
]
const LIP = 8 // jelly thickness between drops
const R = 14 // curve where a drop leaves the lip

const lip = DROPS.map(([x, w]) => {
  const a = x - w / 2
  const b = x + w / 2
  return `L${a - R} ${LIP} Q${a} ${LIP} ${a} ${LIP + R} L${b} ${LIP + R} Q${b} ${LIP} ${b + R} ${LIP}`
}).join(' ')
const LIP_PATH = `M-1440 -4 L-1440 ${LIP} ${lip} L1440 ${LIP} L1440 -4 Z`

function Drop({ p, i, drop: [x, w, len] }) {
  // Starts as a short rounded nub, then slides out of the section above it.
  const nub = len - Math.min(len, w / 2 + 4)
  const y = useTransform(p, (v) => -nub * (1 - Math.min(1, v * (1 + (i % 4) * 0.3))) ** 2)
  return <motion.rect x={x - w / 2} y={-60} width={w} height={60 + LIP + R + len} rx={w / 2} style={{ y }} />
}

export default function Drip() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const p = useTransform(scrollYProgress, (v) => (reduce ? 1 : v))
  return (
    <div className="drip" aria-hidden="true" ref={ref}>
      <svg viewBox="-1440 0 2880 130" width="2880" height="130">
        <path d={LIP_PATH} />
        {DROPS.map((d, i) => <Drop key={d[0]} p={p} i={i} drop={d} />)}
      </svg>
    </div>
  )
}
