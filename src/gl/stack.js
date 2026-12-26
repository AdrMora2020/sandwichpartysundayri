// A sandwich that can be put together: layers drop in with weight, squash what is
// under them, and lift out again. The camera eases to wherever it is told to look.
import { createSandwich, KINDS } from './sandwich.js'

const THICK = { slice: 0.262, pb: 0.138, jelly: 0.13, lid: 0.27 } // how much each one adds to the pile
const AWAY = 2.7
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export async function createStack(canvas, { logo, rim = 0 }) {
  const image = new Image()
  image.src = logo
  await image.decode()
  let scene = createSandwich(canvas)
  if (!scene) return null
  scene.setLogo(image)

  const items = []
  const press = { x: 0, v: 0 }
  const spin = { x: 0, v: 0, held: false }
  const cam = { tilt: 0.62, spin: 0, zoom: 1, look: 0.5, rim }
  let want = { ...cam }
  let made = 0
  let moving = true

  // The layers there should be, bottom first
  function set(kinds, calm) {
    const keep = items.filter((i) => !i.gone)
    let same = 0
    while (same < kinds.length && same < keep.length && keep[same].kind === kinds[same]) same++
    if (same === kinds.length && same === keep.length) return
    // From the top: if only the lid stays, the filling slides out from under it
    let tail = 0
    while (tail < kinds.length - same && tail < keep.length - same && keep[keep.length - 1 - tail].kind === kinds[kinds.length - 1 - tail]) tail++
    keep.slice(same, keep.length - tail).forEach((i) => { i.gone = true })
    const before = tail ? items.indexOf(keep[keep.length - tail]) : items.length
    const fresh = kinds.slice(same, kinds.length - tail).map((kind) => ({ kind, h: AWAY, v: -1.5, rest: null, drip: 0.3, twist: made++ % 2 ? 0.34 : -0.34 }))
    items.splice(before, 0, ...fresh)
    if (calm) {
      for (let k = items.length - 1; k >= 0; k--) if (items[k].gone) items.splice(k, 1)
      let y = 0
      for (const i of items) { Object.assign(i, { h: 0, v: 0, rest: y, drip: 1 }); y += THICK[i.kind] }
    }
    moving = true
  }

  function look(next) { want = { ...want, ...next } }

  function step(dt) {
    let busy = false
    let y = 0
    for (const i of items) {
      const target = y
      if (!i.gone) y += THICK[i.kind]
      i.rest = i.rest === null ? target : i.rest + (target - i.rest) * (1 - Math.exp(-dt * 11))
      const was = i.h
      const [to, k, c] = i.gone ? [AWAY * 1.1, 46, 12] : [0, 105, 11.5]
      i.v += ((to - i.h) * k - i.v * c) * dt
      i.h += i.v * dt
      if (!i.gone && was > 0 && i.h <= 0 && i.v < -0.6) press.v += Math.min(4.5, -i.v * 0.62)
      if (!i.gone && i.h < 0.05) i.drip += (1 - i.drip) * (1 - Math.exp(-dt * 1.5)) // it keeps running for a moment
      if (Math.abs(i.v) > 0.004 || Math.abs(to - i.h) > 0.002 || Math.abs(target - i.rest) > 0.001 || 1 - i.drip > 0.01) busy = true
    }
    for (let k = items.length - 1; k >= 0; k--) if (items[k].gone && items[k].h > AWAY) items.splice(k, 1)
    press.v += (-press.x * 240 - press.v * 13) * dt
    press.x += press.v * dt
    if (Math.abs(press.x) + Math.abs(press.v) > 0.004) busy = true

    if (!spin.held) { // let go: it carries on, then turns back to face you
      const home = Math.round(spin.x / (Math.PI * 2)) * Math.PI * 2
      spin.v += ((home - spin.x) * 9 - spin.v * 2.6) * dt
      spin.x += spin.v * dt
      if (Math.abs(home - spin.x) + Math.abs(spin.v) > 0.003) busy = true
    }
    for (const k in cam) {
      const gap = want[k] - cam[k]
      cam[k] += gap * (1 - Math.exp(-dt * 6.5))
      if (Math.abs(gap) > 0.0015) busy = true
    }
    return busy
  }

  function frame(dt, dpr) {
    moving = step(dt)
    const squash = clamp(press.x, -0.5, 1)
    const layers = items.map((i) => {
      const air = Math.max(0, i.h)
      const soft = KINDS[i.kind].id === 1 || KINDS[i.kind].id === 2 ? 1 : 0.45
      const stretch = air > 0.03 ? clamp(-i.v * 0.035, -0.08, 0.16) : 0
      const flat = squash * 0.55 * soft + Math.max(0, -i.h) * 1.6 * soft
      return {
        kind: i.kind, y: i.rest * (1 - squash * 0.3) + air, turn: air * i.twist,
        tall: clamp(1 + stretch - flat, 0.5, 1.3), wide: 1 + flat * 0.16 - stretch * 0.25,
        drip: i.drip * (1 + Math.max(0, squash) * 0.8), alpha: 1 - ease(AWAY * 0.7, AWAY * 0.97, i.h),
      }
    })
    const px = canvas.height / 1000 // lines keep their weight at any size
    scene.draw({
      layers, tilt: cam.tilt, spin: cam.spin + spin.x, look: cam.look,
      zoom: cam.zoom * Math.min(1, (canvas.width / canvas.height) * 1.16),
      ink: clamp(7.5 * px * Math.min(1, (canvas.width / canvas.height) * 1.16), 1.6 * dpr, 4 * dpr), rim: cam.rim * dpr,
    })
    return moving || spin.held
  }

  return { gl: scene.gl, set, look, frame, spin, get height() { return items.reduce((n, i) => n + (i.gone ? 0 : THICK[i.kind]), 0) } }
}
