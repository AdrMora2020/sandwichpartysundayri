// The PB&J heart-sandwich, drawn as SVG so it scales crisply and animates smoothly.
// Outer shape = golden "crust" (bread). Inner = two fillings: peanut butter + grape.
// Swap this whole component for the real logo PNG later if you want pixel-fidelity.
const HEART_PATH =
  'M100 178 C 100 178, 18 120, 18 68 C 18 38, 44 22, 70 33 C 86 40, 96 51, 100 64 ' +
  'C 104 51, 114 40, 130 33 C 156 22, 182 38, 182 68 C 182 120, 100 178, 100 178 Z'

export default function HeartSVG({ id = 'h' }) {
  return (
    <svg viewBox="0 0 200 190" role="img" aria-label="Sandwich Party Sunday heart logo">
      <defs>
        <linearGradient id={`pb-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--pb-light)" />
          <stop offset="100%" stopColor="var(--pb)" />
        </linearGradient>
        <linearGradient id={`gr-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--grape-light)" />
          <stop offset="100%" stopColor="var(--grape)" />
        </linearGradient>
        <clipPath id={`left-${id}`}><rect x="0" y="0" width="100" height="190" /></clipPath>
        <clipPath id={`right-${id}`}><rect x="100" y="0" width="100" height="190" /></clipPath>
        <clipPath id={`fill-${id}`}><path d={HEART_PATH} /></clipPath>
      </defs>

      {/* Golden crust / bread */}
      <path d={HEART_PATH} fill="var(--crust)" stroke="var(--crust-dark)" strokeWidth="6" />

      {/* Fillings, inset so the crust shows as a rim */}
      <g clipPath={`url(#fill-${id})`} transform="translate(100 96) scale(0.82) translate(-100 -96)">
        <g clipPath={`url(#left-${id})`}>
          <path d={HEART_PATH} fill={`url(#pb-${id})`} />
        </g>
        <g clipPath={`url(#right-${id})`}>
          <path d={HEART_PATH} fill={`url(#gr-${id})`} />
        </g>
        {/* texture: seeds in the jelly + sheen on the pb */}
        <circle cx="128" cy="70" r="2.4" fill="rgba(0,0,0,0.18)" />
        <circle cx="140" cy="92" r="2" fill="rgba(0,0,0,0.18)" />
        <circle cx="120" cy="104" r="2.2" fill="rgba(0,0,0,0.18)" />
        <circle cx="150" cy="72" r="1.8" fill="rgba(0,0,0,0.18)" />
        <path d="M62 52 q-10 8 -8 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* center seam */}
      <line x1="100" y1="30" x2="100" y2="172" stroke="var(--crust-dark)" strokeWidth="1.5" opacity="0.35" />
    </svg>
  )
}
