// Retro scrolling ribbon — pure CSS animation (paused under prefers-reduced-motion via index.css).
// Content is duplicated so the loop is seamless.
const WORDS = [
  'Peace & Love',
  'One Sandwich at a Time',
  'Nourishing Spirits',
  'Genuine Human Connection',
  'Rhode Island',
]

export default function Marquee({ tone = 'grape' }) {
  const strip = [...WORDS, ...WORDS]
  return (
    <div className={`marquee marquee--${tone}`} aria-hidden="true">
      <div className="marquee__track">
        {strip.map((w, i) => (
          <span className="marquee__item" key={i}>
            {w}
            <span className="marquee__dot">♥</span>
          </span>
        ))}
      </div>
    </div>
  )
}
