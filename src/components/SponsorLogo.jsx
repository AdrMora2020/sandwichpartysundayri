import { useState } from 'react'

// Shows a sponsor's logo image from /sponsors/<slug>.png (or .svg/.jpg).
// Falls back to the sponsor's name as text if no image file is present yet.
// => Drop logo files into public/sponsors/ named to match each slug and refresh.
export default function SponsorLogo({ name, slug, ext = 'png' }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className="sponsor">{name}</div>
  return (
    <div className="sponsor">
      <img
        src={`/sponsors/${slug}.${ext}`}
        alt={`${name} logo`}
        onError={() => setFailed(true)}
        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
      />
    </div>
  )
}
