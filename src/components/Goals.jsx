import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { GOALS } from '../content.js'
import Edge from './Edge.jsx'
import useStage, { canDraw, spinHandlers } from './useStage.js'

const LAYERS = ['pb', 'jelly', 'lid'] // what each goal adds to the sandwich
const INTRO = 0.72 // screens before the first goal
const STEP = 1.4 // screens from one goal to the next
const TAIL = 0.55 // extra screens at the end, with the sandwich finished

const mix = (a, b, t) => a + (b - a) * t
// Follow a list of [progress, value] pairs
const along = (keys, p) => {
  const i = keys.findIndex(([at]) => at > p)
  if (i === 0) return keys[0][1]
  if (i < 0) return keys[keys.length - 1][1]
  const t = (p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])
  return mix(keys[i - 1][1], keys[i][1], t * t * (3 - 2 * t))
}
// Read along the way: 0 is the first goal arriving, 1 the second, 2 the third
const TILT = [[-0.8, 0.42], [0, 0.6], [0.45, 0.78], [1, 0.58], [1.45, 0.74], [2, 0.6], [2.3, 0.72], [2.75, 1.16]]
const SPIN = [[-0.8, -0.75], [0, -0.3], [0.5, 0.22], [1, 0.42], [1.5, -0.2], [2, -0.42], [2.7, 0]]

function Scene({ onFail, onTight }) {
  const room = useRef(null)
  const stage = useRef(null)
  const scene = useRef(null)
  const lean = useRef([0, 0])
  const edges = useRef([])
  const [done, setDone] = useState(false)

  const { canvas, wake } = useStage(async (el) => {
    const { createStack } = await import('../gl/stack.js')
    const wide = el.clientWidth * window.devicePixelRatio > 1000
    const s = await createStack(el, { logo: `/logo/heart-${wide ? 1080 : 800}.webp` })
    if (!s) return null
    scene.current = s
    return {
      frame(dt, dpr) {
        const box = room.current.getBoundingClientRect()
        const screen = stage.current.clientHeight
        const c = el.getBoundingClientRect()
        // The color reaches the sandwich when its edge gets to the middle of the canvas
        const middle = (c.top - stage.current.getBoundingClientRect().top + c.height * 0.56) / screen
        const p = ((-box.top / screen) + middle - INTRO) / STEP
        const count = Math.max(0, Math.min(3, Math.floor(p) + 1))
        s.set(p > -0.78 ? ['slice', ...LAYERS.slice(0, count)] : [])
        const flat = Math.max(0, Math.min(1, (p - 2.3) / 0.45)) // at the end it tips up to show the logo
        s.look({
          tilt: along(TILT, p) - lean.current[1] * 0.16 * (1 - flat), spin: along(SPIN, p) + lean.current[0] * 0.5,
          look: 0.16 + s.height * 0.42, zoom: mix(1.12, 1.2, flat), rim: count === 1 || count === 2 ? 5 : 0,
        })
        edges.current.forEach((e, i) => { if (e) e.style.transform = `translate3d(${(-720 + Math.sin(p * 2.4 + i) * 150).toFixed(1)}px,0,0)` })
        setDone(p > 2.35)
        return s.frame(dt, dpr)
      },
    }
  }, onFail)
  const [hands] = useState(() => spinHandlers(scene, lean, () => wake()))

  // Very small screens and zoomed text: if the words don't fit on their panel, use the list
  useLayoutEffect(() => {
    const goals = [...room.current.querySelectorAll('.goal')]
    const check = () => {
      if (goals.some((g) => {
        const say = g.querySelector('.goal__say').getBoundingClientRect()
        return say.bottom - g.getBoundingClientRect().top > g.clientHeight - parseFloat(getComputedStyle(g).paddingBottom) + 14
      })) onTight()
    }
    check()
    const size = new ResizeObserver(check)
    goals.forEach((g) => size.observe(g.querySelector('.goal__say')))
    size.observe(goals[0])
    return () => size.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="goals-scene" ref={room} style={{ '--intro': INTRO, '--step': STEP, '--tail': TAIL }}>
      <div className="goals-scene__stage" ref={stage} aria-hidden="true">
        <canvas ref={canvas} {...hands} />
        <p className={`goals-scene__hint${done ? ' is-on' : ''}`}>Give it a spin</p>
      </div>
      <div className="goals-scene__track">
        <div className="goals-scene__intro"><h3 className="h2" id="goals-h">Our goals</h3></div>
        <ol role="list" aria-labelledby="goals-h">
          {GOALS.map((g, i) => (
            <li key={g.title} className={`goal goal--${LAYERS[i % 3]}`}>
              <Edge seed={i * 2.1 + 0.4} edgeRef={(el) => { edges.current[i] = el }} />
              <div className="goal__say"><h4>{g.title}</h4><p>{g.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

// Three goals, three layers, one sandwich. Without 3D, or with less motion asked for,
// it is a picture and a list.
export default function Goals() {
  const reduce = useReducedMotion()
  const [plain, setPlain] = useState(() => GOALS.length !== 3 || !canDraw())
  const [tight, setTight] = useState(false)
  useEffect(() => { // turned the phone or resized the window: try the scene again
    if (!tight) return
    const width = window.innerWidth
    const again = () => { if (window.innerWidth !== width) setTight(false) }
    window.addEventListener('resize', again)
    return () => window.removeEventListener('resize', again)
  }, [tight])
  if (!plain && !tight && !reduce) return <Scene onFail={() => setPlain(true)} onTight={() => setTight(true)} />
  return (
    <div className="goals-plain wrap">
      <img src="/logo/sandwich-900.webp" width="900" height="760" loading="lazy" decoding="async" alt="" />
      <div>
        <h3 className="h2" id="goals-h">Our goals</h3>
        <ol role="list" aria-labelledby="goals-h">{GOALS.map((g) => <li key={g.title}><h4>{g.title}</h4><p>{g.text}</p></li>)}</ol>
      </div>
    </div>
  )
}
