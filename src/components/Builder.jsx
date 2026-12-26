import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { WAYS } from '../content.js'
import { ArrowRightIcon, CheckIcon } from './Icons.jsx'
import useStage, { canDraw, spinHandlers } from './useStage.js'

const filling = (n) => (n % 2 ? 'jelly' : 'pb')
const list = (words) => (words.length < 3 ? words.join(' and ') : `${words.slice(0, -1).join(', ')}, and ${words[words.length - 1]}`)

function Stage({ picks, calm, onFail }) {
  const scene = useRef(null)
  const lean = useRef([0, 0])
  const want = useRef({ picks, lid: false })
  const { canvas, wake } = useStage(async (el) => {
    const { createStack } = await import('../gl/stack.js')
    const s = await createStack(el, { logo: '/logo/heart-800.webp', rim: 5 })
    if (!s) return null
    scene.current = s
    return {
      frame(dt, dpr) {
        const { picks: p, lid } = want.current
        s.set(['slice', ...p.map((_, i) => filling(i)), ...(lid ? ['lid'] : [])], calm)
        const h = s.height
        s.look({
          tilt: (lid ? 0.8 : 0.62) - lean.current[1] * 0.2, spin: (lid ? 0 : -0.35 + p.length * 0.13) + lean.current[0] * 0.5,
          look: 0.12 + h * 0.46, zoom: (el.clientWidth < el.clientHeight * 0.7 ? 1.1 : 1.26) - Math.max(0, h - 0.5) * 0.28, rim: 5,
        })
        return s.frame(dt, dpr)
      },
    }
  }, onFail)
  const [hands] = useState(() => spinHandlers(scene, lean, () => wake()))

  // Drop the layer in, then close the sandwich once they stop picking
  useEffect(() => {
    want.current = { picks, lid: calm && picks.length > 0 }
    wake()
    if (!picks.length || calm) return
    const t = setTimeout(() => { want.current = { picks, lid: true }; wake() }, 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks, calm])

  return <div className="builder__stage" aria-hidden="true"><canvas ref={canvas} {...hands} /></div>
}

// Pick the ways you'd like to help. Each one adds a layer, and starts your message.
export default function Builder({ onDone }) {
  const calm = !!useReducedMotion()
  const [picks, setPicks] = useState([])
  const [plain, setPlain] = useState(() => !canDraw())
  const toggle = (label) => setPicks((p) => (p.includes(label) ? p.filter((x) => x !== label) : [...p, label]))
  const said = WAYS.filter((w) => picks.includes(w.label)).map((w) => w.say)

  return (
    <div className="builder">
      <div className="builder__say">
        <h3>Build your sandwich</h3>
        <p className="builder__lead" id="ways-h">Pick the ways you&rsquo;d like to contribute. Each one adds a layer.</p>
        <fieldset aria-labelledby="ways-h">
          {WAYS.map((w) => {
            const at = picks.indexOf(w.label)
            return (
              <label key={w.label} className="way">
                <input type="checkbox" checked={at >= 0} onChange={() => toggle(w.label)} />
                <span className="way__box" style={at >= 0 ? { '--fill': `var(--${filling(at) === 'pb' ? 'crust-dark' : 'grape'})` } : undefined}><CheckIcon size={22} strokeWidth={3.4} /></span>
                {w.label}
              </label>
            )
          })}
        </fieldset>
        <p>As a nonprofit, SPS can sign off on community service hours for all ages.</p>
        <button type="button" className="btn btn--grape" onClick={() => onDone(said.length ? `Hi Lucas, I'd like to help by ${list(said)}.` : '')}>I want to contribute <ArrowRightIcon size={18} /></button>
      </div>
      {plain
        ? <div className="builder__stage" aria-hidden="true"><img src="/logo/sandwich-900.webp" width="900" height="760" loading="lazy" decoding="async" alt="" /></div>
        : <Stage picks={picks} calm={calm} onFail={() => setPlain(true)} />}
    </div>
  )
}
