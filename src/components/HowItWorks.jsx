import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { FOOD_PROMISE, STEPS } from '../content.js'
import Clip from './Clip.jsx'
import { STEP_ICONS } from './Icons.jsx'
import Reveal from './Reveal.jsx'

// A slice of bread, drawn like the logo: a golden crust with a dark outline.
const SLICE = 'M62 484C44 484 34 472 34 454V216C34 202 28 196 20 186C6 168 2 148 2 124C2 54 62 10 136 10H264C338 10 398 54 398 124C398 148 394 168 380 186C372 196 366 202 366 216V454C366 472 356 484 338 484Z'

// A line of jelly runs through the four steps as you scroll. Each step fills in
// when the line reaches it. The words are readable the whole time.
// Where the line meets each step, as a share of its length: across, then down.
const REACHED = { across: [0.02, 0.27, 0.53, 0.79], down: [0.02, 0.32, 0.64, 0.95] }

export default function HowItWorks() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [lit, setLit] = useState(reduce ? 4 : 0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] })
  const line = useSpring(scrollYProgress, { stiffness: 160, damping: 32 })
  useMotionValueEvent(line, 'change', (v) => {
    if (reduce) return
    const marks = REACHED[window.matchMedia('(min-width: 700px)').matches ? 'across' : 'down']
    setLit(marks.filter((t) => v >= t).length)
  })
  const draw = reduce ? 1 : line

  return (
    <section className="section section--pb" id="how-it-works" aria-labelledby="how-h">
      <div className="wrap">
        <h2 className="h2" id="how-h">How it works</h2>
        <div className="steps" ref={ref}>
          <svg className="steps__line steps__line--wide" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
            <motion.path d="M24 27 C 90 -4, 170 88, 250 40 S 420 -8, 500 40 S 670 88, 750 40 S 920 -8, 1000 40" style={{ pathLength: draw }} />
          </svg>
          <svg className="steps__line steps__line--tall" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
            <motion.path d="M23 14 C 36 90, 2 165, 20 250 S 38 415, 20 500 S 2 665, 20 750 S 38 915, 20 1000" style={{ pathLength: draw }} />
          </svg>
          <ol role="list">
            {STEPS.map((s, i) => {
              const StepIcon = STEP_ICONS[s.icon] || STEP_ICONS.sandwich
              return (
                <li key={s.title} className={i < lit ? 'is-lit' : undefined}>
                  <span className="steps__dot"><StepIcon size={34} strokeWidth={1.8} /></span>
                  <div><h3>{s.title}</h3><p>{s.text}</p></div>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="table">
          <Reveal as="figure" className="slice">
            <div className="slice__window">
              <Clip src="/video/table.mp4" still="table" sizes="(max-width: 699px) 88vw, 460px"
                alt="Silent video. A long table covered in rows of bread slices. People in purple shirts and gloves add peanut butter and jelly, and one smiles at the camera." />
              {/* Painted over the video in the section's own color, with a hole in it. Lighter than clipping a video. */}
              <svg className="slice__frame" viewBox="0 0 400 494" aria-hidden="true">
                <path className="slice__around" fillRule="evenodd" d={`M-4 -4H404V498H-4Z${SLICE}`} />
                <path className="slice__outline" d={SLICE} />
                <path className="slice__crust" d={SLICE} />
              </svg>
            </div>
            <figcaption>Making lunch on Sunday, July 12, 2026</figcaption>
          </Reveal>
          <p className="promise"><strong>{FOOD_PROMISE[0]}</strong> {FOOD_PROMISE[1]}</p>
        </div>
      </div>
    </section>
  )
}
