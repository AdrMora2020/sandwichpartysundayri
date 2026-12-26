import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ABOUT_CLOSE } from '../content.js'

// Words that get crossed out with jelly, and words that get spread with peanut butter.
// If the sentence changes and a word is gone, it is just plain text.
const CROSS = ['recipients', 'volunteers']
const SPREAD = ['friends', 'neighbors', 'contributors']
// Plain text, a marked word, and the comma or period that has to stay with it, in turn
const PARTS = ABOUT_CLOSE.split(new RegExp(`\\b(${[...CROSS, ...SPREAD].join('|')})\\b([;,.]?)`))
const COUNT = Math.floor(PARTS.length / 3)

function Mark({ word, i, p }) {
  const from = 0.06 + (i / COUNT) * 0.78
  const t = useTransform(p, [from, from + 0.2], [0, 1])
  const wipe = useTransform(t, (v) => `inset(-20% ${(100 - v * 108).toFixed(1)}% -20% -8%)`)
  if (CROSS.includes(word)) {
    return (
      <span className="creed__cross">{word}
        <motion.svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true" style={{ clipPath: wipe }}><path d={i % 2 ? 'M3 12C36 4 70 13 104 7S164 4 197 8C201 13 199 18 194 18C160 14 138 19 104 18S36 15 6 21C0 20 0 15 3 12Z' : 'M4 6C38 10 72 3 108 8S166 11 196 5C201 9 200 15 195 16C164 22 142 16 108 19S38 21 5 17C0 14 0 9 4 6Z'} /></motion.svg>
      </span>
    )
  }
  return (
    <span className={`creed__spread creed__spread--${i % 3}`}>
      <motion.svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" style={{ clipPath: wipe }}><path d="M5 16C22 4 48 11 76 7S142 3 168 8S199 13 195 28S200 50 178 53S126 50 98 55S44 52 24 54S1 48 6 36S-2 24 5 16Z" /></motion.svg>
      <span>{word}</span>
    </span>
  )
}

// The line the whole organization stands on, marked up as you read it
export default function Creed() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.82', 'end 0.5'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 130, damping: 30 })
  const p = useTransform([smooth], ([v]) => (reduce ? 1 : v))
  return (
    <p className="creed" ref={ref}>
      {PARTS.map((t, i) => (i % 3 === 0 ? t : i % 3 === 1 && <span key={t} className="creed__word"><Mark word={t} i={(i - 1) / 3} p={p} />{PARTS[i + 1]}</span>))}
    </p>
  )
}
