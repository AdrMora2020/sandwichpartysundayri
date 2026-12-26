import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import HeartHalf, { HEART, SEAM } from './HeartHalf.jsx'
import { ChevronDownIcon } from './Icons.jsx'
import Photo, { photoProps } from './Photo.jsx'
import { HERO, STRIPE_URL } from '../content.js'
import { goTo } from '../scrollTo.js'

const clamp = (v) => Math.min(1, Math.max(0, v))
const seg = (v, a, b) => clamp((v - a) / (b - a))
const easeOut = (t) => 1 - (1 - t) ** 3
const easeInOut = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t

const PHOTO_ALT = 'More than a dozen Sandwich Party Sunday friends in matching purple shirts, standing close together. In front, one holds up a framed sign that says: you are seen, valued and loved.'

// The scroll story, as fractions of the pinned distance.
const T = { heartHome: 0.3, night: [0.18, 0.31], tear: [0.33, 0.8], pan: [0.54, 1], message: [0.6, 0.74] }
// Pinned distance in px. Tall screens get longer, because the photo has further to slide.
const pinned = () => Math.round(window.innerHeight * (window.innerHeight > window.innerWidth ? 2 : 1.7))

// The paper behind the heart rips along the same zigzag as the heart itself,
// carried on above and below it, so the whole tear is one continuous line.
// --hp is the heart's size in px. Each sheet is half the stage plus the zigzag.
const amp = `${SEAM.amp / 100} * var(--hp)`
const zig = (odd, even) =>
  Array.from({ length: 45 }, (_, k) => {
    const i = k - 17
    return `${i % 2 ? odd : even} calc(50% + ${((i / SEAM.teeth - 0.5) * SEAM.ratio).toFixed(4)} * var(--hp))`
  }).join(', ')
const SHEET = {
  left: `polygon(0 0, ${zig('100%', `calc(100% - 2 * ${amp})`)}, 0 100%)`,
  right: `polygon(100% 0, ${zig(`calc(2 * ${amp})`, '0%')}, 100% 100%)`,
}

const CRUMBS = [
  ['5%', '22%', 20, 'pb'], ['11%', '88%', 13, 'grape'], ['43%', '14%', 11, 'crust'], ['49%', '90%', 17, 'pb'],
  ['95%', '23%', 18, 'grape'], ['91%', '90%', 14, 'crust'], ['56%', '26%', 9, 'grape'], ['97%', '62%', 10, 'pb'],
]

function Copy() {
  const jump = (id) => (e) => { e.preventDefault(); goTo(id) }
  return (
    <>
      <h1 className="hero__title">{HERO.title[0]} <span>{HERO.title[1]}</span></h1>
      <p className="hero__sub">{HERO.sub}</p>
      <div className="hero__cta">
        <a className="btn btn--grape" href="#get-involved" onClick={jump('get-involved')}>Get involved</a>
        <a className="btn btn--punch" href="#sunday" onClick={jump('sunday')}>Join us Sunday</a>
        <a className="btn btn--line" href={STRIPE_URL} target="_blank" rel="noopener noreferrer">Donate<span className="sr-only"> (opens Stripe in a new tab)</span></a>
      </div>
    </>
  )
}

const Message = () => (
  <p className="hero__message"><span>{HERO.reveal[0]}</span> <span>{HERO.reveal[1]}</span></p>
)

const Crumbs = () => CRUMBS.map(([left, top, size, tone]) => (
  <i key={left + top} className={`crumb crumb--${tone}`} style={{ left, top, width: size, height: size }} />
))

const StillPhoto = () => (
  <div className="hero__still-photo">
    <Photo name="community" alt={PHOTO_ALT} sizes="100vw" />
    <Message />
  </div>
)

// For people who ask for reduced motion. The first screen matches the moving one exactly,
// because that is what the page shows until its JavaScript arrives. Then the photo, in the open.
function CalmHero() {
  return (
    <section className="hero hero--calm" id="top">
      <div className="hero__stage">
        <div className="hero__crumbs" aria-hidden="true"><Crumbs /></div>
        <div className="hero__grid">
          <div className="hero__copy"><Copy /></div>
          <div className="hero__slot" aria-hidden="true">
            <div className="hero__perch"><img className="hero__poster" {...HEART} /></div>
            <p className="hero__cue">Scroll to open <ChevronDownIcon size={20} /></p>
          </div>
        </div>
      </div>
      <StillPhoto />
    </section>
  )
}

// For windows too short to show the headline and buttons at once (400% zoom).
function StillHero() {
  return (
    <section className="hero hero--still" id="top">
      <div className="hero__copy"><Copy /></div>
      <div className="heart" aria-hidden="true"><HeartHalf side="left" /><HeartHalf side="right" /></div>
      <StillPhoto />
    </section>
  )
}

