import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import { STORIES } from '../stories.js'
import Drip from './Drip.jsx'

// Counts up once when seen. Screen readers only ever get the final number.
function Count({ to }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.2 })
  const reduce = useReducedMotion()
  const [n, setN] = useState(to)
  useEffect(() => {
    if (!seen || reduce) return
    const c = animate(0, to, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [seen, reduce, to])
  return (
    <span className="count" ref={ref}>
      <span className="sr-only">{to}</span>
      <span aria-hidden="true" className="count__size">{to}</span>
      <span aria-hidden="true" className="count__run">{n}</span>
    </span>
  )
}

// Links to the matching story. If that story is renamed or removed, the name stays as plain text.
function Source({ outlet, children }) {
  const url = STORIES.find((s) => s.outlet.includes(outlet))?.url
  if (!url) return children
  return <a href={url} target="_blank" rel="noopener noreferrer">{children}<span className="sr-only"> (opens in a new tab)</span></a>
}

// Every number here has a published source. Do not add one that doesn't.
export default function Impact() {
  return (
    <section className="section section--grape" id="impact" aria-labelledby="impact-h">
      <div className="wrap impact">
        <div className="impact__lead">
          <h2 className="h2" id="impact-h">What Sundays add up to</h2>
          <p className="impact__big"><Count to={130} /> to <Count to={170} /></p>
          <p className="impact__say">sandwiches each Sunday in summer 2026.</p>
          <p className="impact__src">Reported by <Source outlet="RINewsToday">RINewsToday</Source> and <Source outlet="University">URI Magazine</Source></p>
        </div>
        <ul className="impact__list" role="list">
          <li>
            <p className="impact__fact"><strong><Count to={30} />+ friends</strong> have volunteered since our mission became turning recipients into contributors.</p>
            <p className="impact__src">Reported by <Source outlet="Ocean State">Ocean State Stories</Source></p>
          </li>
          <li><p className="impact__fact"><strong>Summer 2023</strong> is when Sandwich Party Sunday started.</p></li>
          <li><p className="impact__fact"><strong>501(c)(3)</strong> nonprofit, based in Providence, Rhode Island.</p></li>
        </ul>
      </div>
      <Drip />
    </section>
  )
}
