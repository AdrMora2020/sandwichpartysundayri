import { motion } from 'framer-motion'

// Subtle drifting PB&J crumbs to fill a section's background. Sits behind the content
// (pointer-events: none, low opacity) so text stays perfectly readable. Pass a `variant`
// so adjacent sections don't share the same layout.
const LAYOUTS = [
  [
    { x: '6%', y: '24%', s: 18, col: 'var(--pb)', o: 0.22, dur: 6 },
    { x: '12%', y: '70%', s: 12, col: 'var(--grape)', o: 0.2, dur: 7 },
    { x: '4%', y: '50%', s: 9, col: 'var(--crust)', o: 0.25, dur: 5.5 },
    { x: '90%', y: '30%', s: 16, col: 'var(--grape-light)', o: 0.22, dur: 6.5 },
    { x: '94%', y: '64%', s: 10, col: 'var(--pb-light)', o: 0.2, dur: 7.5 },
    { x: '84%', y: '82%', s: 13, col: 'var(--crust)', o: 0.22, dur: 8 },
  ],
  [
    { x: '8%', y: '14%', s: 13, col: 'var(--grape)', o: 0.2, dur: 7 },
    { x: '3%', y: '60%', s: 17, col: 'var(--pb)', o: 0.22, dur: 6.2 },
    { x: '16%', y: '86%', s: 10, col: 'var(--crust)', o: 0.24, dur: 5.8 },
    { x: '92%', y: '20%', s: 14, col: 'var(--pb-light)', o: 0.2, dur: 6.8 },
    { x: '88%', y: '52%', s: 9, col: 'var(--grape)', o: 0.22, dur: 7.2 },
    { x: '95%', y: '78%', s: 16, col: 'var(--crust)', o: 0.2, dur: 8.2 },
  ],
  [
    { x: '5%', y: '34%', s: 15, col: 'var(--crust)', o: 0.22, dur: 6.4 },
    { x: '11%', y: '78%', s: 11, col: 'var(--pb)', o: 0.2, dur: 7.4 },
    { x: '90%', y: '16%', s: 12, col: 'var(--grape-light)', o: 0.22, dur: 5.6 },
    { x: '85%', y: '44%', s: 18, col: 'var(--pb-light)', o: 0.18, dur: 6.9 },
    { x: '96%', y: '70%', s: 9, col: 'var(--grape)', o: 0.24, dur: 7.8 },
    { x: '7%', y: '8%', s: 10, col: 'var(--pb)', o: 0.2, dur: 8.1 },
  ],
]

export default function Crumbs({ variant = 0 }) {
  const set = LAYOUTS[variant % LAYOUTS.length]
  return (
    <div className="sec-crumbs" aria-hidden="true">
      {set.map((c, i) => (
        <motion.span
          key={i}
          className="crumb"
          style={{ position: 'absolute', left: c.x, top: c.y, width: c.s, height: c.s, background: c.col, opacity: c.o }}
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: c.dur, repeat: Infinity, ease: 'easeInOut', delay: (i % 3) * 0.6 }}
        />
      ))}
    </div>
  )
}