// At rest: headline, buttons and the heart. On scroll: the copy lifts away, the
// heart takes the middle, tears open, and the group photo is behind it.
// Everything that moves is transform or opacity, so phones can keep up.
function ScrollHero({ onTooTall }) {
  const stage = useRef(null)
  const grid = useRef(null)
  const copy = useRef(null)
  const perch = useRef(null)
  const photo = useRef(null)

  // The pinned distance is fixed in px until the width changes. Phone toolbars
  // resize the viewport mid-scroll, and that must not move the animation.
  // Until it is measured the CSS has the same number, so nothing moves.
  const [pin, setPin] = useState(0)
  useLayoutEffect(() => {
    let width = window.innerWidth
    setPin(pinned())
    const on = () => {
      if (window.innerWidth === width) return
      width = window.innerWidth
      setPin(pinned())
    }
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  const { scrollY } = useScroll()
  const raw = useTransform(scrollY, (y) => (pin ? clamp(y / pin) : 0))
  const p = useSpring(raw, { stiffness: 300, damping: 26, mass: 0.5 }) // smooths wheel steps, no overshoot

  // Where the heart rests, relative to the middle of the stage.
  const gx = useMotionValue(0)
  const gy = useMotionValue(0)
  const gs = useMotionValue(0.6)
  const spare = useMotionValue(0) // how much wider than the stage the photo is
  // A plain picture of the heart is on the page from the start. The heart that tears takes
  // its place, in the same spot, once it is loaded and measured.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let here = true
    const halves = [...stage.current.querySelectorAll('.heart__half img')]
    Promise.all(halves.map((img) => img.decode().catch(() => {}))).then(() => { if (here) setReady(true) })
    return () => { here = false }
  }, [])
  useLayoutEffect(() => {
    const measure = () => {
      if (!stage.current) return
      const s = stage.current.getBoundingClientRect()
      const r = perch.current.getBoundingClientRect()
      const hp = Math.round(Math.min(760, s.width * 0.96, s.height * 0.96))
      gx.set(r.left + r.width / 2 - (s.left + s.width / 2))
      gy.set(r.top + r.height / 2 - (s.top + s.height / 2))
      gs.set(Math.max(0.05, Math.min(r.width, r.height / SEAM.ratio) / hp))
      stage.current.style.setProperty('--hp', `${hp}px`)
      spare.set(Math.max(0, photo.current.offsetWidth - s.width))

      const css = getComputedStyle(grid.current)
      const room = grid.current.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)
      const heart = css.flexDirection === 'column' ? 70 : 0
      if (copy.current.offsetHeight + heart > room + 1 && document.fonts?.status !== 'loading') onTooTall()
    }
    measure()
    const ro = new ResizeObserver(measure)
    for (const el of [stage, copy, perch, photo]) ro.observe(el.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [gx, gy, gs, spare, onTooTall])

  const copyOpacity = useTransform(p, [0.03, 0.18], [1, 0])
  const copyY = useTransform(p, [0, 0.2], [0, -70])
  const copyEvents = useTransform(p, (v) => (v > 0.14 ? 'none' : 'auto'))
  const cueOpacity = useTransform(p, [0, 0.05], [1, 0])

  const home = useTransform(p, (v) => easeOut(seg(v, 0, T.heartHome)))
  const heartX = useTransform(() => mix(gx.get(), 0, home.get()))
  const heartY = useTransform(() => mix(gy.get(), 0, home.get()))
  const heartS = useTransform(() => mix(gs.get(), 1, home.get()))

  // The heart leans toward the mouse at rest and flattens before it tears.
  const leanX = useSpring(0, { stiffness: 120, damping: 18 })
  const leanY = useSpring(0, { stiffness: 120, damping: 18 })
  const rotateX = useTransform(() => leanX.get() * (1 - home.get()))
  const rotateY = useTransform(() => leanY.get() * (1 - home.get()))
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    leanY.set((e.clientX / window.innerWidth - 0.5) * 16)
    leanX.set((e.clientY / window.innerHeight - 0.5) * -12)
  }
  const onPointerLeave = () => { leanX.set(0); leanY.set(0) }

  // One value drives the paper and the heart, so they rip as one thing.
  const tear = useTransform(p, (v) => easeInOut(seg(v, ...T.tear)))
  const goLeft = useTransform(tear, (t) => `${t * -64}vw`)
  const goRight = useTransform(tear, (t) => `${t * 64}vw`)
  const turnLeft = useTransform(tear, [0, 1], [0, -10])
  const turnRight = useTransform(tear, [0, 1], [0, 10])

  const night = useTransform(p, T.night, [0, 1])
  // Once the whole stage is grape, the grape paper and the photo behind it switch on
  // unseen. Opacity, not visibility, so screen readers can always reach the photo.
  const behind = useTransform(p, (v) => (v > T.night[1] ? 1 : 0))
  // The photo is wider than the screen, so it slides from one end to the other and
  // everybody in it gets seen, on phones too.
  const photoX = useTransform(() => -spare.get() * seg(p.get(), ...T.pan))
  // Named inputs, because one read inside the condition can go unnoticed and never update.
  const photoS = useTransform([spare, tear], ([extra, t]) => (extra ? 1 : mix(1.1, 1, t)))
  const messageO = useTransform(p, T.message, [0, 1])
  const messageY = useTransform(p, T.message, [28, 0])
  const crumbY = useTransform(p, [0, 1], [0, -260])
  const crumbO = useTransform(p, [0.12, 0.28], [1, 0])

  // Tabbing back up to a faded button brings it back. Mouse clicks don't trigger this.
  const onFocus = (e) => {
    if (raw.get() > 0.03 && e.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <section className="hero hero--scroll" id="top" style={pin ? { '--pin': `${pin}px` } : undefined} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div className="hero__night" style={{ opacity: night }} aria-hidden="true" />
      <div className="hero__stage" ref={stage}>
        <motion.div className="hero__crumbs" style={{ y: crumbY, opacity: crumbO }} aria-hidden="true">
          <Crumbs />
        </motion.div>

        <div className="hero__grid" ref={grid}>
          <motion.div className="hero__copy" ref={copy} style={{ opacity: copyOpacity, y: copyY, pointerEvents: copyEvents }} onFocus={onFocus}>
            <Copy />
          </motion.div>
          <div className="hero__slot" aria-hidden="true">
            <div className="hero__perch" ref={perch}>{!ready && <img className="hero__poster" fetchpriority="high" {...HEART} />}</div>
            <motion.p className="hero__cue" style={{ opacity: cueOpacity }}>Scroll to open <ChevronDownIcon size={20} /></motion.p>
          </div>
        </div>

        {/* Nobody can see this photo until they scroll, so it waits for the heart */}
        <motion.div className={`hero__scene${ready ? ' is-on' : ''}`} style={{ opacity: behind }}>
          <motion.img ref={photo} className="hero__photo" alt={PHOTO_ALT} loading="lazy"
            {...photoProps('community', '(max-aspect-ratio: 1/1) 161vh, max(100vw, 217vh)')}
            style={{ x: photoX, scale: photoS }} />
        </motion.div>
        <motion.div className="hero__caption" style={{ opacity: messageO, y: messageY }}><Message /></motion.div>

        <motion.div className="hero__paper" style={{ opacity: behind }} aria-hidden="true">
          <motion.div className="hero__sheet hero__sheet--left" style={{ x: goLeft, clipPath: SHEET.left, WebkitClipPath: SHEET.left }} />
          <motion.div className="hero__sheet hero__sheet--right" style={{ x: goRight, clipPath: SHEET.right, WebkitClipPath: SHEET.right }} />
        </motion.div>

        <motion.div className="hero__heart" aria-hidden="true"
          style={{ x: heartX, y: heartY, scale: heartS, rotateX, rotateY, transformPerspective: 1100, visibility: ready ? 'visible' : 'hidden' }}>
          <div className={`hero__beat${ready ? ' is-on' : ''}`}>
            <motion.div className="heart__half" style={{ x: goLeft, rotate: turnLeft }}><HeartHalf side="left" /></motion.div>
            <motion.div className="heart__half" style={{ x: goRight, rotate: turnRight }}><HeartHalf side="right" /></motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default function Hero() {
  const reduce = useReducedMotion()
  const [fits, setFits] = useState(true)
  const [tooTall] = useState(() => () => setFits(false))

  // Give the scrolling version another try when the window changes for real.
  // Small height changes are only a phone toolbar sliding away.
  useEffect(() => {
    if (fits) return
    const w = window.innerWidth
    const h = window.innerHeight
    let timer // Safari reports the new size before it has laid the page out, so wait a beat
    const on = () => {
      clearTimeout(timer)
      timer = setTimeout(() => { if (Math.abs(window.innerWidth - w) > 40 || window.innerHeight - h > 90) setFits(true) }, 150)
    }
    window.addEventListener('resize', on)
    return () => { clearTimeout(timer); window.removeEventListener('resize', on) }
  }, [fits])

  if (reduce) return <CalmHero />
  return fits ? <ScrollHero onTooTall={tooTall} /> : <StillHero />
}
