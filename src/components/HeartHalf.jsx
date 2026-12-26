// One half of the logo, clipped along a torn centre seam. Both halves share the
// same zigzag, so they line up when closed and look ripped when they part.
export const SEAM = { teeth: 11, amp: 5.5, ratio: 1018 / 1080 } // amp is % of the heart's width

const points = (nudge) => Array.from({ length: SEAM.teeth + 1 }, (_, i) => `${50 + nudge + (i % 2 ? SEAM.amp : -SEAM.amp)}% ${(i / SEAM.teeth) * 100}%`).join(', ')
// The left half reaches a hair past the seam, so no light shows through while it is closed.
const CLIP = { left: `polygon(0% 0%, ${points(0.3)}, 0% 100%)`, right: `polygon(100% 0%, ${points(0)}, 100% 100%)` }

// The same picture everywhere in the hero, so it downloads once. index.html asks for it early, with the same sizes.
export const HEART = {
  src: '/logo/heart-1080.webp',
  srcSet: '/logo/heart-800.webp 800w, /logo/heart-1080.webp 1080w',
  sizes: '(max-width: 799px) 62vw, 760px',
  width: 1080,
  height: 1018,
  alt: '',
}

export default function HeartHalf({ side }) {
  return (
    <img
      {...HEART}
      style={{ clipPath: CLIP[side], WebkitClipPath: CLIP[side] }}
    />
  )
}
