import photos from '../photos.json'

// Attributes for a responsive webp from public/photos (made by scripts/photos.py).
// Width and height are always set, so nothing jumps while a photo loads.
export function photoProps(name, sizes) {
  const { widths, ratio } = photos[name]
  const max = widths[widths.length - 1]
  return {
    src: `/photos/${name}-${max}.webp`,
    srcSet: widths.map((w) => `/photos/${name}-${w}.webp ${w}w`).join(', '),
    sizes,
    width: max,
    height: Math.round(max * ratio),
    decoding: 'async',
  }
}

export default function Photo({ name, alt, sizes, className }) {
  if (!photos[name]) { // a typo in a data file should cost one photo, not the page
    if (import.meta.env.DEV) console.warn(`No photo called "${name}" in src/photos.json`)
    return null
  }
  return <img className={className} alt={alt} loading="lazy" {...photoProps(name, sizes)} />
}
