// Bread crumbs on a grape table. They gather into a number made of exactly that many
// crumbs, break apart into the next one, and scatter when you brush them.
import { camera, mesh, program } from './kit.js'

const MAX = 1200
const TILT = 1.16 // how steeply we look down at the table
const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

// Spread `count` points evenly inside the shape of a number, in the headline font.
// Gives [x, y] pairs, one unit wide in total, and the size a crumb needs to fill it.
// It stops after each round, so the work can be spread out and never holds up scrolling.
export function* packing(count, family = 'Fredoka') {
  const [W, H] = [320, 146]
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d', { willReadFrequently: true })
  g.font = `700 200px ${family}, sans-serif`
  g.textAlign = 'center'
  const m = g.measureText(String(count))
  const [left, right, up, down] = [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent]
  const fit = Math.min((W - 6) / (left + right), (H - 6) / (up + down))
  g.setTransform(fit, 0, 0, fit, W / 2 + ((left - right) / 2) * fit, H / 2 + ((up - down) / 2) * fit)
  g.fillText(String(count), 0, 0)
  const px = g.getImageData(0, 0, W, H).data
  const inside = new Int16Array(W * H * 2)
  let total = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 127) { inside[total * 2] = x; inside[total * 2 + 1] = y; total++ }

  const next = rand(count * 7919 + 13)
  const [X, Y] = [new Float32Array(count), new Float32Array(count)]
  for (let i = 0; i < count; i++) {
    const k = Math.min(total - 1, Math.floor(((i + next()) / count) * total)) * 2
    X[i] = inside[k] + next()
    Y[i] = inside[k + 1] + next()
  }
  // Each round, every point moves to the middle of the ground that is closest to it.
  // Points are kept in a grid of small lists so only the near ones are compared.
  const cell = Math.sqrt(total / count) * 1.5
  const cols = Math.ceil(W / cell) + 3
  const lines = Math.ceil(H / cell) + 3
  const first = new Int32Array(cols * lines)
  const after = new Int32Array(count)
  const sum = new Float32Array(count * 3)
  for (let round = 0; round < 10; round++) {
    yield
    first.fill(-1)
    sum.fill(0)
    for (let i = 0; i < count; i++) {
      const b = (Math.floor(Y[i] / cell) + 1) * cols + Math.floor(X[i] / cell) + 1
      after[i] = first[b]
      first[b] = i
    }
    for (let k = 0; k < total; k++) {
      const x = inside[k * 2] + 0.5
      const y = inside[k * 2 + 1] + 0.5
      const b = (Math.floor(y / cell) + 1) * cols + Math.floor(x / cell) + 1
      let best = 1e9
      let who = -1
      for (let v = -cols; v <= cols; v += cols) for (let u = -1; u <= 1; u++) for (let i = first[b + v + u]; i >= 0; i = after[i]) {
        const d = (X[i] - x) * (X[i] - x) + (Y[i] - y) * (Y[i] - y)
        if (d < best) { best = d; who = i }
      }
      if (who >= 0) { sum[who * 3] += x; sum[who * 3 + 1] += y; sum[who * 3 + 2]++ }
    }
    for (let i = 0; i < count; i++) if (sum[i * 3 + 2]) { X[i] = sum[i * 3] / sum[i * 3 + 2]; Y[i] = sum[i * 3 + 1] / sum[i * 3 + 2] }
  }
  const points = Array.from(X, (x, i) => [x / W - 0.5, (Y[i] - H / 2) / W]).sort((a, b) => a[0] - b[0])
  return { points, size: Math.sqrt(total / count / Math.PI) / W }
}

// A lumpy little ball: a 20-sided shape, split once, pushed in and out
function lump(gl) {
  const t = (1 + Math.sqrt(5)) / 2
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
  const mid = {}
  const half = (a, b) => (mid[a < b ? `${a},${b}` : `${b},${a}`] ??= v.push(v[a].map((n, i) => (n + v[b][i]) / 2)) - 1)
  const index = f.flatMap(([a, b, c]) => { const [x, y, z] = [half(a, b), half(b, c), half(c, a)]; return [a, x, z, b, y, x, c, z, y, x, y, z] })
  const next = rand(41)
  const pos = v.flatMap((p) => { const l = Math.hypot(...p); const r = 0.8 + next() * 0.34; return p.map((n) => (n / l) * r) })
  return { pos: new Float32Array(pos), index: new Uint16Array(index) }
}

