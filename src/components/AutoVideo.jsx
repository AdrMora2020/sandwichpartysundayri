import { useEffect, useRef, useState } from 'react'

// A video that starts playing (muted) the moment it scrolls into view and pauses when it
// leaves — like Apple's in-page product videos. Shows a labelled placeholder until the real
// file is dropped into public/videos/, so the layout looks right before the footage arrives.
export default function AutoVideo({ src, poster, caption, ratio = '4 / 3' }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || failed) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.45 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [failed])

  return (
    <figure className="vid" style={{ aspectRatio: ratio }}>
      {failed || !src ? (
        <div className="vid__placeholder">
          <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
          </svg>
          <span>Video coming soon</span>
          <small>drop the file into <code>public/videos/</code></small>
        </div>
      ) : (
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          controls
          preload="metadata"
          onError={() => setFailed(true)}
        />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
