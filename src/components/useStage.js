import { useEffect, useRef } from 'react'

// The build has no window. It writes the page as most people will see it.
export const canDraw = () => typeof window === 'undefined' || 'WebGL2RenderingContext' in window

// Runs a 3D scene on a canvas. It loads shortly before it comes on screen, draws only
// while something is moving, and hands its memory back once it is far away.
//   load(canvas)  makes the scene: { frame(dt, dpr) } which returns true while it moves
//   onFail()      the browser can't draw it, so show the plain version
export default function useStage(load, onFail) {
  const canvas = useRef(null)
  const wake = useRef(() => {})

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let scene = null
    let busy = false
    let gone = false
    let near = false
    let seen = false
    let raf = 0
    let last = 0

    const frame = (now) => {
      raf = 0
      if (gone || !scene || !seen) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)]
      if (!w || !h) return
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h }
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60
      last = now
      if (scene.frame(dt, dpr)) raf = requestAnimationFrame(frame)
      else last = 0
    }
    wake.current = () => { if (!raf && scene && seen) raf = requestAnimationFrame(frame) }

    async function start() {
      if (busy || scene || gone || !el.clientWidth) return // no width: this one is for another screen size
      busy = true
      try { scene = await load(el) } catch (e) { if (import.meta.env.DEV) console.error(e) }
      busy = false
      if (gone) return
      if (!scene) onFail()
      else wake.current()
    }

    // Some scenes stick to the screen, so watch the tall box they travel in
    const room = el.parentElement.parentElement
    const far = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      if (near) start()
      else if (scene) { el.width = 1; el.height = 1 }
    }, { rootMargin: '100% 0px' })
    const on = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; wake.current() })
    far.observe(room)
    on.observe(room)

    const poke = () => wake.current()
    const resized = () => { if (near) start(); poke() }
    const lost = (e) => { e.preventDefault(); scene = null }
    const back = () => { if (near) start() }
    window.addEventListener('scroll', poke, { passive: true })
    window.addEventListener('resize', resized)
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', back)
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      far.disconnect()
      on.disconnect()
      window.removeEventListener('scroll', poke)
      window.removeEventListener('resize', resized)
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', back)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { canvas, wake: () => wake.current() }
}

// Drag sideways to spin, move the mouse to lean. Up and down still scrolls the page.
export function spinHandlers(scene, lean, wake) {
  let x = 0
  let t = 0
  const drop = (e) => {
    const s = scene.current?.spin
    if (!s?.held) return
    s.held = false
    if (e.timeStamp - t > 90) s.v = 0
    e.currentTarget.classList.remove('is-held')
    wake()
  }
  return {
    onPointerDown(e) {
      const s = scene.current?.spin
      if (!s || (e.pointerType === 'mouse' && e.button)) return
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.classList.add('is-held')
      x = e.clientX
      t = e.timeStamp
      s.held = true
      s.v = 0
    },
    onPointerMove(e) {
      const s = scene.current?.spin
      if (!s) return
      if (s.held) {
        const by = (e.clientX - x) * 0.0085
        s.x -= by
        s.v = Math.max(-9, Math.min(9, -by / Math.max(0.008, (e.timeStamp - t) / 1000)))
        x = e.clientX
        t = e.timeStamp
      } else if (e.pointerType === 'mouse') {
        const r = e.currentTarget.getBoundingClientRect()
        lean.current = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]
      }
      wake()
    },
    onPointerUp: drop,
    onPointerCancel: drop,
    onPointerLeave() { lean.current = [0, 0]; wake() },
  }
}
