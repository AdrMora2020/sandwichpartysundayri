import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

// The way each stretch of jelly runs, as [x, y] stops.
//   x  a share of the width, or 'l' / 'r' for the empty margin
//   y  a share of the height, or top(n) / foot(n): that much of the section's own padding
const top = (n) => ({ top: n })
const foot = (n) => ({ foot: n })
const ROUTES = { // stories hands over to about in the margin, above the edge between them
  stories: [['r', top(0.1)], ['r', 0.3], ['r', foot(1.15)]],
  about: [['r', top(-1.15)], [0.86, top(0)], [0.6, top(0.42)], [0.26, top(0.3)], ['l', top(1.05)], ['l', 0.25], ['l', 0.5]],
  founder: [[1.04, top(-0.25)], [0.7, top(0.44)], [0.26, top(0.34)], ['l', top(1.1)], ['l', foot(1.15)], [0.14, foot(0.4)], [0.3, foot(-0.06)]],
}

const lane = (pad) => pad.side * (pad.side < 30 ? 0.38 : 0.5) // on phones it keeps closer to the edge, away from the words
const spot = ([x, y], w, h, pad) => [
  x === 'l' ? lane(pad) : x === 'r' ? w - lane(pad) : x * w,
  y.top !== undefined ? y.top * pad.top : y.foot !== undefined ? h - y.foot * pad.foot : y * h,
]

// A smooth line through the stops. Long straight runs get a gentle sway that stays in the margin.
function trace(route, w, h, pad) {
  const stops = route.map((s) => spot(s, w, h, pad))
  const pts = []
  stops.forEach((p, i) => {
    const q = stops[i - 1]
    if (q && Math.abs(q[0] - p[0]) < 1 && p[1] - q[1] > 200) {
      const n = Math.max(1, Math.round((p[1] - q[1]) / 170))
      for (let k = 1; k < n; k++) pts.push([p[0] + (k % 2 ? 1 : -1) * Math.min(16, pad.side * (pad.side < 30 ? 0.08 : 0.16)), q[1] + ((p[1] - q[1]) * k) / n])
    }
    pts.push(p)
  })
  // An end in the margin points straight down, so the next section's jelly carries on from it
  const first = typeof route[0][0] === 'string' ? [pts[1][0], 2 * pts[0][1] - pts[1][1]] : pts[0]
  const [n1, n0] = pts.slice(-2)
  const last = typeof route[route.length - 1][0] === 'string' ? [n1[0], 2 * n0[1] - n1[1]] : n0
  let d = `M${pts[0].map(Math.round).join(' ')}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[i - 1] || first, pts[i], pts[i + 1], pts[i + 2] || last]
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`
  }
  return d
}

// One line of jelly that runs down the page as you scroll, from section to section.
// It keeps to the margins and the gaps, never over words.
export default function Thread({ route }) {
  const svg = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = svg.current
    const box = el.parentElement
    const [line, shine] = el.querySelectorAll('path')
    const tip = el.querySelector('circle')
    let table = [] // how far along the line is when it first gets down to a height
    let total = 0
    let height = 0
    let at = 0
    let raf = 0
    let seen = false

    function lay() {
      const [w, h] = [box.clientWidth, box.clientHeight]
      const own = getComputedStyle(box)
      const pad = { side: parseFloat(getComputedStyle(box.querySelector('.wrap')).paddingLeft), top: parseFloat(own.paddingTop), foot: parseFloat(own.paddingBottom) }
      const d = trace(ROUTES[route], w, h, pad)
      height = h
      line.setAttribute('d', d)
      shine.setAttribute('d', d)
      total = line.getTotalLength()
      for (const p of [line, shine]) p.style.strokeDasharray = `${total} ${total + 40}`
      table = []
      let low = -1e9
      for (let i = 0; i <= 120; i++) { low = Math.max(low + 0.01, line.getPointAtLength((total * i) / 120).y); table.push(low) }
      draw()
      go()
    }
    function goal() {
      if (reduce) return total
      const y = document.documentElement.clientHeight * 0.66 - box.getBoundingClientRect().top
      if (y <= table[0]) return 0
      if (y >= Math.min(height, table[120])) return total
      let i = 1
      while (table[i] < y) i++
      return (total * (i - 1 + (y - table[i - 1]) / (table[i] - table[i - 1]))) / 120
    }
    function draw() {
      const off = total - at
      line.style.strokeDashoffset = off
      shine.style.strokeDashoffset = off + 10
      const p = line.getPointAtLength(at)
      tip.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
      tip.style.opacity = at > 4 && at < total - 2 ? 1 : 0
    }
    function tick() {
      raf = 0
      const to = goal()
      at += (to - at) * 0.13
      if (reduce || Math.abs(to - at) < 0.6) at = to
      draw()
      if (at !== to && seen) raf = requestAnimationFrame(tick)
    }
    const go = () => { if (!raf && seen) raf = requestAnimationFrame(tick) }
    const size = new ResizeObserver(lay)
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go() }, { rootMargin: '20% 0px' })
    size.observe(box)
    view.observe(box)
    window.addEventListener('scroll', go, { passive: true })
    return () => { size.disconnect(); view.disconnect(); window.removeEventListener('scroll', go); cancelAnimationFrame(raf) }
  }, [route, reduce])

  return (
    <svg className="thread" ref={svg} aria-hidden="true">
      <path className="thread__line" /><path className="thread__shine" /><circle r="1" />
    </svg>
  )
}