const PLACE = `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aAt; layout(location=2) in vec4 aTurn;
uniform mat4 uCam; uniform vec3 uInk;`
const VERT = `${PLACE}
out vec3 vP; flat out float vTone;
mat3 turn(vec3 a, float t) { a = normalize(a); float c = cos(t), s = sin(t), i = 1. - c;
  return mat3(c + a.x*a.x*i, a.y*a.x*i + a.z*s, a.z*a.x*i - a.y*s, a.x*a.y*i - a.z*s, c + a.y*a.y*i, a.z*a.y*i + a.x*s, a.x*a.z*i + a.y*s, a.y*a.z*i - a.x*s, c + a.z*a.z*i); }
void main() {
  vec3 q = turn(vec3(aTurn.x - .5, aTurn.y - .5, .31), aTurn.z) * (aP * vec3(1., .82 + aTurn.x * .3, .8 + aTurn.y * .35));
  vec3 p = q * aAt.w + aAt.xyz; vP = p; vTone = aTurn.w;
  gl_Position = uCam * vec4(p, 1.);
  if (uInk.z > 0.) { vec2 e = (uCam * vec4(q, 0.)).xy * uInk.xy; gl_Position.xy += normalize(e + 1e-6) / uInk.xy * uInk.z * gl_Position.w * step(.0001, aAt.w); }
}`
const FRAG = `
in vec3 vP; flat in float vTone; uniform vec3 uInk; out vec4 o;
void main() {
  if (uInk.z > 0.) { o = vec4(.180,.055,.110, 1.); return; }
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  float lit = dot(n, normalize(vec3(-.5, .9, .1)));
  vec3 base = vTone < .5 ? vec3(.976,.922,.773) : vTone < .84 ? vec3(.933,.741,.416) : vec3(.808,.557,.263);
  vec3 low = vTone < .5 ? vec3(.847,.690,.447) : vTone < .84 ? vec3(.725,.478,.212) : vec3(.565,.345,.133);
  o = vec4(mix(low, base, smoothstep(.15, .62, lit)) + .06 * smoothstep(.86, .97, lit), 1.);
}`
const SHADE_VERT = `${PLACE}
out vec2 vQ; out float vA;
void main() { vQ = aP.xy; float r = aAt.w * (1.5 + aAt.y * 2.); vA = .5 / (1. + aAt.y * 9.) * step(.0001, aAt.w);
  gl_Position = uCam * vec4(aAt.x + aP.x * r + aAt.w * .4 + aAt.y * .5, 0., aAt.z + aP.y * r + aAt.w * .45 + aAt.y * .28, 1.); }`
const SHADE_FRAG = `
in vec2 vQ; in float vA; out vec4 o;
void main() { float a = (1. - smoothstep(.35, 1., length(vQ))) * vA; o = vec4(.165,.035,.090, 1.) * a; }`

