import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RESEARCH, RESEARCH_NOTE } from '../content.js'
import Drip from './Drip.jsx'
import Edge from './Edge.jsx'
import useStage, { canDraw } from './useStage.js'

const pause = () => new Promise((r) => setTimeout(r, 12))

// Sets up a canvas that can spell numbers in crumbs. Working out where the crumbs go is
// done a little at a time, so nothing hitches while you scroll.
async function open(el) {
  const { createCrumbs, packing } = await import('../gl/crumbs.js')
  await Promise.race([document.fonts.load('700 100px Fredoka'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {})
  const s = createCrumbs(el)
  if (!s) return null
  return {
    show: s.show,
    async pack(count) {
      const job = packing(count)
      for (;;) { const { done, value } = job.next(); if (done) return value; await pause() }
    },
    move(dt, dpr) {
      const moving = s.step(Math.min(dt, 0.02)) || (dt > 0.02 && s.step(dt - 0.02))
      s.draw(Math.max(1.1, Math.min(2.4, el.clientWidth / 300)) * dpr)
      return moving
    },
  }
}

// Phones: every finding has its own number, right above it. The crumbs gather once, then stay put.
function Pile({ r, onFail }) {
  const { canvas } = useStage(async (el) => {
    const s = await open(el)
    if (!s) return null
    const pack = await s.pack(r.crumbs)
    let shown = false
    return {
      frame(dt, dpr) {
        if (!shown) {
          if (el.getBoundingClientRect().top > document.documentElement.clientHeight * 0.85) return false
          shown = true
          s.show(pack)
        }
        return s.move(dt, dpr)
      },
    }
  }, onFail)
  return (
    <div className="research__pile" aria-hidden="true">
      <canvas ref={canvas} />
      <p>{r.each}</p>
    </div>
  )
}

function Finding({ r, now, big, itemRef, onFail }) {
  return (
    <li ref={itemRef} className={now ? 'is-now' : undefined}>
      {big ? <p className="research__num" aria-hidden="true">{r.crumbs}</p> : <Pile r={r} onFail={onFail} />}
      <h3>{r.topic}</h3>
      <p className="research__find">{r.finding}</p>
      <p className="research__why"><strong>Why it matters here.</strong> {r.why}</p>
      <a href={r.url} target="_blank" rel="noopener noreferrer"><span className="sr-only">Read the source on {r.topic.toLowerCase()}: </span>{r.source}<span className="sr-only"> (opens in a new tab)</span></a>
    </li>
  )
}

// Wide screens: one number stays beside the findings and breaks into the next as you read.
function Crumbs({ onFail }) {
  const items = useRef([])
  const [now, setNow] = useState(0)
  const { canvas } = useStage(async (el) => {
    const s = await open(el)
    if (!s) return null
    const packs = [await s.pack(RESEARCH[0].crumbs)]
    let shown = -1
    const scene = {
      frame(dt, dpr) {
        const h = document.documentElement.clientHeight
        let best = 0
        items.current.forEach((li, i) => { if (li && li.getBoundingClientRect().top < h * 0.55) best = i })
        if (best !== shown && packs[best] && (shown >= 0 || el.getBoundingClientRect().top < h * 0.88)) { shown = best; s.show(packs[best]); setNow(best) }
        return s.move(dt, dpr) || !packs[best]
      },
    }
    ;(async () => { for (const r of RESEARCH.slice(1)) packs.push(await s.pack(r.crumbs)) })()
    return scene
  }, onFail)

  return (
    <div className="crumbs">
      <div className="crumbs__stage" aria-hidden="true">
        <canvas ref={canvas} />
        <p className="crumbs__each" key={now}>{RESEARCH[now].each}</p>
      </div>
      <ul className="research" role="list">{RESEARCH.map((r, i) => <Finding key={r.topic} r={r} now={i === now} onFail={onFail} itemRef={(el) => { items.current[i] = el }} />)}</ul>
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
