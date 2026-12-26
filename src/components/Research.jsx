import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RESEARCH, RESEARCH_NOTE } from '../content.js'
import Drip from './Drip.jsx'
import Edge from './Edge.jsx'
import useStage, { canDraw } from './useStage.js'

function Finding({ r, now, big, itemRef }) {
  return (
    <li ref={itemRef} className={now ? 'is-now' : undefined}>
      {big && <p className="research__num" aria-hidden="true">{r.crumbs}</p>}
      <h3>{r.topic}</h3>
      <p className="research__find">{r.finding}</p>
      <p className="research__why"><strong>Why it matters here.</strong> {r.why}</p>
      <a href={r.url} target="_blank" rel="noopener noreferrer"><span className="sr-only">Read the source on {r.topic.toLowerCase()}: </span>{r.source}<span className="sr-only"> (opens in a new tab)</span></a>
    </li>
  )
}

// Each finding's number, spelled in that many crumbs. They break into the next number
// as you scroll, and scatter under a mouse or a finger.
function Crumbs({ onFail }) {
  const items = useRef([])
  const finger = useRef(null)
  const lean = useRef([0, 0])
  const scene = useRef(null)
  const [now, setNow] = useState(0)

  const { canvas, wake } = useStage(async (el) => {
    const { createCrumbs, packing } = await import('../gl/crumbs.js')
    await Promise.race([document.fonts.load('700 100px Fredoka'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {})
    const s = createCrumbs(el)
    if (!s) return null
    scene.current = s
    // Work the numbers out a little at a time, so nothing hitches while you scroll
    const jobs = RESEARCH.map((r) => packing(r.crumbs))
    const packs = []
    const work = (i) => {
      if (!packs[i]) { const { done, value } = jobs[i].next(); if (done) packs[i] = value }
      return packs[i]
    }
    const ready = (i) => { while (!work(i)); return packs[i] }
    const pause = () => new Promise((r) => setTimeout(r, 12))
    while (!work(0)) await pause()
    ;(async () => { for (let i = 1; i < jobs.length; i++) while (!work(i)) await pause() })()
    let shown = -1
    let [lx, ly] = [0, 0]
    return {
      frame(dt, dpr) {
        const h = document.documentElement.clientHeight
        const c = el.getBoundingClientRect()
        const line = Math.max(h * 0.55, Math.min(h * 0.8, (c.bottom < h * 0.75 ? (c.bottom + h) / 2 : h / 2)))
        let best = 0
        items.current.forEach((li, i) => { if (li && li.getBoundingClientRect().top < line) best = i })
        if (best !== shown && (shown >= 0 || c.top < h * 0.88)) { shown = best; s.show(ready(best)); setNow(best) }
        lx += (lean.current[0] - lx) * Math.min(1, dt * 6)
        ly += (lean.current[1] - ly) * Math.min(1, dt * 6)
        s.view({ room: 1.09, leanX: lx * 0.55, leanY: ly * 0.16 })
        const f = finger.current
        let touch = null
        if (f && f.until > performance.now()) {
          const [x, z] = s.touch(f.u, f.v)
          touch = { x, z, vx: f.vx, vz: f.vy, r: 0.13 }
          f.vx *= 0.86
          f.vy *= 0.86
        }
        const moving = s.step(Math.min(dt, 0.02), touch) || (dt > 0.02 && s.step(dt - 0.02, touch))
        s.draw(Math.max(1.1, Math.min(2.4, el.clientWidth / 300)) * dpr)
        return moving || touch || Math.abs(lean.current[0] - lx) + Math.abs(lean.current[1] - ly) > 0.004
      },
    }
  }, onFail)

  const poke = (e, hold) => {
    const r = e.currentTarget.getBoundingClientRect()
    const [u, v] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    const p = finger.current
    const gap = p ? Math.max(8, e.timeStamp - p.t) / 1000 : 1
    const speed = (to, from) => Math.max(-7, Math.min(7, (to - from) / gap))
    finger.current = { u, v, t: e.timeStamp, until: performance.now() + hold, vx: p ? speed(u, p.u) : 0, vy: p ? speed(v, p.v) : 0 }
    if (e.pointerType === 'mouse') lean.current = [u - 0.5, v - 0.5]
    wake()
  }

  return (
    <div className="crumbs">
      <div className="crumbs__stage" aria-hidden="true">
        <canvas ref={canvas}
          onPointerDown={(e) => poke(e, 260)} onPointerMove={(e) => poke(e, 90)}
          onPointerLeave={() => { finger.current = null; lean.current = [0, 0]; wake() }} />
        <p className="crumbs__each">{RESEARCH.map((r, i) => <span key={r.topic} className={i === now ? 'is-on' : undefined}>{r.each}</span>)}</p>
      </div>
      <ul className="research" role="list">{RESEARCH.map((r, i) => <Finding key={r.topic} r={r} now={i === now} itemRef={(el) => { items.current[i] = el }} />)}</ul>
    </div>
  )
}

export default function Research() {
  const reduce = useReducedMotion()
  const [plain, setPlain] = useState(() => !canDraw())
  return (
    <section className="section section--grape section--research" id="research" aria-labelledby="research-h">
      <Edge seed={3.3} />
      <div className="wrap">
        <h2 className="h2" id="research-h">The research behind our approach</h2>
        {plain || reduce
          ? <ul className="research research--plain" role="list">{RESEARCH.map((r) => <Finding key={r.topic} r={r} big now />)}</ul>
          : <Crumbs onFail={() => setPlain(true)} />}
        <p className="research__note">{RESEARCH_NOTE}</p>
      </div>
      <Drip />
    </section>
  )
}
