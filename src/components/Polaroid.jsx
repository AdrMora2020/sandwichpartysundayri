import { motion } from 'framer-motion'

// A taped scrapbook photo (same look as the Mission one). Drops a real Sunday photo
// into any section. Hides itself gracefully if the image file is missing.
export default function Polaroid({ src, alt, caption, rot = -3, tone = 'punch' }) {
  return (
    <motion.figure
      className={`snap snap--${tone}`}
      style={{ rotate: rot }}
      initial={{ opacity: 0, y: 30, rotate: rot * 1.8 }}
      whileInView={{ opacity: 1, y: 0, rotate: rot }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ rotate: rot / 2, scale: 1.03 }}
    >
      <img src={src} alt={alt} loading="lazy"
        onError={(e) => { e.currentTarget.closest('.snap').style.display = 'none' }} />
      {caption && <figcaption>{caption}</figcaption>}
    </motion.figure>
  )
}
