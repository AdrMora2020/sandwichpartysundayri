// The logo as a real 3D sandwich, drawn in the logo's own style: flat color, thick ink
// lines, a little grain. draw() paints one frame from a list of layers. It has no clock.
import { camera, mesh, norm, program } from './kit.js'
import { field, radius, TAU } from './heart.js'

const wave = (a, s) => 0.5 * Math.sin(3 * a + s) + 0.3 * Math.sin(7 * a + s * 2.3) + 0.2 * Math.sin(11 * a + s * 4.1)

// Where a filling runs over the edge: [degrees, half width, length]. 90 faces you.
// The jelly sits a little proud of the peanut butter so its drips hang clear of it.
const JELLY_RUNS = [[8, 0.055, 0.3], [27, 0.07, 0.17], [47, 0.06, 0.36], [66, 0.05, 0.2], [81, 0.075, 0.42], [101, 0.055, 0.2], [119, 0.07, 0.34], [140, 0.05, 0.16], [158, 0.065, 0.38], [181, 0.055, 0.2], [203, 0.07, 0.3], [226, 0.05, 0.16], [249, 0.06, 0.28], [292, 0.06, 0.3], [315, 0.055, 0.18], [338, 0.07, 0.34]]

export const KINDS = {
  slice: { id: 0, height: 0.27, round: 0.055, dome: 0.012, edge: (a) => -0.045 + 0.008 * wave(a, 1.7) },
  pb: { id: 1, height: 0.15, round: 0.07, dome: 0.03, edge: (a) => 0.022 * wave(a, 0.6), runs: [] },
  jelly: { id: 2, height: 0.14, round: 0.066, dome: 0.03, edge: (a) => 0.05 + 0.02 * wave(a, 3.9), runs: JELLY_RUNS },
  lid: { id: 3, height: 0.27, round: 0.03, dome: 0, edge: () => -0.004 },
}

const hang = (a, runs) => runs.reduce((most, [deg, w, len]) => {
  let d = Math.abs(a - (deg / 360) * TAU)
  d = (Math.min(d, TAU - d) * radius(a)) / w
  const finger = d < 1 ? Math.sqrt(1 - d ** 2.3) : 0
  const shoulder = 0.13 * Math.exp(-((d / 1.25) ** 4)) // softens where it leaves the edge
  return Math.max(most, len * Math.min(1, finger + shoulder))
}, 0)

// Even steps around the heart, with extra points where a drip begins and ends
function angles(runs) {
  const list = Array.from({ length: 200 }, (_, i) => (i / 200) * TAU)
  for (const [deg, w] of runs) {
    const a = (deg / 360) * TAU
    for (const f of [0.3, 0.55, 0.74, 0.87, 0.95, 0.995, 1.03, 1.15, 1.4]) for (const s of [-1, 1]) list.push((a + (s * f * w) / radius(a) + TAU) % TAU)
  }
  return list.sort((x, y) => x - y).filter((a, i, all) => !i || a - all[i - 1] > 0.0015)
}

// One layer: rings swept from its underside, around the edge, to its top.
// Each ring is [how far in, height, share of the drip, scale to the middle].
const sweep = (n, f) => Array.from({ length: n }, (_, i) => f((i + 1) / n))
function rings(h, r) {
  const q = Math.PI / 2
  const lip = 0.07
  return [
    [0.1, 0, 0, 0], [0.1, 0, 0, 0.5], [0.1, 0, 0, 1], [lip + 0.012, 0, 0, 1], [lip, 0, 0.35, 1], [lip - 0.006, 0, 0.8, 1],
    ...sweep(5, (t) => [lip * 0.49 * (1 + Math.cos(t * Math.PI)), 0, 0.9 + 0.1 * Math.sin(t * Math.PI), 1]),
    ...sweep(5, (t) => [-0.012 * Math.sin(t * Math.PI), 0.02 + t * (h - r - 0.02), 0.86 * (1 - t) ** 1.2, 1]),
    ...sweep(7, (t) => [r * (1 - Math.cos(t * q)), h - r + r * Math.sin(t * q), 0, 1]),
    ...[0.09, 0.115, 0.15, 0.2, 0.27].filter((d) => d > r + 0.01).map((d) => [d, h, 0, 1]),
    ...[0.75, 0.5, 0.25, 0].map((s) => [0.27, h, 0, s]),
  ]
}