export function createCrumbs(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  const solid = program(gl, VERT, FRAG)
  const shade = program(gl, SHADE_VERT, SHADE_FRAG)
  const { pos, index } = lump(gl)
  const ball = mesh(gl, [[pos, 3]], index)
  const flat = mesh(gl, [[new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3]])
  const at = new Float32Array(MAX * 4) // x, height, z, size
  const spin = new Float32Array(MAX * 4) // two fixed random numbers, angle, tone
  const [atBuf, spinBuf] = [gl.createBuffer(), gl.createBuffer()]
  for (const vao of [ball.vao, flat.vao]) {
    gl.bindVertexArray(vao)
    ;[[atBuf, at, 1], [spinBuf, spin, 2]].forEach(([b, data, slot]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0)
      gl.vertexAttribDivisor(slot, 1)
    })
  }
  gl.bindVertexArray(null)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const next = rand(97)
  const vel = new Float32Array(MAX * 3)
  const goal = new Float32Array(MAX * 3) // x, z, size
  const slow = new Float32Array(MAX)
  for (let i = 0; i < MAX; i++) { spin.set([next(), next(), next() * 6.28, next()], i * 4); slow[i] = 0.75 + next() * 0.5 }
  let live = 0 // crumbs in the number we are showing
  let used = 0 // crumbs still on the table, some on their way out
  let settled = true

  // Break into (or join up as) the next number. calm: no flight, just be there.
  function show({ points, size }, calm) {
    const n = points.length
    const before = live
    for (let i = 0; i < n; i++) {
      goal.set([points[i][0], points[i][1], size * 1.02], i * 3)
    }
    if (!before) {
      for (let i = 0; i < n; i++) at.set([points[i][0] * 1.9 + (next() - 0.5) * 0.7, 0.5 + next() * 0.9, points[i][1] * 1.9 + (next() - 0.5) * 0.5, 0], i * 4)
    } else {
      // Every new crumb starts out of an old one that was close to it
      const old = at.slice(0, before * 4)
      const order = Array.from({ length: before }, (_, i) => i).sort((a, b) => old[a * 4] - old[b * 4])
      for (let i = 0; i < n; i++) { const p = order[Math.min(before - 1, Math.floor((i / n) * before))] * 4; at.set(old.subarray(p, p + 4), i * 4) }
      for (let i = n; i < used; i++) { const p = Math.floor(next() * n); goal.set([points[p][0], points[p][1], 0], i * 3) }
    }
    for (let i = 0; i < Math.max(n, used); i++) {
      if (calm) { at.set([goal[i * 3], goal[i * 3 + 2], goal[i * 3 + 1], goal[i * 3 + 2]], i * 4); vel.fill(0, i * 3, i * 3 + 3); continue }
      const a = next() * 6.28
      const kick = before ? 0.35 + next() * 0.75 : 0
      vel[i * 3] += Math.cos(a) * kick
      vel[i * 3 + 1] += before ? 0.8 + next() * 1.4 : 0
      vel[i * 3 + 2] += Math.sin(a) * kick
    }
    used = calm ? n : Math.max(n, used)
    live = n
    settled = false
  }

  // finger: { x, z, vx, vz, on } on the table, or null
  function step(dt, finger) {
    if (settled && !finger) return false
    let busy = 0
    const drag = Math.exp(-5.2 * dt)
    for (let i = 0; i < used; i++) {
      const k = i * 4
      const v = i * 3
      const size = goal[v + 2]
      const pull = 34 * slow[i]
      const floor = at[k + 3] * 0.85
      const low = at[k + 1] <= floor + 0.002
      vel[v] += (goal[v] - at[k]) * pull * dt
      vel[v + 2] += (goal[v + 1] - at[k + 2]) * pull * dt
      vel[v + 1] -= 7.5 * dt
      if (finger) {
        const dx = at[k] - finger.x
        const dz = at[k + 2] - finger.z
        const d = Math.hypot(dx, dz) + 1e-4
        if (d < finger.r) {
          const push = (1 - d / finger.r) * 26 * dt
          vel[v] += (dx / d) * push + finger.vx * dt * 9 * (1 - d / finger.r)
          vel[v + 2] += (dz / d) * push + finger.vz * dt * 9 * (1 - d / finger.r)
          if (low) vel[v + 1] += push * 1.1 * slow[i]
        }
      }
      vel[v] *= drag
      vel[v + 2] *= drag
      at[k] += vel[v] * dt
      at[k + 1] += vel[v + 1] * dt
      at[k + 2] += vel[v + 2] * dt
      if (at[k + 1] < floor) { at[k + 1] = floor; vel[v + 1] = vel[v + 1] < -0.5 ? -vel[v + 1] * 0.32 : 0 }
      at[k + 3] += (size - at[k + 3]) * Math.min(1, dt * 7)
      const speed = Math.hypot(vel[v], vel[v + 2]) + (at[k + 1] > floor + 0.004 ? 0.3 : 0)
      spin[k + 2] += speed * dt * 5 * (i % 2 ? 1 : -1)
      if (speed > 0.004 || Math.abs(size - at[k + 3]) > size * 0.01 + 0.0002) busy++
    }
    if (!busy && !finger) { used = live; settled = true }
    return !settled
  }

  let cam = null
  // Fit the number, one unit wide, into the canvas with a little room around it
  function view({ room = 1.16, leanX = 0, leanY = 0 } = {}) {
    const aspect = canvas.width / canvas.height
    const span = Math.max(room, 0.56 * room * aspect)
    const dist = 3.4
    const tilt = TILT + leanY
    const fov = 2 * Math.atan(span / aspect / 2 / dist)
    cam = { fov, aspect, tilt, dist, eye: [Math.sin(leanX) * dist * 0.5, Math.sin(tilt) * dist, Math.cos(tilt) * dist], at: [0, 0, 0.012] }
    return cam
  }
  // Where a point on the canvas (0..1 across and down) touches the table
  function touch(u, v) {
    const h = Math.tan(cam.fov / 2)
    const f = [cam.at[0] - cam.eye[0], cam.at[1] - cam.eye[1], cam.at[2] - cam.eye[2]]
    const l = Math.hypot(...f)
    const fw = f.map((n) => n / l)
    const rl = Math.hypot(fw[2], fw[0])
    const right = [-fw[2] / rl, 0, fw[0] / rl]
    const up = [right[1] * fw[2] - right[2] * fw[1], right[2] * fw[0] - right[0] * fw[2], right[0] * fw[1] - right[1] * fw[0]]
    const sx = (u * 2 - 1) * h * cam.aspect
    const sy = (1 - v * 2) * h
    const d = fw.map((n, i) => n + right[i] * sx + up[i] * sy)
    const t = -cam.eye[1] / d[1]
    return [cam.eye[0] + d[0] * t, cam.eye[2] + d[2] * t]
  }

  function draw(ink) {
    if (!cam) view()
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (!used) return
    const m = camera(cam)
    gl.bindBuffer(gl.ARRAY_BUFFER, atBuf)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, at, 0, used * 4)
    gl.bindBuffer(gl.ARRAY_BUFFER, spinBuf)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, spin, 0, used * 4)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.useProgram(shade.p)
    gl.uniformMatrix4fv(shade.u.uCam, false, m)
    gl.bindVertexArray(flat.vao)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, used)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.useProgram(solid.p)
    gl.uniformMatrix4fv(solid.u.uCam, false, m)
    gl.bindVertexArray(ball.vao)
    for (const [face, px] of [[gl.FRONT, ink], [gl.BACK, 0]]) {
      gl.cullFace(face)
      gl.uniform3f(solid.u.uInk, canvas.width / 2, canvas.height / 2, px)
      gl.drawElementsInstanced(gl.TRIANGLES, ball.count, gl.UNSIGNED_SHORT, 0, used)
    }
  }
  return { gl, show, step, view, touch, draw, get count() { return live } }
}
