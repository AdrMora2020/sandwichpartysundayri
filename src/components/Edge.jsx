import { useMemo } from 'react'

// A soft, uneven top edge, like something spread by hand. It sits on top of its section
// in the section's own color (--bg) and is wider than any screen.
export default function Edge({ seed, edgeRef }) {
  const d = useMemo(() => {
    const y = (x) => 44 + 17 * Math.sin(x / 190 + seed) + 11 * Math.sin(x / 83 + seed * 2.7) + 5 * Math.sin(x / 41 + seed * 5.1)
    return `M0 101 ${Array.from({ length: 181 }, (_, i) => `L${i * 16} ${y(i * 16).toFixed(1)}`).join(' ')} L2880 101 Z`
  }, [seed])
  // The box cuts it off at the screen, or phones would think the page is 2880px wide
  return <div className="edge" aria-hidden="true"><svg viewBox="0 0 2880 100" width="2880" height="100" ref={edgeRef}><path d={d} /></svg></div>
}