// How much longer a ray is than the straight way in, because the outline leans.
// Averaged over a few degrees so the notch at the top stays smooth.
function lean(a) {
  let sum = 0
  for (let k = -4; k <= 4; k++) {
    const b = a + k * 0.045
    const slope = (radius(b + 0.02) - radius(b - 0.02)) / 0.04
    sum += Math.hypot(radius(b), slope) / radius(b)
  }
  return Math.min(1.8, sum / 9)
}

function layer(gl, { height, round, edge, dome, runs = [] }) {
  const ring = angles(runs)
  const row = rings(height, round)
  const [N, R] = [ring.length, row.length]
  const pos = new Float32Array(N * R * 3)
  const nor = new Float32Array(N * R * 3)
  const aux = new Float32Array(N * R * 2) // distance from the edge, drip length
  ring.forEach((a, i) => {
    const r = radius(a)
    const k = lean(a)
    const out = r + edge(a) * k
    const fall = hang(a, runs)
    row.forEach(([d, y, share, s], j) => {
      const v = i * R + j
      const far = out * (1 - 0.62 * Math.tanh((d * k) / out / 0.62)) // never crosses the middle, even under the notch
      pos.set([Math.cos(a) * far * s, y + (y >= height ? dome * (1 - s * s) : 0), Math.sin(a) * far * s], v * 3)
      aux.set([j < 2 ? 0.1 : d + (1 - s) * out * 0.7, fall * share], v * 2)
    })
  })
  const index = new Uint16Array(N * (R - 1) * 6)
  let n = 0
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < R - 1; j++) {
      const a = i * R + j
      const b = ((i + 1) % N) * R + j
      index.set([a, a + 1, b, b, a + 1, b + 1], n)
      n += 6
    }
  }
  const p = (v) => [pos[v * 3], pos[v * 3 + 1] - aux[v * 2 + 1], pos[v * 3 + 2]]
  for (let t = 0; t < index.length; t += 3) {
    const [A, B, C] = [p(index[t]), p(index[t + 1]), p(index[t + 2])]
    const [ux, uy, uz, wx, wy, wz] = [B[0] - A[0], B[1] - A[1], B[2] - A[2], C[0] - A[0], C[1] - A[1], C[2] - A[2]]
    const c = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]
    for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) nor[index[t + k] * 3 + e] += c[e]
  }
  // The flat top is flat, whatever the thin triangles near the middle say
  row.forEach(([d, y, , s], j) => { if (y >= height && (s < 1 || d >= 0.09)) for (let i = 0; i < N; i++) nor.set([0, 1, 0], (i * R + j) * 3) })
  return mesh(gl, [[pos, 3], [nor, 3], [aux, 2]], index)
}

