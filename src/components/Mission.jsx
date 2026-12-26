import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { MISSION } from '../content.js'
import Photo from './Photo.jsx'
import Reveal from './Reveal.jsx'

const words = MISSION.split(' ')

function Word({ p, i, children }) {
  const at = i / words.length
  const color = useTransform(p, [at, at + 0.08], ['#7A6248', '#74304A'])
  return <motion.span style={{ color }}>{children} </motion.span>
}

// The mission soaks in word by word, like jelly into bread. The unread color
// still passes 4.5:1 on cream.
export default function Mission() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.55'] })
  return (
    <section className="section" id="mission" aria-labelledby="mission-h">
      <div className="wrap mission">
        <div>
          <h2 className="h2" id="mission-h">Our mission</h2>
          <p className="mission__text" ref={ref}>
            {reduce ? MISSION : words.map((w, i) => <Word key={i} p={scrollYProgress} i={i}>{w}</Word>)}
          </p>
        </div>
        <Reveal as="figure" className="shot shot--tilt">
          <Photo name="shirt" sizes="(max-width: 899px) 86vw, 400px"
            alt="Someone in a purple Sandwich Party Sunday shirt, seen from behind, beside tall stacks of sandwiches." />
          <figcaption>&ldquo;Everything has beauty in it, just not everyone sees it.&rdquo; <span>The line on the back of our shirts, credited to Confucius</span></figcaption>
        </Reveal>
      </div>
    </section>
  )
}
