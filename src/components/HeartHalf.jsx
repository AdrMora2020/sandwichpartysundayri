import { useState } from 'react'
import HeartSVG from './HeartSVG.jsx'

// Build a jagged "torn" centre line so the heart rips apart instead of splitting clean.
// Left and right share the exact same zigzag edge, so they line up perfectly when closed
// and reveal the torn edges as they pull apart.
function buildZigzag(teeth = 11, amp = 5.5) {
  const cx = 50
  const pts = []
  for (let i = 0; i <= teeth; i++) {
    const y = (i / teeth) * 100
    const x = cx + (i % 2 === 0 ? -amp : amp)
    pts.push(`${x}% ${y}%`)
  }
  const seam = pts.join(', ')
  return {
    left: `polygon(0% 0%, ${seam}, 0% 100%)`,
    right: `polygon(100% 0%, ${seam}, 100% 100%)`,
  }
}
const ZZ = buildZigzag()

// Renders one half of the heart, clipped along the torn centre seam.
// Uses the real logo at /logo/heart-full.png if present; otherwise the built-in SVG.
export default function HeartHalf({ side }) {
  const [useImg, setUseImg] = useState(true)
  const clip = side === 'left' ? ZZ.left : ZZ.right

  return (
    <div style={{ width: '100%', height: '100%', clipPath: clip, WebkitClipPath: clip }}>
      {useImg ? (
        <img
          src="/logo/heart-full.png"
          alt=""
          aria-hidden="true"
          onError={() => setUseImg(false)}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      ) : (
        <HeartSVG id={side} />
      )}
    </div>
  )
}