// The letters that stick out past the heart: flat cut-outs, stacked so they have a side
function letters(gl) {
  const LEVELS = 14
  const [pos, nor, aux, index] = [[], [], [], []]
  for (const [x0, x1, z0, z1] of [[0.5, 0.92, 0.3, 0.8], [-0.5, -0.3, 0.5, 0.84]]) {
    for (let l = 0; l < LEVELS; l++) {
      const t = l / (LEVELS - 1)
      const y = 0.222 + t * 0.049
      const n = pos.length / 3
      pos.push(x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1)
      for (let k = 0; k < 4; k++) { nor.push(0, 1, 0); aux.push(t, 0) }
      index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  }
  return mesh(gl, [[new Float32Array(pos), 3], [new Float32Array(nor), 3], [new Float32Array(aux), 2]], new Uint16Array(index))
}

const VERT = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aX;
uniform mat4 uCam; uniform vec4 uAt, uSize; uniform vec2 uSpin; uniform vec3 uInk;
out vec3 vP, vN; out vec2 vQ; out float vD;
void main() {
  vec3 p = aP; p.y -= aX.y * uSize.w;
  vQ = aP.xz; vD = aX.x;
  p *= uSize.xyz;
  float c = cos(uAt.w), s = sin(uAt.w);
  mat2 turn = mat2(c, -s, s, c), spin = mat2(uSpin.x, -uSpin.y, uSpin.y, uSpin.x);
  p.xz = turn * p.xz;
  vec3 n = normalize(aN / uSize.xyz);
  n.xz = spin * (turn * n.xz); vN = n;
  p += uAt.xyz; vP = p;
  p.xz = spin * p.xz;
  gl_Position = uCam * vec4(p, 1.);
  if (uInk.z > 0.) { // the ink line: the same shape, grown by a set number of pixels
    vec2 e = (uCam * vec4(n, 0.)).xy * uInk.xy;
    gl_Position.xy += normalize(e + 1e-6) / uInk.xy * uInk.z * gl_Position.w;
  }
}`

const FRAG = `
in vec3 vP, vN; in vec2 vQ; in float vD;
uniform int uKind, uOvers; uniform vec4 uOver[8]; uniform vec3 uLight, uEye, uInk, uLine; uniform vec2 uSpin;
uniform sampler2D uField, uLogo; uniform float uAlpha;
out vec4 o;
const vec3 INK = vec3(.263,.161,.059), CRUST = vec3(.851,.663,.369), TOAST = vec3(.718,.478,.212), CRUMB = vec3(.973,.914,.757);
const vec3 PB = vec3(.784,.510,.208), PB_D = vec3(.612,.361,.106), PB_L = vec3(.941,.745,.435);
const vec3 JAM = vec3(.498,.196,.318), JAM_D = vec3(.318,.106,.196), JAM_L = vec3(.804,.467,.600);
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float heart(vec2 p) { return texture(uField, p / 3.2 + .5).r; }
vec4 logo(vec2 p) { return texture(uLogo, (p * 514. + vec2(528., 420.)) / vec2(1080., 1018.)); }
float specks(vec2 p, float size, float some) { // small round specks, like the logo's
  vec2 c = floor(p), f = fract(p); float m = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y);
    if (hash(c + g) > some) continue;
    vec2 q = g + .5 + .36 * (vec2(hash(c + g + 7.1), hash(c + g + 3.7)) * 2. - 1.) - f;
    float r = size * (.55 + .6 * hash(c + g + 1.3));
    m = max(m, 1. - smoothstep(r * .8, r, length(q * vec2(1., 1.15))));
  }
  return m;
}
float shade(vec3 p) { // shadow from every layer above, sharper the closer it is
  float s = 0.;
  for (int i = 0; i < 8; i++) {
    if (i >= uOvers) break;
    float gap = uOver[i].x - p.y;
    if (gap < -.01) continue;
    vec2 q = (p.xz + uLight.xz / uLight.y * gap) / uOver[i].z;
    float soft = .012 + gap * .07;
    s = max(s, (1. - smoothstep(-soft, soft, heart(q) - uOver[i].y)) * uOver[i].w * (1. - .45 * smoothstep(.2, 1.6, gap)));
  }
  return s;
}
float glint(float d0, float w, float a0, float a1) { // a stroke of light that follows the edge
  float a = atan(vQ.y, vQ.x); if (a < 0.) a += 6.28318;
  float r = length(vQ);
  float l = length(vec2(max(abs(a - (a0 + a1) * .5) - (a1 - a0) * .5, 0.) * r, vD - d0));
  return 1. - smoothstep(w - fwidth(l), w + fwidth(l), l);
}
void main() {
  if (uInk.z > 0.) { o = vec4(uLine, 1.) * uAlpha; return; }
  if (uKind == 4) {
    vec4 t = logo(vQ);
    if (t.a < .5 || heart(vQ) < (vD > .99 ? -.012 : .006)) discard;
    o = vec4(vD > .99 ? t.rgb : INK, 1.) * uAlpha; return;
  }
  vec3 n = normalize(vN);
  float up = smoothstep(.55, .8, n.y), w = fwidth(vD);
  float lit = dot(n, normalize(vec3(-.55, .55, .75)));
  vec3 c, dim;
  if (uKind == 0 || uKind == 3) {
    float band = 1. - smoothstep(.088 - w, .088 + w, vD);
    vec3 face = mix(CRUMB, CRUST, band);
    face = mix(face, face * vec3(.90,.83,.70), specks(vQ * 6.5 + 3., .17, .55) * (1. - band));
    face = mix(face, INK, band * smoothstep(.066 - w, .066 + w, vD));
    if (uKind == 3) { vec4 t = logo(vQ); face = mix(INK, t.rgb / max(t.a, .01), step(.02, t.a)); }
    vec3 crust = mix(CRUST, TOAST, smoothstep(.55, -.35, lit));
    crust *= 1. - .14 * specks(vec2(atan(vQ.y, vQ.x) * 9., vP.y * 9.), .22, .4);
    c = mix(crust, face, up);
    dim = vec3(.70,.55,.42);
  } else {
    bool jam = uKind == 2;
    vec3 base = jam ? JAM : PB, light = jam ? JAM_L : PB_L;
    c = mix(jam ? JAM_D : PB_D, base, smoothstep(-.1, .28, lit + up * .6));
    c *= 1. - (jam ? .18 : .14) * specks(vQ * 5.2 + (jam ? 9. : 1.), .15, .5) * up;
    if (jam) c = mix(c, mix(base, light, .32), up * (1. - smoothstep(.04, .2, vD)) * .7);
    else { // knife strokes
      vec2 q = vQ * mat2(.86, .5, -.5, .86);
      float k = sin(q.y * 7.5 + sin(q.x * 2.4) * 1.6);
      float t = smoothstep(.55, .9, k) * smoothstep(-.9, .1, sin(q.x * 2.9 + q.y * 2.2)) - .6 * smoothstep(.75, .95, -k);
      c = mix(c, t > 0. ? mix(base, light, .55) : PB_D, abs(t) * up * smoothstep(.13, .26, vD) * (t > 0. ? .6 : .3));
    }
    vec3 wp = vec3(uSpin.x * vP.x + uSpin.y * vP.z, vP.y, -uSpin.y * vP.x + uSpin.x * vP.z);
    vec3 h = normalize(normalize(vec3(-.5, .9, .55)) + normalize(uEye - wp));
    c = mix(c, light, smoothstep(.955, .97, dot(n, h)) * (1. - up));
    c = mix(c, light, max(glint(.135, .021, 3.55, 4.12), glint(.135, .021, 4.24, 4.3)) * up * .95);
    dim = jam ? vec3(.62,.52,.62) : vec3(.72,.60,.50);
  }
  c = mix(c, c * dim, shade(vP));
  c += (hash(floor(vQ * 210.) + floor(vP.y * 210.)) - .5) * .035;
  o = vec4(c, 1.) * uAlpha;
}`

const FLOOR_VERT = `
layout(location=0) in vec2 aP; uniform mat4 uCam; uniform vec2 uSpin; out vec2 vP;
void main() { vP = aP * 2.8; vec2 p = mat2(uSpin.x, -uSpin.y, uSpin.y, uSpin.x) * vP; gl_Position = uCam * vec4(p.x, 0., p.y, 1.); }`
const FLOOR_FRAG = `
in vec2 vP; uniform sampler2D uField; uniform int uOvers; uniform vec4 uOver[8]; uniform vec3 uLight; uniform vec4 uShadow; out vec4 o;
void main() {
  float clear = 1.;
  for (int i = 0; i < 8; i++) {
    if (i >= uOvers) break;
    float gap = max(uOver[i].x, 0.), soft = .03 + gap * .16;
    vec2 q = (vP + uLight.xz / uLight.y * gap) / uOver[i].z;
    clear *= 1. - (1. - smoothstep(-soft, soft, texture(uField, q / 3.2 + .5).r - uOver[i].y)) * uOver[i].w * .6 * (1. - .7 * smoothstep(0., 2.2, gap));
  }
  o = vec4(uShadow.rgb, 1.) * (1. - clear) * uShadow.a;
}`

const INK = [0.263, 0.161, 0.059]
const RIM = [0.965, 0.941, 0.831]
const LIGHT = norm([-0.42, 1, 0.12])

// Null when the browser has no WebGL2. The page then keeps its still picture.
export function createSandwich(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  const body = program(gl, VERT, FRAG)
  const floor = program(gl, FLOOR_VERT, FLOOR_FRAG)
  const shapes = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, layer(gl, v)]))
  const cut = letters(gl)
  const quad = mesh(gl, [[new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2]])

  const texture = (unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  }
  texture(0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 72, 72, 0, gl.RED, gl.FLOAT, field(72, 3.2))
  texture(1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([67, 41, 15, 255]))

  function setLogo(image) {
    gl.activeTexture(gl.TEXTURE1)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4)
  }

  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  // layers, bottom first: { kind, y, x, z, turn, wide, tall, drip, alpha }
  // ink and rim are line widths in canvas pixels, shadow is [r, g, b, strength]
  function draw({ layers, tilt = 0.62, spin = 0, look = 0.6, zoom = 1, dist = 7.2, side = 0, ink = 5, rim = 0, shadow = [0.26, 0.16, 0.06, 0.24] }) {
    const { width: W, height: H } = canvas
    gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const eye = [side, look + Math.sin(tilt) * dist, Math.cos(tilt) * dist + 0.05]
    const cam = camera({ fov: 0.42 / zoom, aspect: W / H, eye, at: [side, look, 0.05] })
    const [c, s] = [Math.cos(spin), Math.sin(spin)]
    const light = [LIGHT[0] * c - LIGHT[2] * s, LIGHT[1], LIGHT[0] * s + LIGHT[2] * c]
    const over = new Float32Array(68) // room for 8 layers, each read as a window of 8
    layers.forEach((l, i) => over.set([l.y, KINDS[l.kind].edge(1.2), l.wide ?? 1, l.alpha ?? 1], i * 4))

    gl.useProgram(floor.p)
    gl.uniformMatrix4fv(floor.u.uCam, false, cam)
    gl.uniform2f(floor.u.uSpin, c, s)
    gl.uniform1i(floor.u.uField, 0)
    gl.uniform1i(floor.u.uOvers, layers.length)
    gl.uniform4fv(floor.u.uOver, over.subarray(0, 32))
    gl.uniform3fv(floor.u.uLight, light)
    gl.uniform4fv(floor.u.uShadow, shadow)
    gl.depthMask(false)
    gl.disable(gl.CULL_FACE)
    gl.bindVertexArray(quad.vao)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.enable(gl.CULL_FACE)

    gl.useProgram(body.p)
    const { u } = body
    gl.uniformMatrix4fv(u.uCam, false, cam)
    gl.uniform2f(u.uSpin, c, s)
    gl.uniform3fv(u.uLight, light)
    gl.uniform3fv(u.uEye, eye)
    gl.uniform1i(u.uField, 0)
    gl.uniform1i(u.uLogo, 1)
    const place = (l) => {
      gl.uniform1i(u.uKind, KINDS[l.kind].id)
      gl.uniform4f(u.uAt, l.x ?? 0, l.y, l.z ?? 0, l.turn ?? 0)
      gl.uniform4f(u.uSize, l.wide ?? 1, l.tall ?? 1, l.wide ?? 1, l.drip ?? 1)
      gl.uniform1f(u.uAlpha, l.alpha ?? 1)
      gl.bindVertexArray(shapes[l.kind].vao)
    }
    const fill = (l) => gl.drawElements(gl.TRIANGLES, shapes[l.kind].count, gl.UNSIGNED_SHORT, 0)
    const line = (l, px, color) => {
      gl.cullFace(gl.FRONT)
      gl.uniform3fv(u.uLine, color)
      gl.uniform3f(u.uInk, W / 2, H / 2, px)
      fill(l)
      gl.cullFace(gl.BACK)
      gl.uniform3f(u.uInk, W / 2, H / 2, 0)
    }
    if (rim) for (const l of layers) { place(l); line(l, ink + rim, RIM) } // pale sticker edge, behind everything
    gl.depthMask(true)
    layers.forEach((l, i) => {
      place(l)
      gl.uniform1i(u.uOvers, layers.length - i - 1)
      gl.uniform4fv(u.uOver, over.subarray((i + 1) * 4, (i + 1) * 4 + 32))
      line(l, ink, INK)
      fill(l)
      if (l.kind === 'lid') {
        gl.uniform1i(u.uKind, 4)
        gl.disable(gl.CULL_FACE)
        gl.bindVertexArray(cut.vao)
        gl.drawElements(gl.TRIANGLES, cut.count, gl.UNSIGNED_SHORT, 0)
        gl.enable(gl.CULL_FACE)
      }
    })
  }
  return { gl, draw, setLogo }
}
